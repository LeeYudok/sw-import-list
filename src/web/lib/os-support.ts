// 카탈로그 지원 OS 문자열("windows,macos?,linux")을 화면 표기("Win · Mac△ · Linux")로 바꾼다.

const SHORT_OS: Record<string, string> = {
  windows: "Win",
  macos: "Mac",
  linux: "Linux",
};

export function formatOsSupport(raw: string | null | undefined): string {
  if (!raw) return "";
  return raw
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((token) => {
      const conditional = token.endsWith("?");
      const key = conditional ? token.slice(0, -1) : token;
      const label = SHORT_OS[key] ?? key;
      return conditional ? `${label}△` : label;
    })
    .join(" · ");
}
