// 라이트/다크 테마. 기본은 시스템 설정을 따르고, 고르면 기억한다.
// <html> 의 .dark 클래스로 shadcn 토큰의 다크 값을 켠다. 첫 렌더 전 적용은 index.html 의 인라인 스크립트가 맡는다.
import { useEffect } from "react";
import { useStoredState } from "./useStoredState";

export type Theme = "system" | "light" | "dark";

const NEXT: Record<Theme, Theme> = { system: "light", light: "dark", dark: "system" };
const DARK_QUERY = "(prefers-color-scheme: dark)";

/** 고른 테마와 시스템 설정으로 실제 다크 여부를 정한다. */
export function isDark(theme: Theme, systemDark: boolean): boolean {
  return theme === "dark" || (theme === "system" && systemDark);
}

export function useTheme() {
  const [theme, setTheme] = useStoredState<Theme>("sw.theme", "system");
  useEffect(() => {
    const media = window.matchMedia(DARK_QUERY);
    const apply = () => document.documentElement.classList.toggle("dark", isDark(theme, media.matches));
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [theme]);
  return { theme, cycle: () => setTheme(NEXT[theme]) };
}
