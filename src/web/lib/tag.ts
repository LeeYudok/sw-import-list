// 이름 옆 배지: 이 항목이 무엇인지(Go 라이브러리, Hugo 테마, 앱 …) 한눈에 보이게 한다.
// 패키지 저장소 종류는 package-url(purl) 의 type 으로 적는다. CycloneDX·SPDX SBOM 이 쓰는 표기다.
import type { CatalogRow } from "../../shared/types";
import { BRAND_BY_ECOSYSTEM, BRAND_BY_PARENT } from "./brand";
import { ECOSYSTEM_LABEL, KIND_LABEL, labelOf } from "./labels";

export interface TagBadge {
  label: string;
  bg: string;
  fg: string;
  slug?: string;
}

export interface Tag {
  text: string;
  title: string;
  badge?: TagBadge;
  suffix?: string;
}

const BRAND_COLORS: Record<string, { bg: string; fg: string }> = {
  "Node.js": { bg: "#5FA04E", fg: "#FFFFFF" },
  Go: { bg: "#00ADD8", fg: "#FFFFFF" },
  Python: { bg: "#3776AB", fg: "#FFFFFF" },
  Rust: { bg: "#CE422B", fg: "#FFFFFF" },
  Java: { bg: "#ED8B00", fg: "#FFFFFF" },
  "C/C++": { bg: "#00599C", fg: "#FFFFFF" },
  웹: { bg: "#E34F26", fg: "#FFFFFF" },
  "Visual Studio Code": { bg: "#007ACC", fg: "#FFFFFF" },
  Hugo: { bg: "#FF4088", fg: "#FFFFFF" },
};

const KIND_COLORS: Record<string, { bg: string; fg: string }> = {
  runtime: { bg: "#0F766E", fg: "#FFFFFF" },
  service: { bg: "#4F46E5", fg: "#FFFFFF" },
  cli: { bg: "#334155", fg: "#FFFFFF" },
  app: { bg: "#7C3AED", fg: "#FFFFFF" },
  os: { bg: "#059669", fg: "#FFFFFF" },
  font: { bg: "#B45309", fg: "#FFFFFF" },
  library: { bg: "#334155", fg: "#FFFFFF" },
  plugin: { bg: "var(--chart-4)", fg: "var(--primary-foreground)" },
};

/** ecosystem → purl type. 패키지 저장소가 따로 없는 생태계는 뺀다. */
export const PURL_TYPE: Record<string, string> = {
  go: "golang",
  python: "pypi",
  node: "npm",
  rust: "cargo",
  java: "maven",
};

/** 상위 제품에 붙어야 쓸 수 있는 형태. 배지에 상위 제품 이름을 쓴다. */
const HOSTED_KINDS = new Set(["extension", "theme", "plugin"]);

export function catalogTag(c: Pick<CatalogRow, "kind" | "ecosystem"> & { parent?: string | null }): Tag {
  const kind = labelOf(KIND_LABEL, c.kind);
  const purl = PURL_TYPE[c.ecosystem];
  const registry = purl ? ` · pkg:${purl}` : "";
  if (c.kind === "library") {
    const lang = c.ecosystem === "common" ? "" : labelOf(ECOSYSTEM_LABEL, c.ecosystem);
    if (!lang) {
      return {
        text: kind,
        title: `${kind}${registry}`,
        badge: { label: kind, ...(KIND_COLORS[c.kind] ?? { bg: "#334155", fg: "#FFFFFF" }) },
      };
    }
    const color = BRAND_COLORS[lang] ?? { bg: "#334155", fg: "#FFFFFF" };
    return {
      text: `${lang} ${kind}`,
      title: `${kind}${registry}`,
      badge: { label: lang, ...color, slug: BRAND_BY_ECOSYSTEM[c.ecosystem] },
      suffix: kind,
    };
  }
  if (HOSTED_KINDS.has(c.kind) && c.parent) {
    const color = BRAND_COLORS[c.parent] ?? { bg: "#334155", fg: "#FFFFFF" };
    return {
      text: `${c.parent} ${kind}`,
      title: `${c.parent} 에 설치하는 ${kind}`,
      badge: { label: c.parent, ...color, slug: BRAND_BY_PARENT[c.parent] },
      suffix: kind,
    };
  }
  if ((c.kind === "cli" || c.kind === "service") && c.ecosystem !== "common") {
    const lang = labelOf(ECOSYSTEM_LABEL, c.ecosystem);
    const color = BRAND_COLORS[lang] ?? { bg: "#334155", fg: "#FFFFFF" };
    return {
      text: kind,
      title: `${kind} (${lang})`,
      badge: { label: lang, ...color, slug: BRAND_BY_ECOSYSTEM[c.ecosystem] },
      suffix: kind,
    };
  }
  const lang = c.ecosystem === "common" ? "" : ` (${labelOf(ECOSYSTEM_LABEL, c.ecosystem)})`;
  return {
    text: kind,
    title: `${kind}${lang}`,
    badge: { label: kind, ...(KIND_COLORS[c.kind] ?? { bg: "#334155", fg: "#FFFFFF" }) },
  };
}
