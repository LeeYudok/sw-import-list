// JSON 응답과 오류 매핑.
import { ServiceError, type ServiceErrorCode } from "../services/errors";

const STATUS_BY_CODE: Record<ServiceErrorCode, number> = {
  invalid: 400,
  not_found: 404,
  conflict: 409,
};

export function json(body: unknown, status = 200): Response {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

export function noContent(): Response {
  return new Response(null, { status: 204 });
}

export function errorResponse(status: number, message: string, fields?: Record<string, string>): Response {
  return json({ error: message, ...(fields ? { fields } : {}) }, status);
}

/** 핸들러에서 던진 오류를 응답으로 바꾼다. 예상하지 못한 오류는 로그만 남기고 500 으로 감춘다. */
export function toErrorResponse(err: unknown): Response {
  if (err instanceof ServiceError) return errorResponse(STATUS_BY_CODE[err.code], err.message, err.fields);
  if (err instanceof SyntaxError) return errorResponse(400, "JSON 본문을 읽을 수 없습니다");
  console.error(err);
  return errorResponse(500, "서버 오류가 났습니다");
}

export async function readJson(req: Request): Promise<unknown> {
  return req.json();
}
