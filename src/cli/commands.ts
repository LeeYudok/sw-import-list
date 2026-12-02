// 명령별 실행. 진입점(cli.ts)은 인자 해석과 오류 처리만 한다.
import { resolve } from "node:path";
import pkg from "../../package.json";
import { openLedgerDb } from "../db";
import { startServer } from "../server";
import { exportLedger } from "../services/ledger";
import { HELP_TEXT, type CliArgs } from "./args";
import { openBrowser } from "./open-browser";
import { defaultDbPath, defaultExportDir } from "./paths";

export const VERSION: string = pkg.version;

export function runVersion(): void {
  console.log(`sw ${VERSION}`);
}

export function runHelp(): void {
  console.log(HELP_TEXT);
}

export function runServe(args: CliArgs): void {
  const dbPath = resolve(args.db ?? defaultDbPath());
  const { db, seeded } = openLedgerDb(dbPath);
  const server = startServer({ db, version: VERSION, port: args.port, dev: args.dev });
  const url = `http://127.0.0.1:${server.port}/`;

  console.log(`sw ${VERSION}`);
  console.log(`DB    ${dbPath}${seeded ? " (내장 초기 데이터로 새로 만듦)" : ""}`);
  console.log(`화면  ${url}`);
  console.log("끝내려면 Ctrl+C");
  if (args.open) openBrowser(url);

  const shutdown = () => {
    server.stop();
    db.close();
    process.exit(0);
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

export async function runExport(args: CliArgs): Promise<void> {
  const dbPath = resolve(args.db ?? defaultDbPath());
  const outDir = resolve(args.out ?? defaultExportDir());
  const { db } = openLedgerDb(dbPath);
  try {
    const paths = await exportLedger(db, outDir);
    for (const path of paths) console.log(`썼음  ${path}`);
  } finally {
    db.close();
  }
}
