// 지금 보이는 행·열을 CSV 로 만든다. 엑셀이 한글을 읽도록 UTF-8 BOM 을 붙인다.
import type { Column } from "./views";

export function csvCell(value: string): string {
  // 수식 주입 방지: =, +, -, @ 로 시작하면 앞에 ' 를 붙인다.
  const safe = /^[=+\-@]/.test(value) ? `'${value}` : value;
  return /[",\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

export function toCsv<T>(rows: readonly T[], columns: readonly Column<T>[]): string {
  const header = columns.map((c) => csvCell(c.label)).join(",");
  const body = rows.map((row) => columns.map((c) => csvCell(c.value(row))).join(","));
  return "﻿" + [header, ...body].join("\r\n") + "\r\n";
}

export function downloadText(filename: string, text: string, type = "text/csv;charset=utf-8"): void {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
