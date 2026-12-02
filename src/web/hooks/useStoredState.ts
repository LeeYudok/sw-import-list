// localStorage 에 남는 상태. 저장소를 못 쓰는 환경에서도 화면은 그대로 동작한다.
import { useEffect, useState } from "react";

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

export function useStoredState<T>(key: string, fallback: T) {
  const [value, setValue] = useState<T>(() => read(key, fallback));
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // 저장 실패는 무시한다(사생활 보호 모드 등).
    }
  }, [key, value]);
  return [value, setValue] as const;
}
