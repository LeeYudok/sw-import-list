import { MagnifyingGlass } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { STATUS_LIST, type Status } from "../../shared/types";
import type { FacetOptions, Filters } from "../lib/filter";
import { ECOSYSTEM_LABEL, KIND_LABEL, labelOf, STATUS_LABEL } from "../lib/labels";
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

const PRESETS = Object.keys(PRESET_LABEL) as Preset[];

function isPreset(value: string): value is Preset {
  return (PRESETS as string[]).includes(value);
}

function isStatus(value: string): value is Status {
  return (STATUS_LIST as readonly string[]).includes(value);
}

function FacetSelect(props: {
  label: string;
  value: string;
  options: readonly string[];
  names?: Record<string, string>;
  onChange: (v: string) => void;
}) {
  return (
    <NativeSelect size="default" aria-label={props.label} value={props.value} onChange={(e) => props.onChange(e.target.value)}>
      <NativeSelectOption value="">{props.label} 전체</NativeSelectOption>
      {props.options.map((o) => (
        <NativeSelectOption key={o} value={o}>
          {props.names ? labelOf(props.names, o) : o}
        </NativeSelectOption>
      ))}
    </NativeSelect>
  );
}

export function FilterBar(props: FilterBarProps) {
  const { filters, options, onChange } = props;
  const set = <K extends keyof Filters>(key: K, value: Filters[K]) => onChange({ ...filters, [key]: value });

  return (
    <section className="flex flex-wrap items-center gap-3" aria-label="필터">
      <div className="relative w-full sm:w-64">
        <MagnifyingGlass
          className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        <Input
          type="search"
          className="h-auto py-3 pr-4 pl-10 text-[15.2px] md:text-[15.2px]"
          aria-label="검색"
          placeholder="소프트웨어명, 용도, 카테고리, 버전"
          value={filters.q}
          onChange={(e) => set("q", e.target.value)}
        />
      </div>
      {props.showFacets && (
        <>
          <FacetSelect label="카테고리" value={filters.category} options={options.category} onChange={(v) => set("category", v)} />
          <FacetSelect label="언어·생태계" value={filters.ecosystem} options={options.ecosystem} names={ECOSYSTEM_LABEL} onChange={(v) => set("ecosystem", v)} />
          <FacetSelect label="형태" value={filters.kind} options={options.kind} names={KIND_LABEL} onChange={(v) => set("kind", v)} />
          <NativeSelect
            size="default"
            aria-label="상태"
            value={filters.status}
            onChange={(e) => set("status", isStatus(e.target.value) ? e.target.value : "")}
          >
            <NativeSelectOption value="">상태 전체</NativeSelectOption>
            {STATUS_LIST.map((s) => (
              <NativeSelectOption key={s} value={s}>
                {STATUS_LABEL[s]}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </>
      )}
      <Button type="button" variant="ghost" size="default" onClick={props.onReset}>
        초기화
      </Button>
      <div className="ml-auto flex items-center gap-3">
        <span className="font-mono text-sm text-muted-foreground tabular-nums">
          {props.shown} / {props.total}건
        </span>
        <ToggleGroup
          type="single"
          variant="outline"
          size="default"
          spacing={0}
          aria-label="열 프리셋"
          value={props.preset}
          onValueChange={(v) => isPreset(v) && props.onPreset(v)}
        >
          {PRESETS.map((p) => (
            <ToggleGroupItem key={p} value={p}>
              {PRESET_LABEL[p]}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
    </section>
  );
}
