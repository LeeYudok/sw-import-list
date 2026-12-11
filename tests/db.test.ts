import { Database } from "bun:sqlite";
import { describe, expect, test } from "bun:test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { openLedgerDb } from "../src/db";
import { openDatabase, schemaVersion } from "../src/db/connection";
import { getCatalog } from "../src/db/repo/catalog";
import { SCHEMA_V1, SCHEMA_VERSION } from "../src/db/schema";
import { embeddedSeed, parseJsonl, toJsonl } from "../src/db/seed";
import { exportLedger, readLedger } from "../src/services/ledger";
import { seededDb } from "./helpers";

describe("시드", () => {
  test("내장 JSONL 건수", () => {
    const seed = embeddedSeed();
    expect(seed.catalog).toHaveLength(140);
    expect(seed.installations).toHaveLength(155);
    expect(seed.events).toHaveLength(210);
  });

  test("DB 에 그대로 들어간다", () => {
    const ledger = readLedger(seededDb(), "t");
    expect(ledger.catalog).toHaveLength(140);
    expect(ledger.installations).toHaveLength(155);
    expect(ledger.events).toHaveLength(210);
    expect(ledger.installations.every((i) => typeof i.active === "boolean")).toBe(true);
  });

  test("openLedgerDb 는 빈 DB 만 시드한다", () => {
    const dir = mkdtempSync(join(tmpdir(), "sw-"));
    try {
      const path = join(dir, "sw.db");
      const first = openLedgerDb(path);
      expect(first.seeded).toBe(true);
      first.db.close();
      const second = openLedgerDb(path);
      expect(second.seeded).toBe(false);
      expect(readLedger(second.db, "t").catalog).toHaveLength(140);
      second.db.close();
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe("스키마", () => {
  test("user_version 이 최신이다", () => {
    expect(schemaVersion(openDatabase(":memory:"))).toBe(SCHEMA_VERSION);
  });

  test("없는 카탈로그를 가리키는 설치 기록은 FK 로 막힌다", () => {
    const db = seededDb();
    expect(() =>
      db.run(
        `INSERT INTO installations VALUES ('local:macos:nope','nope','macos','arm64','local','1','2026-01-01','latest','x',1,'t')`,
      ),
    ).toThrow();
  });

  test("상태 값은 CHECK 로 막힌다", () => {
    const db = seededDb();
    expect(() => db.run("UPDATE installations SET status = 'bogus'")).toThrow();
  });
});

describe("JSONL", () => {
  test("빈 줄을 건너뛰고 줄 번호로 오류를 알린다", () => {
    expect(parseJsonl('{"a":1}\n\n{"a":2}\n')).toEqual([{ a: 1 }, { a: 2 }]);
    expect(() => parseJsonl('{"a":1}\n{bad', "x.jsonl")).toThrow("x.jsonl:2");
  });

  test("내보내기는 시드와 같은 내용이다", async () => {
    const dir = mkdtempSync(join(tmpdir(), "sw-"));
    try {
      const paths = await exportLedger(seededDb(), dir);
      const seed = embeddedSeed();
      const [catalog, installations, events] = await Promise.all(paths.map((p) => Bun.file(p).text()));
      expect(parseJsonl(catalog!)).toEqual(seed.catalog);
      expect(parseJsonl(installations!)).toEqual(seed.installations);
      expect(parseJsonl(events!)).toEqual(seed.events);
      expect(toJsonl([])).toBe("");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe("마이그레이션", () => {
  test("v1 DB 를 열면 homepage_url 열이 생기고 기존 행은 NULL 이다", () => {
    const dir = mkdtempSync(join(tmpdir(), "sw-"));
    try {
      const path = join(dir, "v1.db");
      const v1 = new Database(path, { create: true });
      v1.run(SCHEMA_V1);
      v1.run("PRAGMA user_version = 1");
      v1.run(
        "INSERT INTO catalog VALUES ('a','A','도구','cli','go',NULL,'p','https://example.com','1','2026-01-01','2026-01-01')",
      );
      v1.close();
      const db = openDatabase(path);
      expect(schemaVersion(db)).toBe(SCHEMA_VERSION);
      expect(getCatalog(db, "a")).toMatchObject({ homepage_url: null, os_support: null, caution: null });
      db.close();
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
