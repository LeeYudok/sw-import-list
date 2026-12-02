import { ArrowClockwise, DownloadSimple, Monitor, Moon, Plus, Sun } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import type { Theme } from "../hooks/useTheme";
import { IconButton } from "./IconButton";

interface HeaderProps {
  version: string;
  theme: Theme;
  onTheme: () => void;
  onReload: () => void;
  onAddCatalog: () => void;
  onAddInstallation: () => void;
  onCsv: () => void;
}

const THEME_ICON = { system: Monitor, light: Sun, dark: Moon } as const;
const THEME_LABEL = { system: "테마: 시스템", light: "테마: 라이트", dark: "테마: 다크" } as const;

export function Header(props: HeaderProps) {
  const ThemeIcon = THEME_ICON[props.theme];
  return (
    <header className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b pb-3">
      <div className="flex items-baseline gap-2">
        <h1 className="text-lg font-semibold tracking-tight">소프트웨어 반입·설치 장부</h1>
        <span className="font-mono text-xs text-muted-foreground">v{props.version}</span>
      </div>
      <div className="ml-auto flex flex-wrap items-center gap-1.5">
        <Button type="button" size="sm" onClick={props.onAddCatalog}>
          <Plus data-icon="inline-start" /> 소프트웨어 추가
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={props.onAddInstallation}>
          <Plus data-icon="inline-start" /> 설치 기록 추가
        </Button>
        <Button type="button" size="sm" variant="outline" onClick={props.onCsv}>
          <DownloadSimple data-icon="inline-start" /> CSV
        </Button>
        <IconButton label="다시 읽기" onClick={props.onReload}>
          <ArrowClockwise />
        </IconButton>
        <IconButton label={THEME_LABEL[props.theme]} onClick={props.onTheme}>
          <ThemeIcon />
        </IconButton>
      </div>
    </header>
  );
}
