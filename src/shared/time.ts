// 시각 문자열. 장부는 로컬 시각 + 오프셋(예: 2026-12-02T14:16:35+09:00)으로 적는다.

function pad(n: number): string {
  return String(n).padStart(2, "0");
}

export function nowTimestamp(date = new Date()): string {
  const offset = -date.getTimezoneOffset();
  const sign = offset >= 0 ? "+" : "-";
  const abs = Math.abs(offset);
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    `T${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}` +
    `${sign}${pad(Math.floor(abs / 60))}:${pad(abs % 60)}`
  );
}

export function today(date = new Date()): string {
  return nowTimestamp(date).slice(0, 10);
}
