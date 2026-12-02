import type { ReactNode } from "react";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { cn } from "@/lib/utils";

interface FormFieldProps {
  /** 입력 요소의 id. 라벨이 이 id 를 가리킨다. */
  id: string;
  label: string;
  error?: string;
  hint?: string;
  wide?: boolean;
  children: ReactNode;
}

/** 라벨·입력·도움말·오류 한 묶음. 오류가 있으면 도움말 대신 오류를 보인다. */
export function FormField({ id, label, error, hint, wide, children }: FormFieldProps) {
  return (
    <Field data-invalid={error ? true : undefined} className={cn("gap-1.5", wide && "sm:col-span-2")}>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      {children}
      {error ? <FieldError>{error}</FieldError> : hint ? <FieldDescription className="text-xs">{hint}</FieldDescription> : null}
    </Field>
  );
}
