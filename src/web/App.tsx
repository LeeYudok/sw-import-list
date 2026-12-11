// 화면 조립. 상태는 여기서 들고, 계산은 lib/, 표시는 components/ 에 둔다.
import { useMemo, useState } from "react";
import type { CatalogRow, InstallationRow, Ledger } from "../shared/types";
import { today } from "../shared/time";
import { DataTable } from "./components/DataTable";
import { DomainBar } from "./components/DomainBar";
import { Editor, type EditTarget } from "./components/Editor";
import { FilterBar } from "./components/FilterBar";
import { StateMessage } from "./components/ErrorBoundary";
import { Header } from "./components/Header";
import { KpiCards } from "./components/KpiCards";
import { Tabs } from "./components/Tabs";
import { Spinner } from "@/components/ui/spinner";
import { useLedger } from "./hooks/useLedger";
import { useStoredState } from "./hooks/useStoredState";
import { useTheme } from "./hooks/useTheme";
import { downloadText, toCsv } from "./lib/csv";
import { domainCounts, groupRowsByDomain } from "./lib/domain";
import { applyFilters, EMPTY_FILTERS, facetOptions, type Filters } from "./lib/filter";
import { nextSort, sortRows, type SortState } from "./lib/sort";
import { findView, matrixRows, visibleColumns, VIEWS, type AnyView, type MatrixRow, type Preset, type TabId } from "./lib/views";

function editTargetFor(view: AnyView, row: unknown): EditTarget | null {
  if (view.rowKind === "catalog") {
    const { byOs: _byOs, ...catalog } = row as MatrixRow;
    return { type: "catalog", row: catalog as CatalogRow };
  }
  if (view.rowKind === "installation") {
    const { catalog: _catalog, ...inst } = row as InstallationRow & { catalog: CatalogRow };
    return { type: "installation", row: inst };
  }
  return null;
}

function tabCounts(ledger: Ledger): Record<string, number> {
  return Object.fromEntries(VIEWS.map((v) => [v.id, v.rows(ledger).length]));
}

function LedgerScreen({ state }: { state: ReturnType<typeof useLedger> & { ledger: Ledger } }) {
  const { ledger, mutate, reload } = state;
  const { theme, cycle } = useTheme();
  const [tab, setTab] = useStoredState<TabId>("sw.tab", "matrix");
  const [preset, setPreset] = useStoredState<Preset>("sw.preset.v2", "simple"); // 기본은 간단. v1 키는 첫 방문 때 "view" 가 저장돼 있어 키를 바꿨다
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [sort, setSort] = useState<SortState | null>(null);
  const [editing, setEditing] = useState<EditTarget | null>(null);

  const view = findView(tab);
  const allRows = useMemo(() => view.rows(ledger), [view, ledger]);
  const options = useMemo(() => facetOptions(allRows, view), [allRows, view]);
  const catalogOptions = useMemo(() => facetOptions(matrixRows(ledger), findView("matrix")), [ledger]);
  const columns = visibleColumns(view, preset);
  const baseRows = useMemo(
    () => (view.rowKind === "event" ? allRows : applyFilters(allRows, view, { ...filters, domain: "" })),
    [allRows, view, filters],
  );
  const dCounts = useMemo(
    () => domainCounts(baseRows, (r) => view.facets(r).domain),
    [baseRows, view],
  );
  const rows = useMemo(
    () => sortRows(applyFilters(allRows, view, filters), view.columns, sort),
    [allRows, view, filters, sort],
  );
  const groups = useMemo(
    () => (view.rowKind !== "event" && filters.domain === "" ? groupRowsByDomain(rows, (r) => view.facets(r).domain) : undefined),
    [view, filters.domain, rows],
  );
  const counts = useMemo(() => tabCounts(ledger), [ledger]);

  function changeTab(id: TabId) {
    setTab(id);
    setSort(null);
  }

  function exportCsv() {
    const ordered = groups ? groups.flatMap((g) => g.rows) : rows;
    downloadText(`sw-${view.id}-${today()}.csv`, toCsv(ordered, columns));
  }

  return (
    <div className="mx-auto flex max-w-[1600px] flex-col gap-3 px-4 pt-3 pb-8 sm:px-6">
      <Header
        version={ledger.version}
        theme={theme}
        onTheme={cycle}
        onReload={() => void reload()}
        onAddCatalog={() => setEditing({ type: "catalog" })}
        onAddInstallation={() => setEditing({ type: "installation" })}
        onCsv={exportCsv}
      />
      <section className="overflow-hidden rounded-lg border bg-card">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2">
          <Tabs views={VIEWS} active={view.id} counts={counts} onChange={changeTab} />
          <KpiCards
            ledger={ledger}
            activeStatus={filters.status}
            interactive={view.rowKind !== "event"}
            onSelectStatus={(status) => setFilters({ ...filters, status })}
          />
        </div>
        {view.rowKind !== "event" && (
          <DomainBar
            value={filters.domain}
            counts={dCounts}
            total={baseRows.length}
            onChange={(domain) => setFilters({ ...filters, domain })}
          />
        )}
        <FilterBar
          filters={filters}
          options={options}
          showFacets={view.rowKind !== "event"}
          preset={preset}
          shown={rows.length}
          total={allRows.length}
          onChange={setFilters}
          onReset={() => setFilters(EMPTY_FILTERS)}
          onPreset={setPreset}
        />
        <DataTable
          key={view.id}
          columns={columns}
          rows={rows}
          groups={groups}
          embedded
          rowKey={view.rowKey}
          sort={sort}
          onSort={(key) => setSort(nextSort(sort, key))}
          onEdit={view.rowKind === "event" ? undefined : (row) => setEditing(editTargetFor(view, row))}
        />
      </section>
      {editing && (
        <Editor
          target={editing}
          ledger={ledger}
          options={catalogOptions}
          mutate={mutate}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}

export function App() {
  const state = useLedger();
  if (state.ledger) return <LedgerScreen state={{ ...state, ledger: state.ledger }} />;
  if (state.error) {
    return (
      <StateMessage
        title="장부를 읽지 못했습니다"
        detail={state.error}
        actionLabel="다시 시도"
        onAction={() => void state.reload()}
      />
    );
  }
  return <StateMessage title="불러오는 중" icon={<Spinner />} />;
}
