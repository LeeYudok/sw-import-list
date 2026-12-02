// events 테이블 접근. 이력은 추가만 한다(수정·삭제 없음).
import type { Database } from "bun:sqlite";
import type { EventRow } from "../../shared/types";

export function listEvents(db: Database): EventRow[] {
  return db
    .query<EventRow, []>(
      "SELECT ts, action, target_id AS id, name, from_ver, to_ver, note FROM events ORDER BY seq",
    )
    .all();
}

export function appendEvent(db: Database, event: EventRow): void {
  db.query(
    `INSERT INTO events (ts, action, target_id, name, from_ver, to_ver, note)
     VALUES ($ts, $action, $id, $name, $from_ver, $to_ver, $note)`,
  ).run(event as never);
}
