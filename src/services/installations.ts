// 설치 기록 추가·수정·삭제. id 는 <zone>:<os>:<sw_id> 이고, zone·os·sw_id 는 수정할 수 없다.
import type { Database } from "bun:sqlite";
import { installationId, type InstallationRow } from "../shared/types";
import { nowTimestamp } from "../shared/time";
import { validateInstallation } from "../shared/validate";
import { getCatalog } from "../db/repo/catalog";
import { appendEvent } from "../db/repo/events";
import {
  deleteInstallation,
  getInstallation,
  insertInstallation,
  updateInstallation,
} from "../db/repo/installations";
import { conflict, invalid, notFound } from "./errors";

/** 이력에 남길 버전. 반입 준비 중이면 목표 버전을, 아니면 설치 버전을 쓴다. */
function targetVersion(row: InstallationRow): string {
  return row.status === "staged" && row.staged_ver ? row.staged_ver : row.installed_ver;
}

function catalogName(db: Database, swId: string): string {
  const entry = getCatalog(db, swId);
  if (!entry) throw invalid({ sw_id: `카탈로그에 '${swId}' 가 없습니다` });
  return entry.name;
}

export function createInstallation(db: Database, raw: unknown, note = ""): InstallationRow {
  const checked = validateInstallation(raw);
  if (!checked.ok) throw invalid(checked.errors);
  const ts = nowTimestamp();
  const row: InstallationRow = { ...checked.value, id: installationId(checked.value), updated_at: ts };
  return db.transaction(() => {
    const name = catalogName(db, row.sw_id);
    if (getInstallation(db, row.id)) throw conflict(`'${row.id}' 설치 기록이 이미 있습니다`);
    insertInstallation(db, row);
    appendEvent(db, {
      ts,
      action: row.status === "staged" ? "stage" : "add",
      id: row.id,
      name,
      from_ver: row.status === "staged" ? row.installed_ver : "",
      to_ver: targetVersion(row),
      note: note || "설치 기록 등록",
    });
    return row;
  })();
}

export function editInstallation(db: Database, id: string, raw: unknown, note = ""): InstallationRow {
  return db.transaction(() => {
    const before = getInstallation(db, id);
    if (!before) throw notFound(`설치 기록 '${id}'`);
    // 식별 필드는 기존 값으로 고정한다.
    const checked = validateInstallation({
      ...(raw as object),
      sw_id: before.sw_id,
      os: before.os,
      zone: before.zone,
    });
    if (!checked.ok) throw invalid(checked.errors);
    const ts = nowTimestamp();
    const row: InstallationRow = { ...checked.value, id, updated_at: ts };
    updateInstallation(db, row);
    appendEvent(db, {
      ts,
      action: row.status === "staged" && before.status !== "staged" ? "stage" : "update",
      id,
      name: catalogName(db, row.sw_id),
      from_ver: targetVersion(before),
      to_ver: targetVersion(row),
      note: note || "설치 기록 수정",
    });
    return row;
  })();
}

export function removeInstallation(db: Database, id: string, note = ""): void {
  db.transaction(() => {
    const before = getInstallation(db, id);
    if (!before) throw notFound(`설치 기록 '${id}'`);
    deleteInstallation(db, id);
    appendEvent(db, {
      ts: nowTimestamp(),
      action: "delete",
      id,
      name: getCatalog(db, before.sw_id)?.name ?? before.sw_id,
      from_ver: targetVersion(before),
      to_ver: "",
      note: note || "설치 기록 삭제",
    });
  })();
}
