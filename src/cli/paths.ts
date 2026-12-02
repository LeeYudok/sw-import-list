// 실행 환경별 기본 경로. 단일 실행파일이면 실행파일 옆, 개발 실행이면 레포의 data/ 아래.
import { dirname, join, resolve } from "node:path";

/** bun 으로 소스를 직접 돌리는지, 컴파일된 실행파일인지 구분한다. */
export function isCompiled(execPath = process.execPath): boolean {
  const name = execPath.split(/[\\/]/).pop() ?? "";
  return !/^bun(\.exe)?$/i.test(name);
}

export function defaultDbPath(execPath = process.execPath, cwd = process.cwd()): string {
  return isCompiled(execPath) ? join(dirname(execPath), "sw.db") : resolve(cwd, "data", "sw.db");
}

export function defaultExportDir(execPath = process.execPath, cwd = process.cwd()): string {
  return isCompiled(execPath) ? join(dirname(execPath), "export") : resolve(cwd, "data", "seed");
}
