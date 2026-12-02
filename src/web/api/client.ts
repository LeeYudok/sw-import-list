// 서버 API 호출. 화면 코드는 fetch 를 직접 쓰지 않고 이 모듈만 쓴다.
import type {
  CatalogInput,
  CatalogRow,
  InstallationInput,
  InstallationRow,
  Ledger,
} from "../../shared/types";
import type { FieldErrors } from "../../shared/validate";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
    readonly fields: FieldErrors = {},
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(path, {
    method,
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  if (res.status === 204) return undefined as T;
  const data = (await res.json().catch(() => ({}))) as { error?: string; fields?: FieldErrors };
  if (!res.ok) throw new ApiError(res.status, data.error ?? `요청 실패 (${res.status})`, data.fields);
  return data as T;
}

const path = (base: string, id: string) => `${base}/${encodeURIComponent(id)}`;

export const api = {
  ledger: () => request<Ledger>("GET", "/api/ledger"),

  createCatalog: (input: CatalogInput, note?: string) =>
    request<CatalogRow>("POST", "/api/catalog", { ...input, note }),
  updateCatalog: (input: CatalogInput, note?: string) =>
    request<CatalogRow>("PUT", path("/api/catalog", input.sw_id), { ...input, note }),
  deleteCatalog: (swId: string) => request<void>("DELETE", path("/api/catalog", swId)),

  createInstallation: (input: InstallationInput, note?: string) =>
    request<InstallationRow>("POST", "/api/installations", { ...input, note }),
  updateInstallation: (id: string, input: InstallationInput, note?: string) =>
    request<InstallationRow>("PUT", path("/api/installations", id), { ...input, note }),
  deleteInstallation: (id: string) => request<void>("DELETE", path("/api/installations", id)),
};
