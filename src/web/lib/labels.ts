// 화면 표기용 이름.
import type { Os, Status, Zone } from "../../shared/types";

export const OS_LABEL: Record<Os, string> = { windows: "Windows", macos: "macOS", linux: "Linux" };
export const ZONE_LABEL: Record<Zone, string> = { airgap: "폐쇄망", local: "로컬" };
export const STATUS_LABEL: Record<Status, string> = {
  latest: "최신",
  update: "업데이트 필요",
  staged: "반입 준비",
  custom: "자체 빌드",
};
export const ACTION_LABEL: Record<string, string> = {
  init: "초기화",
  add: "등록",
  update: "수정",
  stage: "반입 준비",
  delete: "삭제",
};
