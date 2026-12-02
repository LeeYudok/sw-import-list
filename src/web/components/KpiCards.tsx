import type { Ledger } from "../../shared/types";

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

export function KpiCards({ ledger }: { ledger: Ledger }) {
  return (
    <section className="kpis" aria-label="요약">
      {ledgerKpis(ledger).map((kpi) => (
        <div key={kpi.label} className={`kpi${kpi.tone ? ` kpi-${kpi.tone}` : ""}`}>
          <span className="kpi-value">{kpi.value}</span>
          <span className="kpi-label">{kpi.label}</span>
        </div>
      ))}
    </section>
  );
}
