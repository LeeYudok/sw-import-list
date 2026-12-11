// catalog 테이블 접근. 비즈니스 규칙(이력 기록 등)은 services 가 맡는다.
// 목록은 넣은 순서(rowid)로 돌려준다. 내보낸 JSONL 의 줄 순서가 바뀌지 않게 하려는 것이고, 화면 정렬은 화면이 한다.
import type { Database } from "bun:sqlite";
import type { CatalogRow } from "../../shared/types";

const COLUMNS =
  "sw_id, name, category, kind, ecosystem, parent, purpose, source_url, homepage_url, latest_ver, latest_date, checked_at, os_support, caution";

export function listCatalog(db: Database): CatalogRow[] {
  return db.query<CatalogRow, []>(`SELECT ${COLUMNS} FROM catalog ORDER BY rowid`).all();
}

export function getCatalog(db: Database, swId: string): CatalogRow | null {
  return db.query<CatalogRow, [string]>(`SELECT ${COLUMNS} FROM catalog WHERE sw_id = ?`).get(swId);
}

export function insertCatalog(db: Database, row: CatalogRow): void {
  db.query(
    `INSERT INTO catalog (${COLUMNS}) VALUES ($sw_id, $name, $category, $kind, $ecosystem, $parent, $purpose, $source_url, $homepage_url, $latest_ver, $latest_date, $checked_at, $os_support, $caution)`,
  ).run(row as never);
}

export function updateCatalog(db: Database, row: CatalogRow): boolean {
  const result = db
    .query(
      `UPDATE catalog SET name = $name, category = $category, kind = $kind, ecosystem = $ecosystem,
         parent = $parent, purpose = $purpose, source_url = $source_url, homepage_url = $homepage_url, latest_ver = $latest_ver,
         latest_date = $latest_date, checked_at = $checked_at, os_support = $os_support, caution = $caution
       WHERE sw_id = $sw_id`,
    )
    .run(row as never);
  return result.changes > 0;
}

export function deleteCatalog(db: Database, swId: string): boolean {
  return db.query("DELETE FROM catalog WHERE sw_id = ?").run(swId).changes > 0;
}
