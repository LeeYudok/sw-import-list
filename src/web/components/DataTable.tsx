import { CaretDown, CaretUp, PencilSimple } from "@phosphor-icons/react";
import type { SortState } from "../lib/sort";
import type { Column } from "../lib/views";
import { StatusBadge } from "./StatusBadge";

interface DataTableProps<T> {
  columns: readonly Column<T>[];
  rows: readonly T[];
  rowKey: (row: T) => string;
  sort: SortState | null;
  onSort: (key: string) => void;
  onEdit?: (row: T) => void;
}

function Cell<T>({ column, row }: { column: Column<T>; row: T }) {
  const text = column.value(row);
  const status = column.status?.(row) ?? null;
  const link = column.link?.(row) ?? null;
  if (status) return <StatusBadge status={status} text={text || undefined} />;
  if (link) {
    return (
      <a href={link} target="_blank" rel="noreferrer noopener">
        {text}
      </a>
    );
  }
  return <>{text}</>;
}

export function DataTable<T>({ columns, rows, rowKey, sort, onSort, onEdit }: DataTableProps<T>) {
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            {columns.map((c) => {
              const active = sort?.key === c.key;
              return (
                <th key={c.key} aria-sort={active ? (sort!.dir === "asc" ? "ascending" : "descending") : "none"}>
                  <button type="button" className="th-btn" onClick={() => onSort(c.key)}>
                    {c.label}
                    {active && (sort!.dir === "asc" ? <CaretUp size={12} /> : <CaretDown size={12} />)}
                  </button>
                </th>
              );
            })}
            {onEdit && <th className="col-action" aria-label="편집" />}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td className="empty" colSpan={columns.length + (onEdit ? 1 : 0)}>
                조건에 맞는 항목이 없습니다
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr key={rowKey(row)}>
                {columns.map((c) => (
                  <td key={c.key} className={c.mono ? "mono" : undefined}>
                    <Cell column={c} row={row} />
                  </td>
                ))}
                {onEdit && (
                  <td className="col-action">
                    <button type="button" className="icon-btn" onClick={() => onEdit(row)} aria-label="편집" title="편집">
                      <PencilSimple size={16} />
                    </button>
                  </td>
                )}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
