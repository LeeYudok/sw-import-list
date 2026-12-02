// 이름 옆 배지: 이 항목이 무엇인지(Go 라이브러리, Hugo 테마, 앱 …) 한눈에 보이게 한다.
// 패키지 저장소 종류는 package-url(purl) 의 type 으로 적는다. CycloneDX·SPDX SBOM 이 쓰는 표기다.
import type { CatalogRow } from "../../shared/types";
import { ECOSYSTEM_LABEL, KIND_LABEL, labelOf } from "./labels";

export interface Tag {
  text: string;
  title: string;
}

/** ecosystem → purl type. 패키지 저장소가 따로 없는 생태계는 뺀다. */
export const PURL_TYPE: Record<string, string> = {
  go: "golang",
  python: "pypi",
  node: "npm",
  rust: "cargo",
  java: "maven",
};

/** 상위 제품에 붙어야 쓸 수 있는 형태. 배지에 상위 제품 이름을 쓴다. */
const HOSTED_KINDS = new Set(["extension", "theme"]);

export function catalogTag(c: Pick<CatalogRow, "kind" | "ecosystem"> & { parent?: string | null }): Tag {
  const kind = labelOf(KIND_LABEL, c.kind);
  const purl = PURL_TYPE[c.ecosystem];
  const registry = purl ? ` · pkg:${purl}` : "";
  if (c.kind === "library") {
    const lang = c.ecosystem === "common" ? "" : labelOf(ECOSYSTEM_LABEL, c.ecosystem);
    return { text: lang ? `${lang} ${kind}` : kind, title: `${kind}${registry}` };
  }
  if (HOSTED_KINDS.has(c.kind) && c.parent) {
    return { text: `${c.parent} ${kind}`, title: `${c.parent} 에 설치하는 ${kind}` };
  }
  const lang = c.ecosystem === "common" ? "" : ` (${labelOf(ECOSYSTEM_LABEL, c.ecosystem)})`;
  return { text: kind, title: `${kind}${lang}` };
}
