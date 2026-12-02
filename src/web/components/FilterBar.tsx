import { MagnifyingGlass } from "@phosphor-icons/react";
import { STATUS_LIST, type Status } from "../../shared/types";
import type { FacetOptions, Filters } from "../lib/filter";
import { STATUS_LABEL } from "../lib/labels";
import { PRESET_LABEL, type Preset } from "../lib/views";

interface FilterBarProps {
  filters: Filters;
  options: FacetOptions;
  showFacets: boolean;
  preset: Preset;
  shown: number;
  total: number;
  onChange: (next: Filters) => void;
  onReset: () => void;
  onPreset: (preset: Preset) => void;
}

function FacetSelect(props: { label: string; value: string; options: string[]; onChange: (v: string) => void }) {
  return (
    <select aria-label={props.label} value={props.value} onChange={(e) => props.onChange(e.target.value)}>
      <option value="">{props.label} 전체</option>
      {props.options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  );
}

export function FilterBar(props: FilterBarProps) {
  const { filters, options, onChange } = props;
  const set = <K extends keyof Filters>(key: K, value: Filters[K]) => onChange({ ...filters, [key]: value });

  return (
    <section className="filter-bar">
      <div className="search">
        <MagnifyingGlass size={16} aria-hidden />
        <input
          type="search"
          placeholder="이름, 용도, 생태계, 버전 검색"
          value={filters.q}
          onChange={(e) => set("q", e.target.value)}
        />
      </div>
      {props.showFacets && (
        <>
          <FacetSelect label="분류" value={filters.category} options={options.category} onChange={(v) => set("category", v)} />
          <FacetSelect label="생태계" value={filters.ecosystem} options={options.ecosystem} onChange={(v) => set("ecosystem", v)} />
          <FacetSelect label="종류" value={filters.kind} options={options.kind} onChange={(v) => set("kind", v)} />
          <select aria-label="상태" value={filters.status} onChange={(e) => set("status", e.target.value as Status | "")}>
            <option value="">상태 전체</option>
            {STATUS_LIST.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABEL[s]}
              </option>
            ))}
          </select>
        </>
      )}
      <button type="button" className="btn btn-ghost" onClick={props.onReset}>
        필터 초기화
      </button>
      <div className="presets" role="group" aria-label="열 프리셋">
        {(Object.keys(PRESET_LABEL) as Preset[]).map((p) => (
          <button
            key={p}
            type="button"
            className={`chip${p === props.preset ? " chip-active" : ""}`}
            onClick={() => props.onPreset(p)}
          >
            {PRESET_LABEL[p]}
          </button>
        ))}
      </div>
      <span className="count">
        {props.shown} / {props.total}건
      </span>
    </section>
  );
}
