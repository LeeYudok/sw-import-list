import type { Ledger } from "../../shared/types";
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

const TONE: Record<NonNullable<Kpi["tone"]>, string> = {
  warn: "text-warning",
  info: "text-primary",
};

/** 요약 수치 한 줄. 카드 격자 대신 구분선으로 나눈 한 행이라 표 위 공간을 적게 쓴다. */
export function KpiCards({ ledger }: { ledger: Ledger }) {
  return (
    <dl className="grid grid-cols-3 divide-x divide-y rounded-lg border sm:grid-cols-6 sm:divide-y-0" aria-label="요약">
      {ledgerKpis(ledger).map((kpi) => (
        <div key={kpi.label} className="flex flex-col gap-0.5 px-3 py-2">
          <dt className="text-xs text-muted-foreground">{kpi.label}</dt>
          <dd className={cn("font-mono text-base font-semibold whitespace-nowrap tabular-nums sm:text-lg", kpi.tone && TONE[kpi.tone])}>{kpi.value}</dd>
        </div>
      ))}
    </dl>
  );
}
