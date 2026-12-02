// 카탈로그 추가·수정·삭제. 모든 쓰기는 같은 트랜잭션에서 변경 이력을 남긴다.
import type { Database } from "bun:sqlite";
import type { CatalogRow } from "../shared/types";
import { nowTimestamp } from "../shared/time";
import { validateCatalog } from "../shared/validate";
import { deleteCatalog, getCatalog, insertCatalog, updateCatalog } from "../db/repo/catalog";
import { appendEvent } from "../db/repo/events";
import { countInstallationsFor } from "../db/repo/installations";
import { conflict, invalid, notFound } from "./errors";

const target = (swId: string) => `catalog:${swId}`;

export function createCatalog(db: Database, raw: unknown, note = ""): CatalogRow {
  const checked = validateCatalog(raw);
  if (!checked.ok) throw invalid(checked.errors);
  const row = checked.value;
  return db.transaction(() => {
    if (getCatalog(db, row.sw_id)) throw conflict(`sw_id '${row.sw_id}' 가 이미 있습니다`);
    insertCatalog(db, row);
    appendEvent(db, {
      ts: nowTimestamp(),
      action: "add",
      id: target(row.sw_id),
      name: row.name,
      from_ver: "",
      to_ver: row.latest_ver,
      note: note || "카탈로그 등록",
    });
    return row;
  })();
}

export function editCatalog(db: Database, swId: string, raw: unknown, note = ""): CatalogRow {
  const checked = validateCatalog({ ...(raw as object), sw_id: swId });
  if (!checked.ok) throw invalid(checked.errors);
  const row = checked.value;
  return db.transaction(() => {
    const before = getCatalog(db, swId);
    if (!before) throw notFound(`카탈로그 '${swId}'`);
    updateCatalog(db, row);
    appendEvent(db, {
      ts: nowTimestamp(),
      action: "update",
      id: target(swId),
      name: row.name,
      from_ver: before.latest_ver,
      to_ver: row.latest_ver,
      note: note || "카탈로그 수정",
    });
    return row;
  })();
}

export function removeCatalog(db: Database, swId: string, note = ""): void {
  db.transaction(() => {
    const before = getCatalog(db, swId);
    if (!before) throw notFound(`카탈로그 '${swId}'`);
    const used = countInstallationsFor(db, swId);
    if (used > 0) throw conflict(`설치 기록 ${used}건이 이 항목을 쓰고 있어 삭제할 수 없습니다`);
    deleteCatalog(db, swId);
    appendEvent(db, {
      ts: nowTimestamp(),
      action: "delete",
      id: target(swId),
      name: before.name,
      from_ver: before.latest_ver,
      to_ver: "",
      note: note || "카탈로그 삭제",
    });
  })();
}
