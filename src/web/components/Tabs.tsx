import { cn } from "@/lib/utils";
import type { AnyView, TabId } from "../lib/views";

interface TabsProps {
  views: readonly AnyView[];
  active: TabId;
  counts: Record<string, number>;
  onChange: (id: TabId) => void;
}

const SHORT_LABEL: Record<TabId, string> = {
  matrix: "전체 비교",
  windows: "Windows",
  macos: "macOS",
  linux: "Linux",
  updates: "업데이트",
  history: "이력",
};

/** 통합 워크벤치 헤더 좌측의 컴팩트 뷰 탭. */
export function Tabs({ views, active, counts, onChange }: TabsProps) {
  return (
    <div role="tablist" aria-label="보기 전환" className="flex items-center gap-1 overflow-x-auto">
      {views.map((view) => {
        const selected = active === view.id;
        return (
          <button
            key={view.id}
            type="button"
            role="tab"
            aria-selected={selected}
            title={view.label}
            onClick={() => onChange(view.id)}
            className={cn(
              "inline-flex h-7 shrink-0 items-center gap-1.5 rounded-sm px-2.5 text-xs whitespace-nowrap transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
              selected
                ? "bg-accent font-semibold text-foreground"
                : "font-medium text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <span>{SHORT_LABEL[view.id]}</span>
            <span className="font-mono text-[11px] tabular-nums opacity-75">{counts[view.id] ?? 0}</span>
          </button>
        );
      })}
    </div>
  );
}
