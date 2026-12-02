import type { AnyView, TabId } from "../lib/views";

interface TabsProps {
  views: readonly AnyView[];
  active: TabId;
  counts: Record<string, number>;
  onChange: (id: TabId) => void;
}

export function Tabs({ views, active, counts, onChange }: TabsProps) {
  return (
    <nav className="tabs" role="tablist">
      {views.map((view) => (
        <button
          key={view.id}
          type="button"
          role="tab"
          aria-selected={view.id === active}
          className={`tab${view.id === active ? " tab-active" : ""}`}
          onClick={() => onChange(view.id)}
        >
          {view.label}
          <span className="tab-count">{counts[view.id] ?? 0}</span>
        </button>
      ))}
    </nav>
  );
}
