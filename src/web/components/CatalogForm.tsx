import type { FormEvent } from "react";
import type { CatalogInput, CatalogRow } from "../../shared/types";
import { today } from "../../shared/time";
import { validateCatalog } from "../../shared/validate";
import { useForm } from "../hooks/useForm";
import type { FacetOptions } from "../lib/filter";
import { Field } from "./Field";
import { FormActions } from "./FormActions";

export interface CatalogFormProps {
  /** 없으면 새로 추가한다. */
  initial?: CatalogRow;
  options: FacetOptions;
  onSave: (input: CatalogInput, note: string) => Promise<unknown>;
  onDelete?: () => Promise<unknown>;
  onDone: () => void;
}

type Values = Omit<CatalogInput, "parent"> & { parent: string; note: string };

function initialValues(row?: CatalogRow): Values {
  if (row) return { ...row, parent: row.parent ?? "", note: "" };
  const d = today();
  return {
    sw_id: "",
    name: "",
    category: "",
    kind: "",
    ecosystem: "",
    parent: "",
    purpose: "",
    source_url: "",
    latest_ver: "",
    latest_date: d,
    checked_at: d,
    note: "",
  };
}

export function CatalogForm({ initial, options, onSave, onDelete, onDone }: CatalogFormProps) {
  const form = useForm<Values>(initialValues(initial));
  const { values: v, set, errors: e } = form;
  const editing = Boolean(initial);

  async function submit(ev: FormEvent) {
    ev.preventDefault();
    const { note, ...rest } = v;
    const checked = validateCatalog(rest);
    if (!checked.ok) return form.setErrors(checked.errors);
    if (await form.run(() => onSave(checked.value, note))) onDone();
  }

  async function remove() {
    if (onDelete && (await form.run(onDelete))) onDone();
  }

  const input = (key: keyof Values, props: { placeholder?: string; list?: string; type?: string; mono?: boolean } = {}) => (
    <input
      value={v[key]}
      onChange={(ev) => set(key, ev.target.value)}
      placeholder={props.placeholder}
      list={props.list}
      type={props.type ?? "text"}
      className={props.mono ? "mono" : undefined}
    />
  );

  return (
    <form className="form" onSubmit={submit} noValidate>
      <div className="form-grid">
        <Field label="ID (sw_id)" error={e.sw_id} hint={editing ? "ID 는 바꿀 수 없습니다" : "영문 소문자·숫자·. _ -"}>
          <input value={v.sw_id} onChange={(ev) => set("sw_id", ev.target.value)} readOnly={editing} className="mono" />
        </Field>
        <Field label="이름" error={e.name}>{input("name")}</Field>
        <Field label="분류" error={e.category}>{input("category", { list: "dl-category" })}</Field>
        <Field label="종류" error={e.kind}>{input("kind", { list: "dl-kind", placeholder: "app, library …" })}</Field>
        <Field label="생태계" error={e.ecosystem}>{input("ecosystem", { list: "dl-ecosystem" })}</Field>
        <Field label="상위 (선택)" error={e.parent}>{input("parent", { placeholder: "예: Go, Node.js" })}</Field>
        <Field label="최신 버전" error={e.latest_ver}>{input("latest_ver", { mono: true })}</Field>
        <Field label="배포일" error={e.latest_date}>{input("latest_date", { type: "date" })}</Field>
        <Field label="확인일" error={e.checked_at}>{input("checked_at", { type: "date" })}</Field>
        <Field label="출처 URL" error={e.source_url} wide>{input("source_url", { placeholder: "https://" })}</Field>
        <Field label="용도" error={e.purpose} wide>
          <textarea rows={2} value={v.purpose} onChange={(ev) => set("purpose", ev.target.value)} />
        </Field>
        <Field label="변경 메모 (선택)" hint="변경 이력에 남습니다" wide>{input("note")}</Field>
      </div>
      <datalist id="dl-category">{options.category.map((o) => <option key={o} value={o} />)}</datalist>
      <datalist id="dl-kind">{options.kind.map((o) => <option key={o} value={o} />)}</datalist>
      <datalist id="dl-ecosystem">{options.ecosystem.map((o) => <option key={o} value={o} />)}</datalist>
      <FormActions
        busy={form.busy}
        submitLabel={editing ? "저장" : "추가"}
        onCancel={onDone}
        onDelete={onDelete ? remove : undefined}
        formError={e._}
      />
    </form>
  );
}
