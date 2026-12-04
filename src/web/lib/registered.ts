// 등록일: 항목이 장부에 들어온 날. 변경 이력(events)은 추가만 하므로 여기서 구한다.
import type { EventRow } from "../../shared/types";

/** 카탈로그 항목의 이력 대상 id. 설치 기록은 자기 id(`<zone>:<os>:<sw_id>`)를 그대로 쓴다. */
export const catalogTarget = (swId: string) => `catalog:${swId}`;

/**
 * 이력 대상 id 로 등록일(YYYY-MM-DD)을 찾는 함수를 만든다.
 * 마지막 `add` 이벤트 날짜를 쓴다(지웠다가 다시 등록하면 다시 등록한 날).
 * `add` 가 없으면 초기 데이터에 처음부터 있던 항목이라 `init` 날짜를, 그것도 없으면 빈 문자열을 준다.
 */
export function registeredLookup(events: readonly EventRow[]): (id: string) => string {
  let initial = "";
  const byId = new Map<string, string>();
  for (const e of events) {
    const day = e.ts.slice(0, 10);
    if (e.action === "init" && initial === "") initial = day;
    else if (e.action === "add") byId.set(e.id, day);
  }
  return (id) => byId.get(id) ?? initial;
}
