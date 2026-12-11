import { Fragment, useState } from "react";
import { CaretDown, CaretRight, CaretUp, CaretUpDown, MagnifyingGlass, PencilSimple, Question, Scales } from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import type { RowGroup } from "../lib/domain";
import type { SortState } from "../lib/sort";
import { BRAND_ICONS } from "../lib/brand-icons.gen";
import type { Column } from "../lib/views";
import { DOMAIN_ICON } from "./DomainBar";
import { IconButton } from "./IconButton";
import { OsSupportIcons } from "./OsSupportIcons";
import { RowIcon } from "./RowIcon";
import { StatusBadge } from "./StatusBadge";

interface DataTableProps<T> {
  columns: readonly Column<T>[];
  rows: readonly T[];
  groups?: readonly RowGroup<T>[];
  embedded?: boolean;
  rowKey: (row: T) => string;
  sort: SortState | null;
  onSort: (key: string) => void;
  onEdit?: (row: T) => void;
}

function Cell<T>({ column, row }: { column: Column<T>; row: T }) {
  const text = column.value(row);
  const status = column.status?.(row) ?? null;
  const osSupport = column.osSupport?.(row);
  const link = column.link?.(row) ?? null;
  const tag = column.tag?.(row) ?? null;
  const icon = column.icon?.(row) ?? null;
  const licenseNote = column.licenseNote?.(row) ?? null;
  if (status) return <StatusBadge status={status} text={text || undefined} />;
  if (osSupport !== undefined) return <OsSupportIcons raw={osSupport} />;
  // 로고·배지가 붙는 칸(소프트웨어명)은 글자색을 그대로 두고 밑줄로만 링크를 알린다.
  const label = link ? (
    <a
      href={link}
      target="_blank"
      rel="noreferrer noopener"
      className={cn("underline-offset-4 hover:underline", !(tag || icon) && "text-primary")}
    >
      {text}
    </a>
  ) : (
    text
  );
  if (!tag && !icon && !licenseNote) return <>{label}</>;
  return (
    <span className="inline-flex items-center gap-2">
      {icon && <RowIcon spec={icon} />}
      {label}
      {tag &&
        (tag.badge ? (
          <span className="inline-flex items-center gap-1.5" title={tag.title}>
            <span
              className="inline-flex items-center gap-1 rounded-none px-1.5 py-0.5 text-[11px] font-semibold leading-tight tracking-tight"
              style={{ backgroundColor: tag.badge.bg, color: tag.badge.fg }}
            >
              {tag.badge.slug && BRAND_ICONS[tag.badge.slug] && (
                <svg viewBox="0 0 24 24" className="size-3 shrink-0 fill-current" aria-hidden>
                  <path d={BRAND_ICONS[tag.badge.slug]!.path} />
                </svg>
              )}
              {tag.badge.label}
            </span>
            {tag.suffix && <span className="text-xs text-muted-foreground">{tag.suffix}</span>}
          </span>
        ) : (
          <Badge variant="secondary" className="rounded-none font-normal text-muted-foreground" title={tag.title}>
            {tag.text}
          </Badge>
        ))}
      {licenseNote && (
        <span
          className="inline-flex items-center gap-0.5 rounded-sm border border-warning/40 bg-warning/10 px-1 py-0.5 text-[11px] font-medium text-warning"
          title={licenseNote}
          aria-label={`라이선스 확인 필요: ${licenseNote}`}
        >
          <Scales className="size-3 shrink-0" aria-hidden />
          <Question weight="bold" className="size-3 shrink-0" aria-hidden />
        </span>
      )}
    </span>
  );
}

function SortIcon({ dir }: { dir: "asc" | "desc" | null }) {
  if (dir === "asc") return <CaretUp className="size-3" />;
  if (dir === "desc") return <CaretDown className="size-3" />;
  return <CaretUpDown className="size-3 opacity-0 group-hover/sort:opacity-50" />;
}

function NoRows() {
  return (
    <Empty className="py-10">
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <MagnifyingGlass />
        </EmptyMedia>
        <EmptyTitle>조건에 맞는 항목이 없습니다</EmptyTitle>
        <EmptyDescription>검색어나 필터를 바꾸거나 초기화하세요.</EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}

export function DataTable<T>({ columns, rows, groups, embedded = false, rowKey, sort, onSort, onEdit }: DataTableProps<T>) {
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const totalCols = columns.length + 1 + (onEdit ? 1 : 0);

  function toggleGroup(id: string) {
    setCollapsed((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function renderDataRow(row: T, index: number) {
    return (
      <TableRow key={rowKey(row)}>
        <TableCell className="text-right font-mono text-[15.2px] text-muted-foreground tabular-nums">{index + 1}</TableCell>
        {columns.map((c) => (
          <TableCell key={c.key} className={cn(c.mono && "font-mono text-[15.2px] tabular-nums")}>
            <Cell column={c} row={row} />
          </TableCell>
        ))}
        {onEdit && (
          <TableCell className="py-0.5">
            <IconButton label="편집" onClick={() => onEdit(row)}>
              <PencilSimple />
            </IconButton>
          </TableCell>
        )}
      </TableRow>
    );
  }

  return (
    <div className={cn("overflow-x-auto", !embedded && "rounded-lg border")}>
      <Table>
        <TableHeader className="sticky top-0 z-10 bg-muted/60 backdrop-blur">
          <TableRow>
            <TableHead className="w-12 text-right">No.</TableHead>
            {columns.map((c) => {
              const dir = sort?.key === c.key ? sort.dir : null;
              return (
                <TableHead
                  key={c.key}
                  aria-sort={dir === "asc" ? "ascending" : dir === "desc" ? "descending" : "none"}
                >
                  <button
                    type="button"
                    className="group/sort inline-flex items-center gap-1 rounded-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                    onClick={() => onSort(c.key)}
                  >
                    {c.label}
                    <SortIcon dir={dir} />
                  </button>
                </TableHead>
              );
            })}
            {onEdit && (
              <TableHead className="w-10">
                <span className="sr-only">편집</span>
              </TableHead>
            )}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.length === 0 ? (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={totalCols}>
                <NoRows />
              </TableCell>
            </TableRow>
          ) : groups ? (
            groups.map((group) => {
              const isCollapsed = Boolean(collapsed[group.id]);
              const GroupIcon = DOMAIN_ICON[group.id];
              return (
                <Fragment key={group.id}>
                  <TableRow className="bg-muted/40 hover:bg-muted/60">
                    <TableCell colSpan={totalCols} className="py-2">
                      <button
                        type="button"
                        className="flex w-full items-center gap-2 text-left text-sm font-semibold text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                        aria-expanded={!isCollapsed}
                        onClick={() => toggleGroup(group.id)}
                      >
                        {isCollapsed ? (
                          <CaretRight className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
                        ) : (
                          <CaretDown className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
                        )}
                        <GroupIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                        <span>{group.label}</span>
                        <span className="font-mono text-xs font-normal text-muted-foreground tabular-nums">
                          {group.rows.length}건
                        </span>
                      </button>
                    </TableCell>
                  </TableRow>
                  {!isCollapsed && group.rows.map((row, index) => renderDataRow(row, index))}
                </Fragment>
              );
            })
          ) : (
            rows.map((row, index) => renderDataRow(row, index))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
