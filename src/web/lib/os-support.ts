// 카탈로그 지원 OS 문자열("windows,macos?,linux")을 파싱·포맷한다.

export type OsKey = "windows" | "macos" | "linux";
export type OsSupportState = "yes" | "conditional" | "no";
export type OsSupportMap = Record<OsKey, OsSupportState>;

export const OS_SUPPORT_ORDER: readonly OsKey[] = ["windows", "macos", "linux"];

export const OS_SUPPORT_FULL_LABEL: Record<OsKey, string> = {
  windows: "Windows",
  macos: "macOS (Apple Silicon)",
  linux: "Rocky Linux 9.8+ (x86_64)",
};

const SHORT_OS: Record<OsKey, string> = {
  windows: "Win",
  macos: "Mac",
  linux: "Rocky 9.8+",
};

function isOsKey(key: string): key is OsKey {
  return key === "windows" || key === "macos" || key === "linux";
}

export function parseOsSupport(raw: string | null | undefined): OsSupportMap {
  const map: OsSupportMap = { windows: "no", macos: "no", linux: "no" };
  if (!raw) return map;
  for (const part of raw.split(",")) {
    const token = part.trim();
    if (!token) continue;
    const conditional = token.endsWith("?");
    const key = conditional ? token.slice(0, -1) : token;
    if (isOsKey(key)) map[key] = conditional ? "conditional" : "yes";
  }
  return map;
}

export function formatOsSupport(raw: string | null | undefined): string {
  if (!raw) return "";
  return raw
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((token) => {
      const conditional = token.endsWith("?");
      const key = conditional ? token.slice(0, -1) : token;
      const label = isOsKey(key) ? SHORT_OS[key] : key;
      return conditional ? `${label}△` : label;
    })
    .join(" · ");
}
