// 장부 전체 조회와 JSONL 내보내기.
import type { Database } from "bun:sqlite";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import type { Ledger } from "../shared/types";
import { listCatalog } from "../db/repo/catalog";
import { listEvents } from "../db/repo/events";
import { listInstallations } from "../db/repo/installations";
import { toJsonl } from "../db/seed";

export function readLedger(db: Database, version: string): Ledger {
  return {
    version,
    catalog: listCatalog(db),
    installations: listInstallations(db),
    events: listEvents(db),
  };
}

export const EXPORT_FILES = ["catalog.jsonl", "installations.jsonl", "events.jsonl"] as const;

/** DB 를 JSONL 3개로 쓴다. 쓴 파일 경로를 돌려준다. */
export async function exportLedger(db: Database, outDir: string): Promise<string[]> {
  mkdirSync(outDir, { recursive: true });
  const ledger = readLedger(db, "");
  const contents = [ledger.catalog, ledger.installations, ledger.events];
  const paths = EXPORT_FILES.map((name) => join(outDir, name));
  await Promise.all(paths.map((path, i) => Bun.write(path, toJsonl(contents[i]!))));
  return paths;
}
