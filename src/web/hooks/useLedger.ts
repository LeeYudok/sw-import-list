// 장부 데이터 로딩과 쓰기 후 다시 읽기.
import { useCallback, useEffect, useState } from "react";
import type { Ledger } from "../../shared/types";
import { api } from "../api/client";

export interface LedgerState {
  ledger: Ledger | null;
  error: string | null;
  loading: boolean;
  reload: () => Promise<void>;
  /** 쓰기 작업을 하고 성공하면 장부를 다시 읽는다. 실패하면 오류를 그대로 던진다. */
  mutate: <T>(action: () => Promise<T>) => Promise<T>;
}

export function useLedger(): LedgerState {
  const [ledger, setLedger] = useState<Ledger | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      setLedger(await api.ledger());
      setError(null);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  const mutate = useCallback(
    async <T,>(action: () => Promise<T>) => {
      const result = await action();
      await reload();
      return result;
    },
    [reload],
  );

  useEffect(() => {
    void reload();
  }, [reload]);

  return { ledger, error, loading, reload, mutate };
}
