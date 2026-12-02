// 명령행 인자 해석. 외부 라이브러리 없이 node:util parseArgs 를 쓴다.
import { parseArgs } from "node:util";

export const COMMANDS = ["serve", "export", "version", "help"] as const;
export type Command = (typeof COMMANDS)[number];

export interface CliArgs {
  command: Command;
  port: number;
  db?: string;
  out?: string;
  open: boolean;
  dev: boolean;
}

export const DEFAULT_PORT = 18790;

export function parseCli(argv: string[]): CliArgs {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      port: { type: "string", short: "p" },
      db: { type: "string" },
      out: { type: "string", short: "o" },
      "no-open": { type: "boolean" },
      dev: { type: "boolean" },
      help: { type: "boolean", short: "h" },
      version: { type: "boolean", short: "v" },
    },
  });

  let command: Command = "serve";
  if (values.help) command = "help";
  else if (values.version) command = "version";
  else if (positionals[0]) {
    if (!COMMANDS.includes(positionals[0] as Command)) {
      throw new Error(`알 수 없는 명령: ${positionals[0]}`);
    }
    command = positionals[0] as Command;
  }

  const port = values.port === undefined ? DEFAULT_PORT : Number(values.port);
  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    throw new Error(`포트가 올바르지 않습니다: ${values.port}`);
  }

  return {
    command,
    port,
    db: values.db,
    out: values.out,
    open: !values["no-open"],
    dev: values.dev ?? false,
  };
}

export const HELP_TEXT = `sw — 소프트웨어 반입·설치 장부

사용법:
  sw [serve] [--port N] [--db 경로] [--no-open]   장부 화면을 띄운다 (기본)
  sw export [--db 경로] [--out 폴더]             DB 를 JSONL 3개로 내보낸다
  sw version                                    버전을 보여 준다
  sw help                                       이 도움말

기본 DB 는 실행파일 옆 sw.db 다. 처음 실행하면 내장 초기 데이터로 만든다.
서버는 127.0.0.1 에만 열린다. 기본 포트 ${DEFAULT_PORT} 가 쓰이고 있으면 빈 포트를 쓴다.`;
