// README 기술 스택 배지를 docs/badges/ 에 저장한다. README 는 이 파일을 저장소 상대 경로로 부른다.
// 외부 이미지는 GitHub camo 프록시를 거치고 오프라인 미러에서는 깨지므로 내재화한다.
//   bun scripts/fetch-readme-badges.ts
// 기존 SVG 에 내장된 base64 로고를 꺼내 28px 직사각형 배지(16px 아이콘 + 14px 볼드 라벨)로 생성한다.
import { mkdirSync } from "node:fs";

interface Badge {
  file: string;
  label: string;
  bg: string;
  fg: string;
}

const BADGES: Badge[] = [
  { file: "bun", label: "Bun", bg: "#FBF0DF", fg: "#14151A" },
  { file: "react", label: "React", bg: "#61DAFB", fg: "#14151A" },
  { file: "typescript", label: "TypeScript", bg: "#3178C6", fg: "#FFFFFF" },
  { file: "tailwindcss", label: "Tailwind CSS", bg: "#06B6D4", fg: "#FFFFFF" },
  { file: "shadcn-ui", label: "shadcn/ui", bg: "#18181B", fg: "#FFFFFF" },
  { file: "sqlite", label: "SQLite", bg: "#003B57", fg: "#FFFFFF" },
];

// 14px font-weight:600 sans-serif 기준 문자별 근사 폭(px)
function estimateTextWidth(text: string): number {
  let w = 0;
  for (const ch of text) {
    if ("iljtI1|/ ".includes(ch)) w += 4.5;
    else if ("fkr".includes(ch)) w += 5.5;
    else if ("mwMW".includes(ch)) w += 11.5;
    else if (ch >= "A" && ch <= "Z") w += 9.4;
    else w += 7.8;
  }
  return Math.ceil(w);
}

function recolorLogoDataUri(dataUri: string, fg: string): string {
  const prefix = "data:image/svg+xml;base64,";
  if (!dataUri.startsWith(prefix)) return dataUri;
  const raw = Buffer.from(dataUri.slice(prefix.length), "base64").toString("utf8");
  const colored = raw.includes('fill="')
    ? raw.replace(/fill="[^"]*"/, `fill="${fg}"`)
    : raw.replace("<svg ", `<svg fill="${fg}" `);
  return prefix + Buffer.from(colored, "utf8").toString("base64");
}

mkdirSync("docs/badges", { recursive: true });
for (const b of BADGES) {
  const existing = await Bun.file(`docs/badges/${b.file}.svg`).text();
  const match = existing.match(/href="(data:image\/svg\+xml;base64,[^"]+)"/);
  if (!match?.[1]) {
    throw new Error(`${b.file}: 내장 base64 로고를 찾지 못했습니다`);
  }
  const logoUri = recolorLogoDataUri(match[1], b.fg);
  const textW = estimateTextWidth(b.label);
  const width = 10 + 16 + 7 + textW + 10; // 좌여백 10 + 아이콘 16 + 간격 7 + 텍스트 + 우여백 10

  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="28" role="img" aria-label="${b.label}">`,
    `<title>${b.label}</title>`,
    `<rect width="${width}" height="28" fill="${b.bg}"/>`,
    `<image x="10" y="6" width="16" height="16" href="${logoUri}"/>`,
    `<text x="33" y="19" fill="${b.fg}" font-family="-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif" font-size="14" font-weight="600">${b.label}</text>`,
    `</svg>`,
  ].join("");

  await Bun.write(`docs/badges/${b.file}.svg`, svg);
  console.log(`docs/badges/${b.file}.svg (${width}x28, ${(svg.length / 1024).toFixed(1)} KB)`);
}
