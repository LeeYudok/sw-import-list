// 카탈로그 항목을 상위 영역(에이전트 CLI·프론트엔드·백엔드·웹서버·WAS·에이전트·LLM 추론·DB·벡터 DB·검색엔진·OS·형상관리·에디터·터미널·폰트·보안·진단·시스템·셸·GitHub 인기)으로 나눈다.
import type { CatalogRow } from "../../shared/types";

export type Domain =
  | "agent-cli"
  | "frontend"
  | "backend"
  | "was"
  | "agent"
  | "llm"
  | "db"
  | "vector-db"
  | "search"
  | "os"
  | "vcs"
  | "editor"
  | "font"
  | "security"
  | "shell"
  | "github-popular";

export const DOMAIN_ORDER: readonly Domain[] = [
  "agent-cli",
  "frontend",
  "backend",
  "was",
  "agent",
  "llm",
  "db",
  "vector-db",
  "search",
  "os",
  "vcs",
  "editor",
  "font",
  "security",
  "shell",
  "github-popular",
];

export const DOMAIN_LABEL: Record<Domain, string> = {
  "agent-cli": "에이전트 CLI",
  frontend: "프론트엔드",
  backend: "백엔드",
  was: "웹서버·WAS",
  agent: "에이전트",
  llm: "LLM 추론",
  db: "DB",
  "vector-db": "벡터 DB",
  search: "검색엔진",
  os: "OS",
  vcs: "형상관리",
  editor: "에디터·터미널",
  font: "폰트",
  security: "보안·진단",
  shell: "시스템·셸",
  "github-popular": "GitHub 인기",
};

/** 상단 영역 바에 고정 노출하는 핵심 영역 5종. */
export const PINNED_DOMAINS: readonly Domain[] = ["agent-cli", "llm", "db", "os", "github-popular"];

export interface DomainGroup {
  id: "ai" | "app" | "ops";
  label: string;
  dotClass: string;
  domains: readonly Domain[];
}

/** 영역 선택 팝업의 3대 계층 그룹. */
export const DOMAIN_GROUPS: readonly DomainGroup[] = [
  { id: "ai", label: "AI · 에이전트", dotClass: "bg-chart-1", domains: ["agent-cli", "agent", "llm"] },
  { id: "app", label: "앱 · 데이터 · 검색", dotClass: "bg-chart-2", domains: ["frontend", "backend", "was", "db", "vector-db", "search"] },
  { id: "ops", label: "OS · 도구 · 보안", dotClass: "bg-chart-3", domains: ["os", "vcs", "editor", "font", "security", "shell", "github-popular"] },
];

const DOMAIN_BY_ID: Record<string, Domain> = {
  // 에이전트 CLI (최상단 핵심 코딩 에이전트 CLI 7종)
  "codex-cli": "agent-cli",
  "claude-code": "agent-cli",
  pi: "agent-cli",
  "oh-my-pi": "agent-cli",
  opencode: "agent-cli",
  "hermes-agent": "agent-cli",
  "antigravity-cli": "agent-cli",

  // 에이전트 (MCP 서버·스킬·LLM 게이트웨이)
  "playwright-mcp": "agent",
  "shadowgit-mcp-server": "agent",
  "hwpx-skill": "agent",

  // 프론트엔드 (패키지 매니저·UI E2E 자동화)
  pnpm: "frontend",
  playwright: "frontend",
  appium: "frontend",

  // 웹서버·WAS
  nginx: "was",
  "apache-tomcat-9": "was",

  // 백엔드 (레지스트리·백엔드 분석·문서/OCR 라이브러리·자체 앱)
  verdaccio: "backend",
  goimports: "backend",
  gocognit: "backend",
  gopls: "backend",
  bubbletea: "backend",
  uv: "backend",
  kordoc: "backend",
  pillow: "backend",
  pymupdf: "backend",
  "sw-import-list": "backend",

  // LLM 추론 엔진
  sglang: "llm",
  vllm: "llm",
  "llama.cpp": "llm",
  ollama: "llm",

  // 벡터 DB
  milvus: "vector-db",
  qdrant: "vector-db",
  weaviate: "vector-db",
  attu: "vector-db",

  // 검색엔진
  meilisearch: "search",
  tantivy: "search",
  "mecab-ko-dic": "search",
  dok3search: "search",
  "dok3search-design": "search",

  // OS·컨테이너 런타임
  "rocky-linux-9": "os",
  ubuntu: "os",
  podman: "os",

  // 형상관리 CLI
  git: "vcs",
  "git-for-windows": "vcs",
  "github-cli": "vcs",
  "gitlab-cli": "vcs",

  // 터미널 앱
  cmux: "editor",
  warp: "editor",

  // 보안·진단
  trivy: "security",
  nmap: "security",
  rea: "security",
  govulncheck: "security",
  gosec: "security",
};

const DOMAIN_BY_CATEGORY: Record<string, Domain> = {
  프론트엔드: "frontend",
  정적웹: "frontend",
  런타임: "backend",
  에이전트: "agent",
  MCP: "agent",
  데이터: "db",
  가상화: "os",
  형상관리: "vcs",
  에디터: "editor",
  폰트: "font",
  도구: "shell",
  인프라: "shell",
  자동화: "shell",
  "GitHub 인기": "github-popular",
};

/** 초기 항목이 0건이어도 카탈로그 추가 폼 자동완성에 노출할 기본 카테고리 목록. */
export const DEFAULT_CATEGORIES: readonly string[] = Object.keys(DOMAIN_BY_CATEGORY);

export function catalogDomain(c: Pick<CatalogRow, "sw_id" | "category" | "kind">): Domain {
  const byId = DOMAIN_BY_ID[c.sw_id];
  if (byId) return byId;
  const byCat = DOMAIN_BY_CATEGORY[c.category];
  if (byCat) return byCat;
  if (c.kind === "os") return "os";
  if (c.kind === "font") return "font";
  if (c.kind === "plugin") return "agent";
  return "shell";
}

export interface RowGroup<T> {
  id: Domain;
  label: string;
  rows: T[];
}

export function groupRowsByDomain<T>(rows: readonly T[], domainOf: (row: T) => Domain | ""): RowGroup<T>[] {
  const buckets: Record<Domain, T[]> = {
    "agent-cli": [],
    frontend: [],
    backend: [],
    was: [],
    agent: [],
    llm: [],
    db: [],
    "vector-db": [],
    search: [],
    os: [],
    vcs: [],
    editor: [],
    font: [],
    security: [],
    shell: [],
    "github-popular": [],
  };
  for (const row of rows) {
    const d = domainOf(row);
    if (d) buckets[d].push(row);
  }
  return DOMAIN_ORDER.filter((d) => buckets[d].length > 0).map((d) => ({
    id: d,
    label: DOMAIN_LABEL[d],
    rows: buckets[d],
  }));
}

export function domainCounts<T>(rows: readonly T[], domainOf: (row: T) => Domain | ""): Record<Domain, number> {
  const counts: Record<Domain, number> = {
    "agent-cli": 0,
    frontend: 0,
    backend: 0,
    was: 0,
    agent: 0,
    llm: 0,
    db: 0,
    "vector-db": 0,
    search: 0,
    os: 0,
    vcs: 0,
    editor: 0,
    font: 0,
    security: 0,
    shell: 0,
    "github-popular": 0,
  };
  for (const row of rows) {
    const d = domainOf(row);
    if (d) counts[d] += 1;
  }
  return counts;
}
