// 서비스 계층 오류. HTTP 계층이 status 로 바꿔 응답한다.
import type { FieldErrors } from "../shared/validate";

export type ServiceErrorCode = "invalid" | "not_found" | "conflict";

export class ServiceError extends Error {
  constructor(
    readonly code: ServiceErrorCode,
    message: string,
    readonly fields?: FieldErrors,
  ) {
    super(message);
    this.name = "ServiceError";
  }
}

export const invalid = (fields: FieldErrors) => new ServiceError("invalid", "입력값을 확인하세요", fields);
export const notFound = (what: string) => new ServiceError("not_found", `${what}을(를) 찾을 수 없습니다`);
export const conflict = (message: string) => new ServiceError("conflict", message);
