// 등록일: 항목이 장부에 들어온 날. 변경 이력(events)은 추가만 하므로 여기서 구한다.
import { ZONE_LIST, type EventRow } from "../../shared/types";

const ZONES: ReadonlySet<string> = new Set(ZONE_LIST);

/** 카탈로그 항목의 이력 대상 id. 설치 기록은 자기 id(`<zone>:<os>:<sw_id>`)를 그대로 쓴다. */
export const catalogTarget = (swId: string) => `catalog:${swId}`;

/** 설치 이력 대상 id(`<zone>:<os>:<sw_id>`)에서 카탈로그 이력 대상 id(`catalog:<sw_id>`)를 구한다. */
function installationCatalogTarget(id: string): string | null {
  const parts = id.split(":");
  return parts.length === 3 && ZONES.has(parts[0]!) && parts[2] ? catalogTarget(parts[2]) : null;
}

/**
 * 이력 대상 id 로 등록일(YYYY-MM-DD)을 찾는 함수를 만든다.
 * 마지막 `add` 이벤트 날짜를 쓴다(지웠다가 다시 등록하면 다시 등록한 날).
 * `staged` 상태로 최초 등록된 설치 기록은 `add` 대신 `stage` 이벤트만 남으므로,
 * 미설치 상태에서 최초 반입 준비되거나 삭제 후 재등록되거나 `init` 이후 추가된 카탈로그의 최초 `stage` 날짜를 등록일로 쓴다.
 * 해당 이력이 없으면 초기 데이터에 처음부터 있던 항목이라 `init` 날짜를, 그것도 없으면 빈 문자열을 준다.
 */
export function registeredLookup(events: readonly EventRow[]): (id: string) => string {
  let initial = "";
  const byId = new Map<string, string>();
  const deleted = new Set<string>();
  for (const e of events) {
    const day = e.ts.slice(0, 10);
    if (e.action === "init" && initial === "") {
      initial = day;
    } else if (e.action === "add") {
      byId.set(e.id, day);
      deleted.delete(e.id);
    } else if (e.action === "delete") {
      byId.delete(e.id);
      deleted.add(e.id);
    } else if (e.action === "stage" && !byId.has(e.id)) {
      const catId = installationCatalogTarget(e.id);
      const isInitialStage =
        e.from_ver === "" ||
        e.from_ver === "미설치" ||
        deleted.has(e.id) ||
        (catId !== null && byId.has(catId));
      if (isInitialStage) {
        byId.set(e.id, day);
        deleted.delete(e.id);
      }
    }
  }
  return (id) => byId.get(id) ?? initial;
}
