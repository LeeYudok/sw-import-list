// DB 계층 진입점. 열고, 비어 있으면 내장 시드로 채운다.
import type { Database } from "bun:sqlite";
import { isEmpty, openDatabase } from "./connection";
import { embeddedSeed, loadSeed } from "./seed";

export interface OpenedLedgerDb {
  db: Database;
  seeded: boolean;
}

export function openLedgerDb(path: string): OpenedLedgerDb {
  const db = openDatabase(path);
  if (!isEmpty(db)) return { db, seeded: false };
  loadSeed(db, embeddedSeed());
  return { db, seeded: true };
}
