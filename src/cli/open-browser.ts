// 기본 브라우저로 주소를 연다. 실패해도 서버는 계속 돈다.

export function browserCommand(url: string, platform: NodeJS.Platform = process.platform): string[] {
  if (platform === "darwin") return ["open", url];
  if (platform === "win32") return ["cmd", "/c", "start", "", url];
  return ["xdg-open", url];
}

export function openBrowser(url: string): void {
  try {
    Bun.spawn(browserCommand(url), { stdout: "ignore", stderr: "ignore" });
  } catch {
    console.warn(`브라우저를 열지 못했습니다. 직접 여세요: ${url}`);
  }
}
