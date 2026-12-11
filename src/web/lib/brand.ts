// 목록 이름 앞 로고를 고른다. 로고 그림(path)은 brand-icons.gen.ts 에 있다.
// 고르는 순서: 제품 로고 → (확장·테마) 상위 제품 로고 → (라이브러리) 언어 로고 → 형태별 아이콘.
import type { CatalogRow } from "../../shared/types";

/** sw_id → Simple Icons slug. 로고가 없는 제품은 넣지 않는다. */
export const BRAND_BY_ID: Record<string, string> = {
  "mcp-go-sdk": "modelcontextprotocol",
  "mcp-typescript-sdk": "modelcontextprotocol",
  mcp: "modelcontextprotocol",
  "windows-subsystem-for-linux": "linux",
  meilisearch: "meilisearch",
  postgresql: "postgresql",
  git: "git",
  "git-for-windows": "gitforwindows",
  "github-cli": "github",
  starship: "starship",
  go: "go",
  bun: "bun",
  "node.js": "nodedotjs",
  rust: "rust",
  python: "python",
  "sublime-text": "sublimetext",
  vim: "vim",
  "rust-analyzer": "rust",
  nginx: "nginx",
  podman: "podman",
  tailscale: "tailscale",
  bootstrap: "bootstrap",
  "dart-sass": "sass",
  hugo: "hugo",
  verdaccio: "verdaccio",
  react: "react",
  "next.js": "nextdotjs",
  vite: "vite",
  pnpm: "pnpm",
  "apache-tomcat-9": "apachetomcat",
  "azul-zulu-8": "openjdk",
  "azul-zulu-11": "openjdk",
  forgejo: "forgejo",
  gitea: "gitea",
  "rocky-linux-9": "rockylinux",
  ubuntu: "ubuntu",
  redis: "redis",
  ollama: "ollama",
  appium: "appium",
};

/** 확장·테마의 상위 제품(parent) → slug. */
export const BRAND_BY_PARENT: Record<string, string> = {
  Hugo: "hugo",
};

/** 라이브러리의 언어(ecosystem) → slug. */
export const BRAND_BY_ECOSYSTEM: Record<string, string> = {
  go: "go",
  python: "python",
  node: "nodedotjs",
  rust: "rust",
  java: "openjdk",
  "c-cpp": "cplusplus",
};

export type RowIconSpec = ({ brand: string } | { kind: string }) & { danger?: boolean; title?: string };

export function catalogIcon(
  c: Pick<CatalogRow, "sw_id" | "kind" | "ecosystem"> & { parent?: string | null; caution?: string | null },
): RowIconSpec {
  const own = BRAND_BY_ID[c.sw_id];
  const parent = c.parent ? BRAND_BY_PARENT[c.parent] : undefined;
  const lang = c.kind === "library" ? BRAND_BY_ECOSYSTEM[c.ecosystem] : undefined;
  let base: RowIconSpec;
  if (own) base = { brand: own };
  else if (parent && (c.kind === "extension" || c.kind === "theme" || c.kind === "plugin")) base = { brand: parent };
  else if (lang) base = { brand: lang };
  else base = { kind: c.kind };
  return c.caution ? { ...base, danger: true, title: c.caution } : base;
}

/** 상용·비공개 등 라이선스 확인이 필요한 항목이면 주의 문구를 돌려준다. */
export function licenseCaution(c: Pick<CatalogRow, "caution">): string | null {
  if (!c.caution) return null;
  return /라이[선센]스/.test(c.caution) ? c.caution : null;
}

/** UI 공용 아이콘으로 항상 포함해야 하는 Simple Icons slug. */
const UI_BRAND_SLUGS = ["rockylinux"] as const;

/** 생성 스크립트가 뽑아야 할 slug 전부. */
export function usedBrandSlugs(): string[] {
  return [...new Set([...UI_BRAND_SLUGS, ...[BRAND_BY_ID, BRAND_BY_PARENT, BRAND_BY_ECOSYSTEM].flatMap((m) => Object.values(m))])].sort();
}
