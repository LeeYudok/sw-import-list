#!/usr/bin/env bun
// sw 진입점. 단일 실행파일(bun build --compile)도 이 파일에서 시작한다.
import { parseCli } from "./cli/args";
import { runExport, runHelp, runServe, runVersion } from "./cli/commands";

async function main(argv: string[]): Promise<void> {
  const args = parseCli(argv);
  switch (args.command) {
    case "serve":
      return runServe(args);
    case "export":
      return runExport(args);
    case "version":
      return runVersion();
    case "help":
      return runHelp();
  }
}

main(process.argv.slice(2)).catch((err: unknown) => {
  console.error(`오류: ${(err as Error).message}`);
  process.exit(1);
});
