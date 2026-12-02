import type { ReactNode } from "react";

interface FieldProps {
  label: string;
  error?: string;
  hint?: string;
  wide?: boolean;
  children: ReactNode;
}

/** 라벨·입력·오류 한 묶음. 입력 요소는 children 으로 받는다. */
export function Field({ label, error, hint, wide, children }: FieldProps) {
  return (
    <label className={`field${wide ? " field-wide" : ""}${error ? " field-error" : ""}`}>
      <span className="field-label">{label}</span>
      {children}
      {error ? <span className="field-message">{error}</span> : hint ? <span className="field-hint">{hint}</span> : null}
    </label>
  );
}
