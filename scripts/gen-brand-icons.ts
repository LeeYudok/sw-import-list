// 목록 로고(Simple Icons, CC0)에서 쓰는 것만 뽑아 소스에 넣는다. 오프라인 환경이라 런타임에 외부에서 받지 않는다.
//   bun scripts/gen-brand-icons.ts
// simple-icons 패키지는 이 스크립트에서만 쓰는 개발 의존성이다. 번들에는 path 문자열만 들어간다.
import * as si from "simple-icons";
import { usedBrandSlugs } from "../src/web/lib/brand";

interface SimpleIcon {
  slug: string;
  title: string;
  path: string;
}

const icons = new Map<string, SimpleIcon>();
for (const value of Object.values(si) as unknown[]) {
  const icon = value as Partial<SimpleIcon>;
  if (icon && typeof icon.slug === "string" && typeof icon.path === "string" && typeof icon.title === "string") {
    icons.set(icon.slug, icon as SimpleIcon);
  }
}

const slugs = usedBrandSlugs();
const missing = slugs.filter((s) => !icons.has(s));
if (missing.length) throw new Error(`Simple Icons 에 없는 slug: ${missing.join(", ")}`);

const version: string = (await Bun.file("node_modules/simple-icons/package.json").json()).version;
const body = slugs
  .map((s) => {
    const icon = icons.get(s)!;
    return `  ${JSON.stringify(s)}: { title: ${JSON.stringify(icon.title)}, path: ${JSON.stringify(icon.path)} },`;
  })
  .join("\n");

const out = `// 자동 생성 파일 — 직접 고치지 않는다. bun scripts/gen-brand-icons.ts 로 다시 만든다.
// 출처: Simple Icons ${version} (https://github.com/simple-icons/simple-icons), 아이콘 데이터는 CC0 1.0.
// 로고는 각 상표권자의 것이다. 제품을 알아보게 하는 용도로만 쓴다.
export interface BrandIcon {
  title: string;
  /** viewBox 0 0 24 24 기준 SVG path. */
  path: string;
}

export const BRAND_ICONS: Record<string, BrandIcon> = {
${body}
};
`;
await Bun.write("src/web/lib/brand-icons.gen.ts", out);
console.log(`brand-icons.gen.ts: ${slugs.length}개, ${(out.length / 1024).toFixed(1)} KB`);
