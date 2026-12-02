import { ArrowClockwise, DownloadSimple, Monitor, Moon, Plus, Sun } from "@phosphor-icons/react";
import type { Theme } from "../hooks/useTheme";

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
const THEME_LABEL = { system: "시스템 테마", light: "라이트 테마", dark: "다크 테마" } as const;

export function Header(props: HeaderProps) {
  const ThemeIcon = THEME_ICON[props.theme];
  return (
    <header className="app-header">
      <div className="title">
        <h1>소프트웨어 반입·설치 장부</h1>
        <span className="version">v{props.version}</span>
      </div>
      <div className="actions">
        <button type="button" className="btn btn-primary" onClick={props.onAddCatalog}>
          <Plus size={16} /> 소프트웨어 추가
        </button>
        <button type="button" className="btn" onClick={props.onAddInstallation}>
          <Plus size={16} /> 설치 기록 추가
        </button>
        <button type="button" className="btn" onClick={props.onCsv}>
          <DownloadSimple size={16} /> CSV
        </button>
        <button type="button" className="icon-btn" onClick={props.onReload} aria-label="다시 읽기" title="다시 읽기">
          <ArrowClockwise size={18} />
        </button>
        <button
          type="button"
          className="icon-btn"
          onClick={props.onTheme}
          aria-label={THEME_LABEL[props.theme]}
          title={THEME_LABEL[props.theme]}
        >
          <ThemeIcon size={18} />
        </button>
      </div>
    </header>
  );
}
