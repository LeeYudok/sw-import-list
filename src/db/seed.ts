// JSONL 읽기·쓰기와 빈 DB 시드. 시드 JSONL 은 실행파일에 텍스트로 내장된다.
import type { Database } from "bun:sqlite";
import catalogText from "../../data/seed/catalog.jsonl" with { type: "text" };
import installationsText from "../../data/seed/installations.jsonl" with { type: "text" };
import eventsText from "../../data/seed/events.jsonl" with { type: "text" };
import type { CatalogRow, EventRow, InstallationRow } from "../shared/types";
import { insertCatalog } from "./repo/catalog";
import { appendEvent } from "./repo/events";
import { insertInstallation } from "./repo/installations";

export interface SeedData {
  catalog: CatalogRow[];
  installations: InstallationRow[];
  events: EventRow[];
}

export function parseJsonl<T>(text: string, source = "jsonl"): T[] {
  return text
    .split(/\r?\n/)
    .map((line, i) => ({ line: line.trim(), no: i + 1 }))
    .filter(({ line }) => line !== "")
    .map(({ line, no }) => {
      try {
        return JSON.parse(line) as T;
      } catch (err) {
        throw new Error(`${source}:${no} JSON 파싱 실패: ${(err as Error).message}`);
      }
    });
}

/** 값이 null 인 선택 필드(parent, homepage_url, staged_ver)는 원본 JSONL 처럼 키를 뺀다. */
function withoutNulls(row: object): object {
  return Object.fromEntries(Object.entries(row).filter(([, v]) => v !== null));
}

export function toJsonl(rows: readonly object[]): string {
  return rows.map((row) => JSON.stringify(withoutNulls(row))).join("\n") + (rows.length ? "\n" : "");
}

export function embeddedSeed(): SeedData {
  return {
    catalog: parseJsonl<CatalogRow>(catalogText, "catalog.jsonl"),
    installations: parseJsonl<InstallationRow>(installationsText, "installations.jsonl"),
    events: parseJsonl<EventRow>(eventsText, "events.jsonl"),
  };
}

/** 데이터를 한 트랜잭션으로 넣는다. 실패하면 아무것도 남기지 않는다. */
export function loadSeed(db: Database, seed: SeedData): void {
  db.transaction(() => {
    for (const row of seed.catalog) {
      insertCatalog(db, {
        ...row,
        parent: row.parent ?? null,
        homepage_url: row.homepage_url ?? null,
        os_support: row.os_support ?? null,
        caution: row.caution ?? null,
      });
    }
    for (const row of seed.installations) insertInstallation(db, { ...row, staged_ver: row.staged_ver ?? null });
    for (const row of seed.events) appendEvent(db, row);
  })();
}
