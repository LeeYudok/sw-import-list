// 단일 실행파일 빌드. 화면(React)·SQLite 드라이버·초기 데이터를 모두 한 파일에 넣는다.
//   bun scripts/build.ts            맥(darwin-arm64)
//   bun scripts/build.ts windows    Windows x64 → dist/sw-<버전>.exe
//   bun scripts/build.ts all        세 OS 모두
import tailwind from "bun-plugin-tailwind";
import { mkdirSync } from "node:fs";
import pkg from "../package.json";

interface Target {
  name: string;
  bunTarget: Bun.Build.CompileTarget;
  outfile: (version: string) => string;
}

const TARGETS: Record<string, Target> = {
  mac: { name: "mac", bunTarget: "bun-darwin-arm64", outfile: (v) => `dist/sw-${v}-darwin-arm64` },
  windows: { name: "windows", bunTarget: "bun-windows-x64", outfile: (v) => `dist/sw-${v}.exe` },
  linux: { name: "linux", bunTarget: "bun-linux-x64", outfile: (v) => `dist/sw-${v}-linux-x64` },
};

function selectTargets(arg: string | undefined): Target[] {
  if (!arg) return [TARGETS.mac!];
  if (arg === "all") return Object.values(TARGETS);
  const target = TARGETS[arg];
  if (!target) throw new Error(`알 수 없는 대상: ${arg} (mac | windows | linux | all)`);
  return [target];
}

async function build(target: Target, version: string): Promise<string> {
  const outfile = target.outfile(version);
  const result = await Bun.build({
    entrypoints: ["src/cli.ts"],
    // 화면(HTML import)도 같은 플러그인으로 묶여 Tailwind 가 처리된다.
    plugins: [tailwind],
    minify: true,
    compile: {
      target: target.bunTarget,
      outfile,
      // 실행 위치의 설정 파일이 실행파일 동작을 바꾸지 않게 한다.
      autoloadBunfig: false,
      autoloadDotenv: false,
      autoloadTsconfig: false,
      autoloadPackageJson: false,
    },
  });
  if (!result.success) {
    for (const log of result.logs) console.error(log);
    throw new Error(`빌드 실패: ${target.name}`);
  }
  return outfile;
}

const version: string = pkg.version;
mkdirSync("dist", { recursive: true });
for (const target of selectTargets(process.argv[2])) {
  const outfile = await build(target, version);
  const size = Bun.file(outfile).size / 1024 / 1024;
  console.log(`${target.name.padEnd(8)} ${outfile} (${size.toFixed(1)} MB)`);
}
