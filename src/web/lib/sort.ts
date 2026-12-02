// 열 기준 정렬. 버전 문자열(1.10 > 1.9)도 맞게 비교하도록 numeric 비교를 쓴다.
import type { Column } from "./views";

export type SortDir = "asc" | "desc";
export interface SortState {
  key: string;
  dir: SortDir;
}

const collator = new Intl.Collator("ko", { numeric: true, sensitivity: "base" });

export function sortRows<T>(rows: readonly T[], columns: readonly Column<T>[], sort: SortState | null): T[] {
  if (!sort) return [...rows];
  const column = columns.find((c) => c.key === sort.key);
  if (!column) return [...rows];
  const sign = sort.dir === "asc" ? 1 : -1;
  return [...rows].sort((a, b) => {
    const va = column.value(a);
    const vb = column.value(b);
    // 빈 값은 방향과 관계없이 뒤로 보낸다.
    if (!va && vb) return 1;
    if (va && !vb) return -1;
    return sign * collator.compare(va, vb);
  });
}

export function nextSort(current: SortState | null, key: string): SortState | null {
  if (!current || current.key !== key) return { key, dir: "asc" };
  if (current.dir === "asc") return { key, dir: "desc" };
  return null;
}
