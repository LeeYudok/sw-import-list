import { describe, expect, test } from "bun:test";
import { createCatalog, editCatalog, removeCatalog } from "../src/services/catalog";
import { ServiceError } from "../src/services/errors";
import { createInstallation, editInstallation, removeInstallation } from "../src/services/installations";
import { readLedger } from "../src/services/ledger";
import { sampleCatalog, sampleInstallation, seededDb } from "./helpers";

function codeOf(fn: () => unknown): string | undefined {
  try {
    fn();
  } catch (err) {
    return err instanceof ServiceError ? err.code : "other";
  }
  return undefined;
}

describe("카탈로그 서비스", () => {
  test("추가·수정·삭제마다 이력을 남긴다", () => {
    const db = seededDb();
    createCatalog(db, sampleCatalog, "메모");
    editCatalog(db, "test-tool", { ...sampleCatalog, latest_ver: "2.1.0" });
    removeCatalog(db, "test-tool");
    const events = readLedger(db, "t").events.slice(-3);
    expect(events.map((e) => e.action)).toEqual(["add", "update", "delete"]);
    expect(events[0]!.note).toBe("메모");
    expect(events[1]).toMatchObject({ from_ver: "2.0.0", to_ver: "2.1.0" });
  });

  test("잘못된 입력·중복·없는 항목", () => {
    const db = seededDb();
    expect(codeOf(() => createCatalog(db, { ...sampleCatalog, sw_id: "Bad Id" }))).toBe("invalid");
    createCatalog(db, sampleCatalog);
    expect(codeOf(() => createCatalog(db, sampleCatalog))).toBe("conflict");
    expect(codeOf(() => editCatalog(db, "nope", { ...sampleCatalog, sw_id: "nope" }))).toBe("not_found");
    expect(codeOf(() => removeCatalog(db, "nope"))).toBe("not_found");
  });

  test("설치 기록이 있으면 삭제를 막고, 아무것도 바꾸지 않는다", () => {
    const db = seededDb();
    const before = readLedger(db, "t");
    const used = before.installations[0]!.sw_id;
    expect(codeOf(() => removeCatalog(db, used))).toBe("conflict");
    expect(readLedger(db, "t")).toEqual(before);
  });
});

describe("설치 서비스", () => {
  test("id 를 만들고, 식별 필드는 수정되지 않는다", () => {
    const db = seededDb();
    createCatalog(db, sampleCatalog);
    const row = createInstallation(db, sampleInstallation);
    expect(row.id).toBe("local:macos:test-tool");
    const edited = editInstallation(db, row.id, { ...sampleInstallation, os: "windows", installed_ver: "2.0.0", status: "latest" });
    expect(edited).toMatchObject({ os: "macos", installed_ver: "2.0.0", status: "latest" });
    removeInstallation(db, row.id);
    const events = readLedger(db, "t").events.slice(-3);
    expect(events.map((e) => e.action)).toEqual(["add", "update", "delete"]);
    expect(events[1]).toMatchObject({ from_ver: "1.0.0", to_ver: "2.0.0", name: "Test Tool" });
  });

  test("반입 준비 상태는 stage 이력으로 남는다", () => {
    const db = seededDb();
    createCatalog(db, sampleCatalog);
    createInstallation(db, { ...sampleInstallation, status: "staged" });
    expect(readLedger(db, "t").events.at(-1)!.action).toBe("stage");
  });

  test("없는 카탈로그·중복·없는 기록", () => {
    const db = seededDb();
    expect(codeOf(() => createInstallation(db, sampleInstallation))).toBe("invalid");
    createCatalog(db, sampleCatalog);
    createInstallation(db, sampleInstallation);
    expect(codeOf(() => createInstallation(db, sampleInstallation))).toBe("conflict");
    expect(codeOf(() => editInstallation(db, "x:y:z", sampleInstallation))).toBe("not_found");
    expect(codeOf(() => removeInstallation(db, "x:y:z"))).toBe("not_found");
  });
});
