import { describe, expect, test } from "bun:test";
import type { InstallationRow, Ledger } from "../src/shared/types";
import { embeddedSeed } from "../src/db/seed";
import { parseCli } from "../src/cli/args";
import { browserCommand } from "../src/cli/open-browser";
import { isCompiled } from "../src/cli/paths";
import { validateInstallation } from "../src/shared/validate";
import { csvCell, toCsv } from "../src/web/lib/csv";
import { catalogTag } from "../src/web/lib/tag";
import { BRAND_BY_ID, catalogIcon, licenseCaution, usedBrandSlugs } from "../src/web/lib/brand";
import { BRAND_ICONS } from "../src/web/lib/brand-icons.gen";
import { catalogDomain, DOMAIN_GROUPS, DOMAIN_ORDER, domainCounts, groupRowsByDomain, PINNED_DOMAINS } from "../src/web/lib/domain";
import { applyFilters, EMPTY_FILTERS, facetOptions } from "../src/web/lib/filter";
import { nextSort, sortRows } from "../src/web/lib/sort";
import { findView, joinInstallations, matrixRows, visibleColumns, VIEWS, type Column } from "../src/web/lib/views";
import { formatOsSupport, parseOsSupport } from "../src/web/lib/os-support";
import { registeredLookup } from "../src/web/lib/registered";

const ledger: Ledger = { version: "t", ...embeddedSeed() };

describe("등록일", () => {
  const ev = (ts: string, action: string, id: string, from_ver = "") => ({
    ts,
    action,
    id,
    name: "",
    from_ver,
    to_ver: "",
    note: "",
  });

  test("add 이벤트 날짜, 없으면 init 날짜", () => {
    const lookup = registeredLookup([
      ev("2026-12-02T13:11:44+09:00", "init", "*"),
      ev("2026-12-03T09:00:00+09:00", "add", "catalog:a"),
      ev("2026-12-04T09:00:00+09:00", "update", "catalog:a"),
      ev("2026-12-04T10:00:00+09:00", "delete", "catalog:b"),
      ev("2026-12-05T01:00:00+09:00", "add", "catalog:b"),
    ]);
    expect(lookup("catalog:a")).toBe("2026-12-03");
    expect(lookup("catalog:b")).toBe("2026-12-05");
    expect(lookup("catalog:old")).toBe("2026-12-02");
    expect(registeredLookup([])("catalog:a")).toBe("");
  });

  test("staged 로 최초 등록한 설치 항목은 stage 날짜를, 기존 항목의 업그레이드 stage 는 init 날짜를 유지한다", () => {
    const lookup = registeredLookup([
      ev("2026-12-02T13:11:44+09:00", "init", "*"),
      ev("2026-12-09T10:00:00+09:00", "stage", "airgap:windows:existing", "1.7.0"),
      ev("2026-12-10T10:00:00+09:00", "add", "catalog:new-app"),
      ev("2026-12-10T11:00:00+09:00", "stage", "airgap:windows:new-app", "0.1.0"),
      ev("2026-12-11T09:00:00+09:00", "stage", "airgap:windows:new-app", "0.2.0"),
      ev("2026-12-11T10:00:00+09:00", "stage", "airgap:windows:python", "미설치"),
      ev("2026-12-12T10:00:00+09:00", "stage", "airgap:windows:python", "3.14.11"),
      ev("2026-12-11T12:00:00+09:00", "delete", "airgap:windows:readded"),
      ev("2026-12-12T12:00:00+09:00", "stage", "airgap:windows:readded", "1.0.0"),
    ]);
    expect(lookup("airgap:windows:existing")).toBe("2026-12-02");
    expect(lookup("airgap:windows:new-app")).toBe("2026-12-10");
    expect(lookup("airgap:windows:python")).toBe("2026-12-11");
    expect(lookup("airgap:windows:readded")).toBe("2026-12-12");
  });

  test("시드: 오늘 등록한 항목과 초기 항목", () => {
    const matrix = new Map(matrixRows(ledger).map((r) => [r.sw_id, r.registered]));
    expect(matrix.get("govulncheck")).toBe("2026-12-05");
    expect(matrix.get("git")).toBe("2026-12-02");
    const installs = new Map(joinInstallations(ledger).map((r) => [r.id, r.registered]));
    expect(installs.get("local:macos:go")).toBe("2026-12-05");
    expect(installs.get("local:macos:lima")).toBe("2026-12-02");
    expect(installs.get("airgap:windows:go")).toBe("2026-12-02");
  });

  test("간단 프리셋에 보인다", () => {
    for (const id of ["matrix", "windows", "macos", "linux", "updates"] as const) {
      const keys = visibleColumns(findView(id), "simple").map((c) => c.key);
      expect(keys).toContain("registered");
    }
  });
});

describe("화면 정의", () => {
  test("탭별 행 수", () => {
    const counts = Object.fromEntries(VIEWS.map((v) => [v.id, v.rows(ledger).length]));
    expect(counts).toMatchObject({ matrix: 218, windows: 78, macos: 48, linux: 31, history: 343 });
    expect(counts.updates).toBe(72 + 24);
  });

  test("매트릭스는 OS 별 설치 기록을 붙인다", () => {
    const withWindows = matrixRows(ledger).filter((r) => r.byOs.windows);
    expect(withWindows.length).toBeGreaterThan(0);
  });

  test("프리셋이 클수록 열이 많다", () => {
    const view = findView("windows");
    const n = (p: "simple" | "view" | "full") => visibleColumns(view, p).length;
    expect(n("simple")).toBeLessThan(n("view"));
    expect(n("view")).toBeLessThan(n("full"));
  });
});

describe("필터·정렬", () => {
  const view = findView("windows");
  const rows = view.rows(ledger);

  test("상태·검색어", () => {
    const updates = applyFilters(rows, view, { ...EMPTY_FILTERS, status: "update" });
    expect(updates.every((r) => (r as InstallationRow).status === "update")).toBe(true);
    expect(applyFilters(rows, view, { ...EMPTY_FILTERS, q: "zzz-없는-말" })).toHaveLength(0);
    expect(applyFilters(rows, view, EMPTY_FILTERS)).toHaveLength(rows.length);
  });

  test("필터 선택지는 중복 없이 정렬된다", () => {
    const { category } = facetOptions(rows, view);
    expect(new Set(category).size).toBe(category.length);
  });

  test("버전은 숫자로 비교하고 빈 값은 뒤로 간다", () => {
    const col: Column<{ v: string }> = { key: "v", label: "v", level: 1, value: (r) => r.v };
    const sorted = sortRows([{ v: "1.10" }, { v: "" }, { v: "1.9" }], [col], { key: "v", dir: "asc" });
    expect(sorted.map((r) => r.v)).toEqual(["1.9", "1.10", ""]);
    expect(nextSort(null, "v")).toEqual({ key: "v", dir: "asc" });
    expect(nextSort({ key: "v", dir: "asc" }, "v")).toEqual({ key: "v", dir: "desc" });
    expect(nextSort({ key: "v", dir: "desc" }, "v")).toBeNull();
  });
});

describe("CSV", () => {
  test("따옴표·쉼표·수식 주입", () => {
    expect(csvCell('a,"b"')).toBe('"a,""b"""');
    expect(csvCell("=1+1")).toBe("'=1+1");
    const col: Column<{ v: string }> = { key: "v", label: "값", level: 1, value: (r) => r.v };
    expect(toCsv([{ v: "x" }], [col])).toBe("\uFEFF값\r\nx\r\n");
  });
});

describe("CLI·검증", () => {
  test("인자", () => {
    expect(parseCli([])).toMatchObject({ command: "serve", port: 18790, open: true });
    expect(parseCli(["export", "--out", "x"])).toMatchObject({ command: "export", out: "x" });
    expect(parseCli(["--no-open", "-p", "0"])).toMatchObject({ open: false, port: 0 });
    expect(() => parseCli(["bogus"])).toThrow();
    expect(() => parseCli(["--port", "99999"])).toThrow();
  });

  test("실행 환경 판별·브라우저 명령", () => {
    expect(isCompiled("/opt/homebrew/bin/bun")).toBe(false);
    expect(isCompiled("C:\\tools\\bun.exe")).toBe(false);
    expect(isCompiled("/Users/x/sw-0.0.1-darwin-arm64")).toBe(true);
    expect(browserCommand("u", "darwin")).toEqual(["open", "u"]);
    expect(browserCommand("u", "win32")[0]).toBe("cmd");
  });

  test("설치 입력 검증", () => {
    const r = validateInstallation({ sw_id: "a", os: "beos", zone: "local", arch: "x", installed_ver: "1", installed_date: "2026-1-1", status: "latest", evidence: "e" });
    expect(r.ok).toBe(false);
    if (!r.ok) expect(Object.keys(r.errors).sort()).toEqual(["installed_date", "os"]);
  });
});

describe("편집 폼 선택지", () => {
  test("카탈로그 선택지는 매트릭스 행으로 만든다", () => {
    const { category } = facetOptions(matrixRows(ledger), findView("matrix"));
    expect(category.length).toBeGreaterThan(5);
  });
});

describe("이름 옆 배지", () => {
  test("라이브러리는 언어를, 확장·테마는 상위 제품을 보인다", () => {
    expect(catalogTag({ kind: "library", ecosystem: "go", parent: "Go" })).toMatchObject({ text: "Go 라이브러리", title: "라이브러리 · pkg:golang" });
    expect(catalogTag({ kind: "library", ecosystem: "python", parent: "Python" }).text).toBe("Python 라이브러리");
    expect(catalogTag({ kind: "theme", ecosystem: "web", parent: "Hugo" }).text).toBe("Hugo 테마");
    expect(catalogTag({ kind: "app", ecosystem: "common" })).toMatchObject({ text: "앱", title: "앱" });
    expect(catalogTag({ kind: "cli", ecosystem: "rust" }).title).toBe("CLI (Rust)");
    expect(catalogTag({ kind: "plugin", ecosystem: "common" })).toMatchObject({ text: "AI 플러그인", title: "AI 플러그인" });
    expect(catalogTag({ kind: "plugin", ecosystem: "node" }).title).toBe("AI 플러그인 (Node.js)");
  });

  test("시드의 모든 항목에 배지가 붙는다", () => {
    expect(ledger.catalog.every((c) => catalogTag(c).text.length > 0)).toBe(true);
  });
});

describe("이름 앞 로고", () => {
  test("제품 → 상위 제품 → 라이브러리 언어 → 형태 순으로 고른다", () => {
    expect(catalogIcon({ sw_id: "bun", kind: "runtime", ecosystem: "node" })).toEqual({ brand: "bun" });
    expect(catalogIcon({ sw_id: "hextra", kind: "theme", ecosystem: "web", parent: "Hugo" })).toEqual({ brand: "hugo" });
    expect(catalogIcon({ sw_id: "pgx", kind: "library", ecosystem: "go", parent: "Go" })).toEqual({ brand: "go" });
    expect(catalogIcon({ sw_id: "eza", kind: "cli", ecosystem: "rust" })).toEqual({ kind: "cli" });
    expect(catalogIcon({ sw_id: "superpowers", kind: "plugin", ecosystem: "common" })).toEqual({ kind: "plugin" });
    expect(catalogIcon({ sw_id: "minio", kind: "service", ecosystem: "go", caution: "아카이브" })).toEqual({
      kind: "service",
      danger: true,
      title: "아카이브",
    });
  });

  test("지원 OS 표기 포맷 및 파싱", () => {
    expect(formatOsSupport("windows,macos,linux")).toBe("Win · Mac · Rocky 9.8+");
    expect(formatOsSupport("windows,macos?,linux")).toBe("Win · Mac△ · Rocky 9.8+");
    expect(formatOsSupport("macos")).toBe("Mac");
    expect(formatOsSupport(null)).toBe("");
    expect(parseOsSupport("windows,macos?,linux")).toEqual({ windows: "yes", macos: "conditional", linux: "yes" });
    expect(parseOsSupport("macos")).toEqual({ windows: "no", macos: "yes", linux: "no" });
    expect(parseOsSupport(null)).toEqual({ windows: "no", macos: "no", linux: "no" });
  });

  test("쓰는 로고는 모두 생성 파일에 있고, 매핑은 실제 카탈로그 항목만 가리킨다", () => {
    expect(usedBrandSlugs().filter((s) => !BRAND_ICONS[s])).toEqual([]);
    const ids = new Set(ledger.catalog.map((c) => c.sw_id));
    expect(Object.keys(BRAND_BY_ID).filter((id) => !ids.has(id))).toEqual([]);
  });
});

describe("영역별 분류·그룹핑", () => {
  test("에이전트 CLI 7종이 최상단 영역으로 분류되고 agy·Claude 는 라이선스 주의를 가진다", () => {
    expect(DOMAIN_ORDER[0]).toBe("agent-cli");
    const byId = new Map(ledger.catalog.map((c) => [c.sw_id, c]));
    const of = (id: string) => catalogDomain(byId.get(id)!);
    expect([
      of("codex-cli"),
      of("claude-code"),
      of("pi"),
      of("oh-my-pi"),
      of("opencode"),
      of("hermes-agent"),
      of("antigravity-cli"),
    ]).toEqual(["agent-cli", "agent-cli", "agent-cli", "agent-cli", "agent-cli", "agent-cli", "agent-cli"]);
    expect([of("react"), of("vite"), of("playwright"), of("hugo")]).toEqual(["frontend", "frontend", "frontend", "frontend"]);
    expect([of("go"), of("rust"), of("node.js"), of("python")]).toEqual(["backend", "backend", "backend", "backend"]);
    expect([of("nginx"), of("apache-tomcat-9")]).toEqual(["was", "was"]);
    expect([of("mcp-go-sdk"), of("playwright-mcp"), of("superpowers"), of("librechat")]).toEqual(["agent", "agent", "agent", "agent"]);
    expect([of("sglang"), of("vllm"), of("llama.cpp"), of("ollama")]).toEqual(["llm", "llm", "llm", "llm"]);
    expect([of("postgresql"), of("oracle-database-free"), of("pgx"), of("minio"), of("redis")]).toEqual([
      "db",
      "db",
      "db",
      "db",
      "db",
    ]);
    expect([of("milvus"), of("qdrant"), of("weaviate"), of("attu")]).toEqual(["vector-db", "vector-db", "vector-db", "vector-db"]);
    expect([of("meilisearch"), of("tantivy"), of("mecab-ko-dic"), of("dok3search"), of("dok3search-design")]).toEqual([
      "search",
      "search",
      "search",
      "search",
      "search",
    ]);
    expect([of("rocky-linux-9"), of("ubuntu"), of("podman"), of("windows-subsystem-for-linux"), of("lima"), of("utm")]).toEqual([
      "os",
      "os",
      "os",
      "os",
      "os",
      "os",
    ]);
    expect([of("git"), of("git-for-windows"), of("jujutsu"), of("github-cli"), of("gitlab-cli"), of("forgejo"), of("gitea"), of("apache-subversion")]).toEqual([
      "vcs",
      "vcs",
      "vcs",
      "vcs",
      "vcs",
      "vcs",
      "vcs",
      "vcs",
    ]);
    expect([of("visual-studio-code"), of("vim"), of("sublime-text"), of("orca"), of("cmux"), of("warp")]).toEqual([
      "editor",
      "editor",
      "editor",
      "editor",
      "editor",
      "editor",
    ]);
    expect([of("jetbrainslxgwnerdmono"), of("jetbrains-mono-nerd-font"), of("d2coding")]).toEqual(["font", "font", "font"]);
    expect([of("trivy"), of("nmap"), of("rea"), of("govulncheck"), of("gosec")]).toEqual([
      "security",
      "security",
      "security",
      "security",
      "security",
    ]);
    expect([of("fd"), of("ripgrep"), of("eza"), of("starship"), of("tailscale"), of("jq")]).toEqual([
      "shell",
      "shell",
      "shell",
      "shell",
      "shell",
      "shell",
    ]);

    for (const id of [
      "claude-code",
      "antigravity-cli",
      "redis",
      "oracle-database-free",
      "sublime-text",
      "visual-studio-build-tools-2022",
      "warp",
      "tailscale",
    ]) {
      expect(licenseCaution(byId.get(id)!)).toContain("라이선스");
    }
    expect(licenseCaution(byId.get("codex-cli")!)).toBeNull();
    expect(licenseCaution(byId.get("minio")!)).toBeNull();
  });

  test("시드 전원이 16개 영역에 빠짐없이 들어가고 GitHub 인기 영역·필터·그룹핑이 동작한다", () => {
    const counts = domainCounts(ledger.catalog, catalogDomain);
    expect(counts["agent-cli"]).toBe(7);
    expect(counts.was).toBe(2);
    expect(counts.llm).toBe(4);
    expect(counts.db).toBe(25);
    expect(counts["vector-db"]).toBe(4);
    expect(counts.search).toBe(5);
    expect(counts.os).toBe(6);
    expect(counts.vcs).toBe(8);
    expect(counts.editor).toBe(8);
    expect(counts.font).toBe(3);
    expect(counts.security).toBe(5);
    expect(counts.shell).toBe(10);
    expect(counts["github-popular"]).toBe(77);
    const total = DOMAIN_ORDER.reduce((sum, d) => sum + counts[d], 0);
    expect(total).toBe(ledger.catalog.length);
    for (const d of DOMAIN_ORDER) expect(counts[d]).toBeGreaterThan(0);
    expect(catalogDomain({ sw_id: "sample-stars", category: "GitHub 인기", kind: "app" })).toBe("github-popular");
    expect(PINNED_DOMAINS).toContain("github-popular");

    const view = findView("matrix");
    const rows = view.rows(ledger);
    expect(applyFilters(rows, view, { ...EMPTY_FILTERS, domain: "agent-cli" }).length).toBe(7);
    expect(applyFilters(rows, view, { ...EMPTY_FILTERS, domain: "was" }).length).toBe(2);
    expect(applyFilters(rows, view, { ...EMPTY_FILTERS, domain: "llm" }).length).toBe(4);
    expect(applyFilters(rows, view, { ...EMPTY_FILTERS, domain: "vector-db" }).length).toBe(4);
    expect(applyFilters(rows, view, { ...EMPTY_FILTERS, domain: "search" }).length).toBe(5);
    expect(applyFilters(rows, view, { ...EMPTY_FILTERS, domain: "font" }).length).toBe(3);
    expect(applyFilters(rows, view, { ...EMPTY_FILTERS, domain: "vcs" }).length).toBe(8);
    expect(applyFilters(rows, view, { ...EMPTY_FILTERS, domain: "security" }).length).toBe(5);
    expect(applyFilters(rows, view, { ...EMPTY_FILTERS, domain: "os" }).length).toBe(6);

    const grouped = groupRowsByDomain(rows, (r) => view.facets(r).domain);
    expect(grouped.map((g) => g.id)).toEqual([...DOMAIN_ORDER]);
    expect(grouped.reduce((sum, g) => sum + g.rows.length, 0)).toBe(rows.length);

    const inPopup = DOMAIN_GROUPS.flatMap((g) => g.domains);
    expect(inPopup.length).toBe(DOMAIN_ORDER.length);
    expect(new Set(inPopup)).toEqual(new Set(DOMAIN_ORDER));
    expect(PINNED_DOMAINS.every((d) => DOMAIN_ORDER.includes(d))).toBe(true);
  });
});
