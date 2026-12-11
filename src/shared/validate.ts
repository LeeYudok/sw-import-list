// 입력 검증. 서버는 요청 본문에, 화면은 폼 제출 전에 같은 함수를 쓴다.
import {
  OS_LIST,
  STATUS_LIST,
  ZONE_LIST,
  type CatalogInput,
  type InstallationInput,
} from "./types";

export type FieldErrors = Record<string, string>;

export type Validated<T> = { ok: true; value: T } | { ok: false; errors: FieldErrors };

const ID_PATTERN = /^[a-z0-9][a-z0-9._-]*$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const OS_SUPPORT_TOKEN = /^(windows|macos|linux)\??$/;

type Raw = Record<string, unknown>;

function text(raw: Raw, key: string, errors: FieldErrors, required = true): string {
  const value = raw[key];
  if (value === undefined || value === null || value === "") {
    if (required) errors[key] = "필수 항목입니다";
    return "";
  }
  if (typeof value !== "string") {
    errors[key] = "문자열이어야 합니다";
    return "";
  }
  return value.trim();
}

function oneOf<T extends string>(raw: Raw, key: string, list: readonly T[], errors: FieldErrors): T {
  const value = text(raw, key, errors);
  if (value && !list.includes(value as T)) errors[key] = `${list.join(", ")} 중 하나여야 합니다`;
  return value as T;
}

function date(raw: Raw, key: string, errors: FieldErrors): string {
  const value = text(raw, key, errors);
  if (value && !DATE_PATTERN.test(value)) errors[key] = "YYYY-MM-DD 형식이어야 합니다";
  return value;
}

function isObject(raw: unknown): raw is Raw {
  return typeof raw === "object" && raw !== null && !Array.isArray(raw);
}

export function validateCatalog(raw: unknown): Validated<CatalogInput> {
  if (!isObject(raw)) return { ok: false, errors: { _: "객체여야 합니다" } };
  const errors: FieldErrors = {};
  const swId = text(raw, "sw_id", errors);
  if (swId && !ID_PATTERN.test(swId)) errors.sw_id = "영문 소문자·숫자·. _ - 만 씁니다";
  const sourceUrl = text(raw, "source_url", errors);
  if (sourceUrl && !/^https?:\/\//.test(sourceUrl)) errors.source_url = "http(s) 주소여야 합니다";
  const parent = text(raw, "parent", errors, false);
  const homepage = text(raw, "homepage_url", errors, false);
  if (homepage && !/^https?:\/\//.test(homepage)) errors.homepage_url = "http(s) 주소여야 합니다";
  const osSupportRaw = text(raw, "os_support", errors, false);
  let osSupport: string | null = null;
  if (osSupportRaw) {
    const tokens = osSupportRaw.split(",").map((s) => s.trim()).filter(Boolean);
    if (tokens.length === 0 || tokens.some((t) => !OS_SUPPORT_TOKEN.test(t))) {
      errors.os_support = "windows, macos, linux (조건부는 ? 붙임) 형식이어야 합니다";
    } else {
      osSupport = tokens.join(",");
    }
  }
  const caution = text(raw, "caution", errors, false);
  const value: CatalogInput = {
    sw_id: swId,
    name: text(raw, "name", errors),
    category: text(raw, "category", errors),
    kind: text(raw, "kind", errors),
    ecosystem: text(raw, "ecosystem", errors),
    parent: parent === "" ? null : parent,
    purpose: text(raw, "purpose", errors),
    source_url: sourceUrl,
    homepage_url: homepage === "" ? null : homepage,
    latest_ver: text(raw, "latest_ver", errors),
    latest_date: date(raw, "latest_date", errors),
    checked_at: date(raw, "checked_at", errors),
    os_support: osSupport,
    caution: caution === "" ? null : caution,
  };
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, value };
}

export function validateInstallation(raw: unknown): Validated<InstallationInput> {
  if (!isObject(raw)) return { ok: false, errors: { _: "객체여야 합니다" } };
  const errors: FieldErrors = {};
  const active = raw.active ?? true;
  if (typeof active !== "boolean") errors.active = "true 또는 false 여야 합니다";
  const value: InstallationInput = {
    sw_id: text(raw, "sw_id", errors),
    os: oneOf(raw, "os", OS_LIST, errors),
    arch: text(raw, "arch", errors),
    zone: oneOf(raw, "zone", ZONE_LIST, errors),
    installed_ver: text(raw, "installed_ver", errors),
    installed_date: date(raw, "installed_date", errors),
    status: oneOf(raw, "status", STATUS_LIST, errors),
    staged_ver: text(raw, "staged_ver", errors, false) || null,
    evidence: text(raw, "evidence", errors),
    active: active === true,
  };
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, value };
}

export function readNote(raw: unknown): string {
  if (!isObject(raw) || typeof raw.note !== "string") return "";
  return raw.note.trim();
}
