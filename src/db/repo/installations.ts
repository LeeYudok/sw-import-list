// installations 테이블 접근. active 는 DB 에 0/1 로, 코드에서는 boolean 으로 다룬다.
import type { Database } from "bun:sqlite";
import type { InstallationRow } from "../../shared/types";

const COLUMNS =
  "id, sw_id, os, arch, zone, installed_ver, installed_date, status, staged_ver, evidence, active, updated_at";

type DbRow = Omit<InstallationRow, "active"> & { active: number };

function fromDb(row: DbRow): InstallationRow {
  return { ...row, active: row.active === 1 };
}

function toDb(row: InstallationRow): DbRow {
  return { ...row, active: row.active ? 1 : 0 };
}

export function listInstallations(db: Database): InstallationRow[] {
  return db
    .query<DbRow, []>(`SELECT ${COLUMNS} FROM installations ORDER BY rowid`)
    .all()
    .map(fromDb);
}

export function getInstallation(db: Database, id: string): InstallationRow | null {
  const row = db.query<DbRow, [string]>(`SELECT ${COLUMNS} FROM installations WHERE id = ?`).get(id);
  return row ? fromDb(row) : null;
}

export function countInstallationsFor(db: Database, swId: string): number {
  const row = db.query<{ n: number }, [string]>("SELECT count(*) AS n FROM installations WHERE sw_id = ?").get(swId);
  return row?.n ?? 0;
}

export function insertInstallation(db: Database, row: InstallationRow): void {
  db.query(
    `INSERT INTO installations (${COLUMNS}) VALUES ($id, $sw_id, $os, $arch, $zone, $installed_ver, $installed_date, $status, $staged_ver, $evidence, $active, $updated_at)`,
  ).run(toDb(row) as never);
}

export function updateInstallation(db: Database, row: InstallationRow): boolean {
  const result = db
    .query(
      `UPDATE installations SET arch = $arch, installed_ver = $installed_ver, installed_date = $installed_date,
         status = $status, staged_ver = $staged_ver, evidence = $evidence, active = $active, updated_at = $updated_at
       WHERE id = $id`,
    )
    .run(toDb(row) as never);
  return result.changes > 0;
}

export function deleteInstallation(db: Database, id: string): boolean {
  return db.query("DELETE FROM installations WHERE id = ?").run(id).changes > 0;
}
