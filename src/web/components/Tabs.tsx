import { Tabs as TabsRoot, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { VIEWS, type AnyView, type TabId } from "../lib/views";

interface TabsProps {
  views: readonly AnyView[];
  active: TabId;
  counts: Record<string, number>;
  onChange: (id: TabId) => void;
}

function isTabId(value: string): value is TabId {
  return VIEWS.some((v) => v.id === value);
}

/** 화면 전환 탭. 내용은 탭 아래 표 하나가 공유하므로 TabsContent 는 쓰지 않는다. */
export function Tabs({ views, active, counts, onChange }: TabsProps) {
  return (
    <TabsRoot value={active} onValueChange={(v) => isTabId(v) && onChange(v)}>
      <div className="overflow-x-auto">
        <TabsList variant="line">
          {views.map((view) => (
            <TabsTrigger key={view.id} value={view.id} className="px-4 py-2.5 text-[15.2px]">
              {view.label}
              <span className="font-mono text-sm text-muted-foreground tabular-nums">{counts[view.id] ?? 0}</span>
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
    </TabsRoot>
  );
}
