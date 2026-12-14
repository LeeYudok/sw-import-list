// 영역 바: 핵심 5핀(에이전트 CLI·LLM 추론·DB·OS·GitHub 인기) + 3대 계층 검색 Popover 선택기.
import { useState } from "react";
import {
  AppWindow,
  Browsers,
  CaretDown,
  Check,
  Code,
  Cpu,
  Database,
  Desktop,
  GitBranch,
  Graph,
  HardDrives,
  MagnifyingGlass,
  Robot,
  ShieldCheck,
  SquaresFour,
  Star,
  TerminalWindow,
  TextAa,
  Wrench,
  type Icon,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { DOMAIN_GROUPS, DOMAIN_LABEL, DOMAIN_ORDER, PINNED_DOMAINS, type Domain } from "../lib/domain";

export const DOMAIN_ICON: Record<Domain, Icon> = {
  "agent-cli": TerminalWindow,
  frontend: Browsers,
  backend: Code,
  was: HardDrives,
  agent: Robot,
  llm: Cpu,
  db: Database,
  "vector-db": Graph,
  search: MagnifyingGlass,
  os: Desktop,
  vcs: GitBranch,
  editor: AppWindow,
  font: TextAa,
  security: ShieldCheck,
  shell: Wrench,
  "github-popular": Star,
};

interface DomainBarProps {
  value: Domain | "";
  counts: Record<Domain, number>;
  total: number;
  onChange: (next: Domain | "") => void;
}

const CHIP_BASE =
  "inline-flex h-[26px] shrink-0 items-center gap-1.5 rounded-sm border px-2.5 text-xs font-medium whitespace-nowrap transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50";

export function DomainBar({ value, counts, total, onChange }: DomainBarProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const isPinned = value !== "" && PINNED_DOMAINS.includes(value);
  const extraDomain: Domain | null = value !== "" && !isPinned ? value : null;
  const term = query.trim().toLowerCase();

  function select(next: Domain | "") {
    onChange(next);
    setOpen(false);
    setQuery("");
  }

  function renderChip(id: Domain) {
    const IconComp = DOMAIN_ICON[id];
    const selected = value === id;
    return (
      <button
        key={id}
        type="button"
        aria-pressed={selected}
        onClick={() => onChange(id)}
        className={cn(
          CHIP_BASE,
          selected
            ? "border-transparent bg-primary text-primary-foreground"
            : "border-border bg-card text-foreground hover:bg-accent",
        )}
      >
        <IconComp className="size-3.5 shrink-0" aria-hidden />
        <span>{DOMAIN_LABEL[id]}</span>
        <span className="font-mono text-[11px] tabular-nums opacity-75">{counts[id]}</span>
      </button>
    );
  }

  const filteredGroups = DOMAIN_GROUPS.map((g) => ({
    ...g,
    matched: g.domains.filter(
      (id) => !term || `${DOMAIN_LABEL[id]} ${id} ${g.label}`.toLowerCase().includes(term),
    ),
  })).filter((g) => g.matched.length > 0);

  return (
    <nav className="flex flex-wrap items-center gap-1.5 border-b bg-muted/30 px-4 py-2" aria-label="영역별 보기">
      <button
        type="button"
        aria-pressed={value === ""}
        onClick={() => onChange("")}
        className={cn(
          CHIP_BASE,
          value === ""
            ? "border-transparent bg-primary text-primary-foreground"
            : "border-border bg-card text-foreground hover:bg-accent",
        )}
      >
        <SquaresFour className="size-3.5 shrink-0" aria-hidden />
        <span>전체</span>
        <span className="font-mono text-[11px] tabular-nums opacity-75">{total}</span>
      </button>

      {PINNED_DOMAINS.map(renderChip)}
      {extraDomain && renderChip(extraDomain)}

      <span className="mx-0.5 h-4 w-px bg-border" aria-hidden />

      <Popover
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) setQuery("");
        }}
      >
        <PopoverTrigger asChild>
          <button
            type="button"
            aria-expanded={open}
            className={cn(
              CHIP_BASE,
              extraDomain
                ? "border-primary bg-primary/10 text-foreground"
                : "border-border bg-card text-foreground hover:bg-accent",
            )}
          >
            <SquaresFour className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
            <span>전체 영역</span>
            <span className="font-mono text-[11px] text-muted-foreground tabular-nums">{DOMAIN_ORDER.length}</span>
            <CaretDown className="size-3 shrink-0 text-muted-foreground" aria-hidden />
          </button>
        </PopoverTrigger>

        <PopoverContent align="start" className="w-[490px] max-w-[calc(100vw-2rem)] gap-0 overflow-hidden p-0">
          <div className="flex items-center gap-1.5 border-b p-2">
            <div className="relative flex-1">
              <MagnifyingGlass
                className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
                aria-hidden
              />
              <Input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="영역 검색 (예: 벡터, 폰트, cli, github)..."
                aria-label="영역 검색"
                className="h-7 pl-7 text-xs md:text-xs"
              />
            </div>
            <Button
              type="button"
              size="sm"
              variant={value === "" ? "default" : "outline"}
              onClick={() => select("")}
            >
              전체 <span className="font-mono text-[11px] tabular-nums opacity-80">{total}</span>
            </Button>
          </div>

          <div className="flex max-h-[360px] flex-col gap-3 overflow-y-auto p-2.5">
            {filteredGroups.length === 0 ? (
              <p className="py-6 text-center text-xs text-muted-foreground">일치하는 영역이 없습니다.</p>
            ) : (
              filteredGroups.map((group) => {
                const groupSum = group.matched.reduce((sum, id) => sum + counts[id], 0);
                return (
                  <div key={group.id}>
                    <div className="mb-1.5 flex items-center justify-between border-b border-border/60 px-1 pb-1 text-[11px] font-semibold text-muted-foreground">
                      <span className="inline-flex items-center gap-1.5">
                        <span className={cn("size-1.5 rounded-[2px]", group.dotClass)} aria-hidden />
                        {group.label}
                      </span>
                      <span className="font-mono tabular-nums">{groupSum}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-1">
                      {group.matched.map((id) => {
                        const IconComp = DOMAIN_ICON[id];
                        const active = value === id;
                        return (
                          <button
                            key={id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => select(id)}
                            className={cn(
                              "flex items-center gap-2 rounded-sm border px-2 py-1.5 text-left text-xs transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                              active
                                ? "border-primary/40 bg-primary/10 font-semibold text-foreground"
                                : "border-transparent text-foreground hover:bg-muted",
                            )}
                          >
                            <IconComp
                              className={cn("size-3.5 shrink-0", active ? "text-primary" : "text-muted-foreground")}
                              aria-hidden
                            />
                            <span className="truncate">{DOMAIN_LABEL[id]}</span>
                            <span className="ml-auto font-mono text-[11px] text-muted-foreground tabular-nums">
                              {counts[id]}
                            </span>
                            <span className="inline-flex w-3.5 shrink-0 justify-center text-primary">
                              {active && <Check className="size-3.5" aria-hidden />}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="flex items-center justify-between border-t bg-muted/50 px-3 py-1.5 text-[11px] text-muted-foreground">
            <span>3대 계층 · {DOMAIN_ORDER.length}개 영역</span>
            <span>ESC 로 닫기</span>
          </div>
        </PopoverContent>
      </Popover>
    </nav>
  );
}
