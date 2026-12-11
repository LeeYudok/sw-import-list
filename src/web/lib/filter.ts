// 검색어와 필터(영역·카테고리·언어·생태계·형태·상태)로 행을 거른다.
import type { Status } from "../../shared/types";
import type { Domain } from "./domain";
import type { ViewDef } from "./views";

export interface Filters {
  q: string;
  domain: Domain | "";
  category: string;
  ecosystem: string;
  kind: string;
  status: Status | "";
}

export const EMPTY_FILTERS: Filters = { q: "", domain: "", category: "", ecosystem: "", kind: "", status: "" };

export function isFiltered(filters: Filters): boolean {
  return Object.values(filters).some((v) => v !== "");
}

export function applyFilters<T>(rows: readonly T[], view: ViewDef<T>, filters: Filters): T[] {
  const terms = filters.q.toLowerCase().split(/\s+/).filter(Boolean);
  return rows.filter((row) => {
    const f = view.facets(row);
    if (filters.domain && f.domain !== filters.domain) return false;
    if (filters.category && f.category !== filters.category) return false;
    if (filters.ecosystem && f.ecosystem !== filters.ecosystem) return false;
    if (filters.kind && f.kind !== filters.kind) return false;
    if (filters.status && !f.statuses.includes(filters.status)) return false;
    if (terms.length === 0) return true;
    const text = view.searchText(row).toLowerCase();
    return terms.every((t) => text.includes(t));
  });
}

export interface FacetOptions {
  category: string[];
  ecosystem: string[];
  kind: string[];
}

export function facetOptions<T>(rows: readonly T[], view: ViewDef<T>): FacetOptions {
  const sets = { category: new Set<string>(), ecosystem: new Set<string>(), kind: new Set<string>() };
  for (const row of rows) {
    const f = view.facets(row);
    if (f.category) sets.category.add(f.category);
    if (f.ecosystem) sets.ecosystem.add(f.ecosystem);
    if (f.kind) sets.kind.add(f.kind);
  }
  const sorted = (s: Set<string>) => [...s].sort((a, b) => a.localeCompare(b, "ko"));
  return { category: sorted(sets.category), ecosystem: sorted(sets.ecosystem), kind: sorted(sets.kind) };
}
