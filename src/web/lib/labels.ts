// 화면 표기용 이름.
import type { Os, Status, Zone } from "../../shared/types";

export const OS_LABEL: Record<Os, string> = { windows: "Windows", macos: "macOS", linux: "Linux" };
export const ZONE_LABEL: Record<Zone, string> = { airgap: "오프라인", local: "로컬" };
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

/** 형태(kind) 표기. 목록에 없는 값은 원래 값 그대로 보인다. */
export const KIND_LABEL: Record<string, string> = {
  library: "라이브러리",
  cli: "CLI",
  app: "앱",
  service: "서비스",
  runtime: "런타임",
  extension: "확장",
  plugin: "AI 플러그인",
  theme: "테마",
  font: "폰트",
  os: "OS",
};

/** 언어·생태계(ecosystem) 표기. */
export const ECOSYSTEM_LABEL: Record<string, string> = {
  go: "Go",
  python: "Python",
  node: "Node.js",
  rust: "Rust",
  java: "Java",
  "c-cpp": "C/C++",
  web: "Web",
  common: "공통",
};

export const labelOf = (map: Record<string, string>, value: string): string => map[value] ?? value;
