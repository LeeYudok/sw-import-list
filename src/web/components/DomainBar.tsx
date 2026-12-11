// 영역(에이전트 CLI·프론트엔드·백엔드·웹서버·WAS·에이전트·LLM 추론·DB·벡터 DB·검색엔진·OS·형상관리·에디터·터미널·폰트·보안·진단·시스템·셸) 빠른 전환 바.
import {
  AppWindow,
  Browsers,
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
  TerminalWindow,
  TextAa,
  Wrench,
  type Icon,
} from "@phosphor-icons/react";
import { cn } from "@/lib/utils";
import { DOMAIN_LABEL, DOMAIN_ORDER, type Domain } from "../lib/domain";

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
  return (
    <nav className="flex items-center gap-1.5 overflow-x-auto border-b bg-muted/30 px-4 py-2" aria-label="영역별 보기">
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
      {DOMAIN_ORDER.map((id) => {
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
      })}
    </nav>
  );
}
