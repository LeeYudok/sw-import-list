// 서버와 화면이 함께 쓰는 타입. 필드 이름은 data/seed/*.jsonl 과 같다.

export const OS_LIST = ["windows", "macos", "linux"] as const;
export const ZONE_LIST = ["airgap", "local"] as const;
export const STATUS_LIST = ["latest", "update", "staged", "custom"] as const;

export type Os = (typeof OS_LIST)[number];
export type Zone = (typeof ZONE_LIST)[number];
export type Status = (typeof STATUS_LIST)[number];

export interface CatalogRow {
  sw_id: string;
  name: string;
  category: string;
  kind: string;
  ecosystem: string;
  parent: string | null;
  purpose: string;
  source_url: string;
  /** 제공 사이트. 공식 사이트, 없으면 소스 저장소. 둘 다 없으면 null. */
  homepage_url: string | null;
  latest_ver: string;
  latest_date: string;
  checked_at: string;
  /** 지원 OS 목록(예: "windows,macos,linux", 조건부는 "macos?"). 없으면 null. */
  os_support: string | null;
  /** 아카이브·호환성 제약 등 주의 메모. 값이 있으면 Software 첫 아이콘을 빨간색으로 강조한다. */
  caution: string | null;
}

export interface InstallationRow {
  id: string;
  sw_id: string;
  os: Os;
  arch: string;
  zone: Zone;
  installed_ver: string;
  installed_date: string;
  status: Status;
  /** 반입 준비 중인 목표 버전. status 가 staged 일 때 쓴다. */
  staged_ver: string | null;
  evidence: string;
  active: boolean;
  updated_at: string;
}

export interface EventRow {
  ts: string;
  action: string;
  id: string;
  name: string;
  from_ver: string;
  to_ver: string;
  note: string;
}

export interface Ledger {
  version: string;
  catalog: CatalogRow[];
  installations: InstallationRow[];
  events: EventRow[];
}

/** 카탈로그 추가·수정 입력. 수정 때 sw_id 는 경로에서 받는다. */
export type CatalogInput = CatalogRow;

/** 설치 추가·수정 입력. id 는 서버가 `<zone>:<os>:<sw_id>` 로 만든다. */
export type InstallationInput = Omit<InstallationRow, "id" | "updated_at">;

/** 쓰기 요청에 붙는 선택 메모. 변경 이력(events.note)에 남는다. */
export interface WithNote {
  note?: string;
}

export function installationId(input: Pick<InstallationRow, "zone" | "os" | "sw_id">): string {
  return `${input.zone}:${input.os}:${input.sw_id}`;
}
