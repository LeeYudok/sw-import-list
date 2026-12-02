// 라이트/다크 테마. 기본은 시스템 설정을 따르고, 고르면 기억한다.
import { useEffect } from "react";
import { useStoredState } from "./useStoredState";

export type Theme = "system" | "light" | "dark";

const NEXT: Record<Theme, Theme> = { system: "light", light: "dark", dark: "system" };

export function useTheme() {
  const [theme, setTheme] = useStoredState<Theme>("sw.theme", "system");
  useEffect(() => {
    const root = document.documentElement;
    if (theme === "system") root.removeAttribute("data-theme");
    else root.setAttribute("data-theme", theme);
  }, [theme]);
  return { theme, cycle: () => setTheme(NEXT[theme]) };
}
