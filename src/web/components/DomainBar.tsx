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
import { Button } from "@/components/ui/button";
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

export function DomainBar({ value, counts, total, onChange }: DomainBarProps) {
  return (
    <nav className="flex flex-wrap items-center gap-2" aria-label="영역별 보기">
      <Button
        type="button"
        size="sm"
        variant={value === "" ? "default" : "outline"}
        aria-pressed={value === ""}
        onClick={() => onChange("")}
      >
        <SquaresFour className="size-3.5 shrink-0" aria-hidden />
        전체
        <span className="font-mono text-xs tabular-nums opacity-75">{total}</span>
      </Button>
      {DOMAIN_ORDER.map((id) => {
        const IconComp = DOMAIN_ICON[id];
        const selected = value === id;
        return (
          <Button
            key={id}
            type="button"
            size="sm"
            variant={selected ? "default" : "outline"}
            aria-pressed={selected}
            onClick={() => onChange(id)}
          >
            <IconComp className="size-3.5 shrink-0" aria-hidden />
            {DOMAIN_LABEL[id]}
            <span className="font-mono text-xs tabular-nums opacity-75">{counts[id]}</span>
          </Button>
        );
      })}
    </nav>
  );
}
