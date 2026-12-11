// 탭별 화면 정의: 어떤 행을 보여 주고, 어떤 열이 있고, 무엇으로 거르는지.
import type { CatalogRow, EventRow, InstallationRow, Ledger, Os, Status } from "../../shared/types";
import { ACTION_LABEL, ECOSYSTEM_LABEL, KIND_LABEL, labelOf, OS_LABEL, STATUS_LABEL, ZONE_LABEL } from "./labels";
import { catalogIcon, licenseCaution, type RowIconSpec } from "./brand";
import { catalogDomain, DOMAIN_LABEL, type Domain } from "./domain";
import { catalogTag, type Tag } from "./tag";
import { formatOsSupport } from "./os-support";
import { catalogTarget, registeredLookup } from "./registered";

/** 열 프리셋. 숫자가 작을수록 기본으로 보인다. */
export type Preset = "simple" | "view" | "full";
export const PRESET_LEVEL: Record<Preset, number> = { simple: 1, view: 2, full: 3 };
export const PRESET_LABEL: Record<Preset, string> = { simple: "간단", view: "기본", full: "전체" };

// 행을 받는 콜백은 메서드 문법으로 둔다. 그래야 ViewDef<MatrixRow> 같은 구체 정의를
// 탭 목록에서 ViewDef<unknown>(AnyView) 하나로 묶을 수 있다(매개변수 이변성).
export interface Column<T> {
  key: string;
  label: string;
  level: 1 | 2 | 3;
  value(row: T): string;
  /** 상태 배지처럼 글자가 아닌 표시가 필요할 때. */
  status?(row: T): Status | null;
  /** 지원 OS 아이콘 슬롯으로 표시할 때. */
  osSupport?(row: T): string | null;
  link?(row: T): string | null;
  /** 글자 뒤에 붙이는 배지(예: Go 라이브러리). */
  tag?(row: T): Tag | null;
  /** 글자 앞에 붙이는 로고. */
  icon?(row: T): RowIconSpec | null;
  /** 라이선스 확인 필요 배지 문구. */
  licenseNote?(row: T): string | null;
  mono?: boolean;
}

export interface Facets {
  domain: Domain | "";
  category: string;
  ecosystem: string;
  kind: string;
  statuses: Status[];
}

export type RowKind = "catalog" | "installation" | "event";

export interface ViewDef<T> {
  id: TabId;
  label: string;
  rowKind: RowKind;
  rows(ledger: Ledger): T[];
  rowKey(row: T): string;
  columns: Column<T>[];
  facets(row: T): Facets;
  searchText(row: T): string;
}

export type TabId = "matrix" | "windows" | "macos" | "linux" | "updates" | "history";

export interface InstallRow extends InstallationRow {
  catalog: CatalogRow;
  /** 등록일(YYYY-MM-DD). 변경 이력에서 구한다. */
  registered: string;
}

export interface MatrixRow extends CatalogRow {
  byOs: Partial<Record<Os, InstallationRow>>;
  /** 등록일(YYYY-MM-DD). 변경 이력에서 구한다. */
  registered: string;
}

const NO_FACETS: Facets = { domain: "", category: "", ecosystem: "", kind: "", statuses: [] };

function catalogIndex(ledger: Ledger): Map<string, CatalogRow> {
  return new Map(ledger.catalog.map((c) => [c.sw_id, c]));
}

export function joinInstallations(ledger: Ledger): InstallRow[] {
  const index = catalogIndex(ledger);
  const registered = registeredLookup(ledger.events);
  return ledger.installations.flatMap((inst) => {
    const catalog = index.get(inst.sw_id);
    return catalog ? [{ ...inst, catalog, registered: registered(inst.id) }] : [];
  });
}

/** OS 마다 대표 설치 기록 하나를 고른다(활성 기록 우선). */
export function matrixRows(ledger: Ledger): MatrixRow[] {
  const byOs = new Map<string, Partial<Record<Os, InstallationRow>>>();
  for (const inst of ledger.installations) {
    const slot = byOs.get(inst.sw_id) ?? {};
    const current = slot[inst.os];
    if (!current || (!current.active && inst.active)) slot[inst.os] = inst;
    byOs.set(inst.sw_id, slot);
  }
  const registered = registeredLookup(ledger.events);
  return ledger.catalog.map((c) => ({ ...c, byOs: byOs.get(c.sw_id) ?? {}, registered: registered(catalogTarget(c.sw_id)) }));
}

const catalogFacets = (c: CatalogRow, statuses: Status[]): Facets => ({
  domain: catalogDomain(c),
  category: c.category,
  ecosystem: c.ecosystem,
  kind: c.kind,
  statuses,
});

const catalogSearch = (c: CatalogRow) =>
  [
    c.sw_id,
    c.name,
    DOMAIN_LABEL[catalogDomain(c)],
    c.category,
    c.kind,
    labelOf(KIND_LABEL, c.kind),
    c.ecosystem,
    labelOf(ECOSYSTEM_LABEL, c.ecosystem),
    catalogTag(c).text,
    c.parent ?? "",
    c.purpose,
    c.latest_ver,
    c.os_support ?? "",
    formatOsSupport(c.os_support),
    c.caution ?? "",
  ].join(" ");

function osColumn(os: Os): Column<MatrixRow> {
  return {
    key: `os_${os}`,
    label: OS_LABEL[os],
    level: 2,
    value: (r) => r.byOs[os]?.installed_ver ?? "",
    status: (r) => r.byOs[os]?.status ?? null,
    mono: true,
  };
}

const matrixView: ViewDef<MatrixRow> = {
  id: "matrix",
  label: "전체 비교 (OS 매트릭스)",
  rowKind: "catalog",
  rows: matrixRows,
  rowKey: (r) => r.sw_id,
  columns: [
    { key: "name", label: "Software", level: 1, value: (r) => r.name, link: (r) => r.homepage_url, tag: catalogTag, icon: catalogIcon, licenseNote: licenseCaution },
    { key: "latest_ver", label: "Latest", level: 1, value: (r) => r.latest_ver, mono: true },
    // 반입 준비 버전은 아직 카탈로그에 두지 않는다. 설치 탭의 반입버전 열을 본다.
    { key: "staged_ver", label: "Staged", level: 1, value: () => "-", mono: true },
    { key: "os_support", label: "지원 OS", level: 1, value: (r) => formatOsSupport(r.os_support), osSupport: (r) => r.os_support },
    { key: "category", label: "Category", level: 1, value: (r) => r.category },
    { key: "purpose", label: "Purpose", level: 1, value: (r) => r.purpose },
    { key: "registered", label: "Registered", level: 1, value: (r) => r.registered, mono: true },
    osColumn("windows"),
    osColumn("macos"),
    osColumn("linux"),
    { key: "kind", label: "Kind", level: 2, value: (r) => labelOf(KIND_LABEL, r.kind) },
    { key: "ecosystem", label: "Stack", level: 2, value: (r) => labelOf(ECOSYSTEM_LABEL, r.ecosystem) },
    { key: "parent", label: "Parent", level: 3, value: (r) => r.parent ?? "" },
    { key: "latest_date", label: "Released", level: 2, value: (r) => r.latest_date, mono: true },
    { key: "checked_at", label: "Checked", level: 3, value: (r) => r.checked_at, mono: true },
    { key: "homepage_url", label: "Homepage", level: 3, value: (r) => r.homepage_url ?? "", link: (r) => r.homepage_url },
    { key: "source_url", label: "Source", level: 3, value: (r) => r.source_url, link: (r) => r.source_url },
    { key: "caution", label: "주의", level: 3, value: (r) => r.caution ?? "" },
  ],
  facets: (r) =>
    catalogFacets(
      r,
      Object.values(r.byOs).map((i) => i!.status),
    ),
  searchText: catalogSearch,
};

const installColumns: Column<InstallRow>[] = [
  { key: "name", label: "Software", level: 1, value: (r) => r.catalog.name, link: (r) => r.catalog.homepage_url, tag: (r) => catalogTag(r.catalog), icon: (r) => catalogIcon(r.catalog), licenseNote: (r) => licenseCaution(r.catalog) },
  { key: "installed_ver", label: "Installed", level: 1, value: (r) => r.installed_ver, mono: true },
  { key: "latest_ver", label: "Latest", level: 1, value: (r) => r.catalog.latest_ver, mono: true },
  { key: "staged_ver", label: "Staged", level: 1, value: (r) => r.staged_ver || "-", mono: true },
  { key: "status", label: "Status", level: 1, value: (r) => STATUS_LABEL[r.status], status: (r) => r.status },
  { key: "registered", label: "Registered", level: 1, value: (r) => r.registered, mono: true },
  { key: "category", label: "Category", level: 2, value: (r) => r.catalog.category },
  { key: "zone", label: "Zone", level: 2, value: (r) => ZONE_LABEL[r.zone] },
  { key: "arch", label: "Arch", level: 3, value: (r) => r.arch, mono: true },
  { key: "installed_date", label: "Installed Date", level: 2, value: (r) => r.installed_date, mono: true },
  { key: "evidence", label: "Evidence", level: 2, value: (r) => r.evidence },
  { key: "active", label: "Active", level: 3, value: (r) => (r.active ? "예" : "아니오") },
  { key: "updated_at", label: "Updated", level: 3, value: (r) => r.updated_at, mono: true },
  { key: "id", label: "ID", level: 3, value: (r) => r.id, mono: true },
];

function installView(id: TabId, label: string, keep: (r: InstallRow) => boolean): ViewDef<InstallRow> {
  return {
    id,
    label,
    rowKind: "installation",
    rows: (ledger) => joinInstallations(ledger).filter(keep),
    rowKey: (r) => r.id,
    columns: id === "updates" ? [osInstallColumn, ...installColumns] : installColumns,
    facets: (r) => catalogFacets(r.catalog, [r.status]),
    searchText: (r) => `${catalogSearch(r.catalog)} ${r.installed_ver} ${r.evidence} ${r.id}`,
  };
}

const osInstallColumn: Column<InstallRow> = {
  key: "os",
  label: "OS",
  level: 1,
  value: (r) => OS_LABEL[r.os],
};

const historyView: ViewDef<EventRow & { seq: number }> = {
  id: "history",
  label: "변경 이력",
  rowKind: "event",
  rows: (ledger) => ledger.events.map((e, seq) => ({ ...e, seq })).reverse(),
  rowKey: (r) => String(r.seq),
  columns: [
    { key: "ts", label: "Timestamp", level: 1, value: (r) => r.ts, mono: true },
    { key: "action", label: "Action", level: 1, value: (r) => ACTION_LABEL[r.action] ?? r.action },
    { key: "name", label: "Name", level: 1, value: (r) => r.name },
    { key: "from_ver", label: "From", level: 1, value: (r) => r.from_ver, mono: true },
    { key: "to_ver", label: "To", level: 1, value: (r) => r.to_ver, mono: true },
    { key: "note", label: "Note", level: 2, value: (r) => r.note },
    { key: "id", label: "Target", level: 3, value: (r) => r.id, mono: true },
  ],
  facets: () => NO_FACETS,
  searchText: (r) => `${r.name} ${r.note} ${r.id} ${r.from_ver} ${r.to_ver}`,
};

export type AnyView = ViewDef<unknown>;

export const VIEWS: readonly AnyView[] = [
  matrixView,
  installView("windows", "Windows", (r) => r.os === "windows"),
  installView("macos", "macOS", (r) => r.os === "macos"),
  installView("linux", "Linux", (r) => r.os === "linux"),
  installView("updates", "업데이트 대상", (r) => r.status === "update" || r.status === "staged"),
  historyView,
];

export function findView(id: TabId): AnyView {
  return VIEWS.find((v) => v.id === id) ?? VIEWS[0]!;
}

export function visibleColumns<T>(view: ViewDef<T>, preset: Preset): Column<T>[] {
  return view.columns.filter((c) => c.level <= PRESET_LEVEL[preset]);
}
