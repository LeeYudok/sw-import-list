// 폼 상태: 값, 필드 오류, 제출 중 여부. 서버 오류(ApiError.fields)도 필드 오류로 보여 준다.
import { useState } from "react";
import type { FieldErrors } from "../../shared/validate";
import { ApiError } from "../api/client";

export function useForm<T extends object>(initial: T) {
  const [values, setValues] = useState<T>(initial);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [busy, setBusy] = useState(false);

  function set<K extends keyof T>(key: K, value: T[K]) {
    setValues((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      if (!(key in prev)) return prev;
      const next = { ...prev };
      delete next[key as string];
      return next;
    });
  }

  /** action 이 던진 오류를 필드 오류나 전체 오류(_)로 바꾼다. 성공하면 true. */
  async function run(action: () => Promise<unknown>): Promise<boolean> {
    setBusy(true);
    try {
      await action();
      return true;
    } catch (err) {
      if (err instanceof ApiError) setErrors({ ...err.fields, _: err.message });
      else setErrors({ _: (err as Error).message });
      return false;
    } finally {
      setBusy(false);
    }
  }

  return { values, set, errors, setErrors, busy, run };
}
