// README 기술 스택 배지를 docs/badges/ 에 저장한다. README 는 이 파일을 저장소 상대 경로로 부른다.
// 외부 이미지는 GitHub camo 프록시를 거치고 폐쇄망 미러에서는 깨지므로 내재화한다.
//   bun scripts/fetch-readme-badges.ts
// 배지를 바꾸거나 더할 때만 돌린다. 받은 SVG 는 로고까지 data URI 로 품고 있어 외부 참조가 없다.
import { mkdirSync } from "node:fs";

interface Badge {
  file: string;
  label: string;
  color: string;
  logo: string;
  logoColor: string;
}

const BADGES: Badge[] = [
  { file: "bun", label: "Bun", color: "000000", logo: "bun", logoColor: "white" },
  { file: "react", label: "React", color: "20232A", logo: "react", logoColor: "61DAFB" },
  { file: "typescript", label: "TypeScript", color: "3178C6", logo: "typescript", logoColor: "white" },
  { file: "tailwindcss", label: "Tailwind_CSS", color: "06B6D4", logo: "tailwindcss", logoColor: "white" },
  { file: "shadcn-ui", label: "shadcn%2Fui", color: "000000", logo: "shadcnui", logoColor: "white" },
  { file: "sqlite", label: "SQLite", color: "003B57", logo: "sqlite", logoColor: "white" },
];

mkdirSync("docs/badges", { recursive: true });
for (const b of BADGES) {
  const url = `https://img.shields.io/badge/${b.label}-${b.color}?style=flat-square&logo=${b.logo}&logoColor=${b.logoColor}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${b.file}: HTTP ${res.status}`);
  const svg = await res.text();
  // 로고(data URI)와 SVG 네임스페이스 말고 다른 http 참조가 있으면 내재화가 아니다.
  const external = svg.match(/(?:href|src)="https?:\/\/[^"]+"/g) ?? [];
  if (external.length) throw new Error(`${b.file}: 외부 참조 ${external.join(", ")}`);
  await Bun.write(`docs/badges/${b.file}.svg`, svg);
  console.log(`docs/badges/${b.file}.svg (${(svg.length / 1024).toFixed(1)} KB)`);
}
