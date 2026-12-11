import type { Ledger, Status } from "../../shared/types";
import { cn } from "@/lib/utils";

export interface Kpi {
  label: string;
  value: string;
  tone?: "warn" | "info";
}

export function ledgerKpis(ledger: Ledger): Kpi[] {
  const count = (s: string) => ledger.installations.filter((i) => i.status === s).length;
  const checked = ledger.catalog.reduce((max, c) => (c.checked_at > max ? c.checked_at : max), "");
  return [
    { label: "소프트웨어", value: String(ledger.catalog.length) },
    { label: "설치 기록", value: String(ledger.installations.length) },
    { label: "최신", value: String(count("latest")) },
    { label: "업데이트 필요", value: String(count("update")), tone: "warn" },
    { label: "반입 준비", value: String(count("staged")), tone: "info" },
    { label: "최근 확인일", value: checked || "-" },
  ];
}

interface KpiCardsProps {
  ledger: Ledger;
  activeStatus?: Status | "";
  interactive?: boolean;
  onSelectStatus?: (next: Status | "") => void;
}

const STATUS_PILLS: readonly { status: Status; label: string; dot: string }[] = [
  { status: "latest", label: "최신", dot: "bg-success" },
  { status: "update", label: "업데이트", dot: "bg-warning" },
  { status: "staged", label: "반입 준비", dot: "bg-chart-1" },
];

/** 통합 워크벤치 헤더 우측의 인라인 상태 요약. 클릭하면 해당 상태로 즉시 거른다. */
export function KpiCards({ ledger, activeStatus = "", interactive = true, onSelectStatus }: KpiCardsProps) {
  const count = (s: Status) => ledger.installations.filter((i) => i.status === s).length;
  const checked = ledger.catalog.reduce((max, c) => (c.checked_at > max ? c.checked_at : max), "");
  const shortDate = checked ? checked.slice(5) : "-";

  return (
    <div className="flex flex-wrap items-center gap-1" aria-label="상태 요약">
      {STATUS_PILLS.map((pill) => {
        const active = interactive && activeStatus === pill.status;
        const value = count(pill.status);
        if (!interactive || !onSelectStatus) {
          return (
            <span
              key={pill.status}
              className="inline-flex h-7 items-center gap-1.5 rounded-sm px-2 text-xs text-muted-foreground"
            >
              <span className={cn("size-1.5 rounded-full", pill.dot)} aria-hidden />
              <span>{pill.label}</span>
              <span className="font-mono font-semibold text-foreground tabular-nums">{value}</span>
            </span>
          );
        }
        return (
          <button
            key={pill.status}
            type="button"
            aria-pressed={active}
            onClick={() => onSelectStatus(active ? "" : pill.status)}
            className={cn(
              "inline-flex h-7 items-center gap-1.5 rounded-sm border px-2 text-xs transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
              active
                ? "border-border bg-accent font-semibold text-foreground"
                : "border-transparent text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <span className={cn("size-1.5 rounded-full", pill.dot)} aria-hidden />
            <span>{pill.label}</span>
            <span className="font-mono font-semibold text-foreground tabular-nums">{value}</span>
          </button>
        );
      })}
      <span
        className="inline-flex h-7 items-center gap-1 px-2 text-xs text-muted-foreground"
        title={checked ? `최근 확인일: ${checked}` : undefined}
      >
        <span>확인</span>
        <span className="font-mono tabular-nums">{shortDate}</span>
      </span>
    </div>
  );
}
