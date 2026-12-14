import type { FormEvent } from "react";
import type { CatalogInput, CatalogRow } from "../../shared/types";
import { today } from "../../shared/time";
import { validateCatalog } from "../../shared/validate";
import { useForm } from "../hooks/useForm";
import { DEFAULT_CATEGORIES } from "../lib/domain";
import type { FacetOptions } from "../lib/filter";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { FormActions } from "./FormActions";
import { FormField } from "./FormField";

export interface CatalogFormProps {
  /** 없으면 새로 추가한다. */
  initial?: CatalogRow;
  options: FacetOptions;
  onSave: (input: CatalogInput, note: string) => Promise<unknown>;
  onDelete?: () => Promise<unknown>;
  onDone: () => void;
}

type Values = Omit<CatalogInput, "parent" | "homepage_url" | "os_support" | "caution"> & {
  parent: string;
  homepage_url: string;
  os_support: string;
  caution: string;
  note: string;
};

function initialValues(row?: CatalogRow): Values {
  if (row) {
    return {
      ...row,
      parent: row.parent ?? "",
      homepage_url: row.homepage_url ?? "",
      os_support: row.os_support ?? "",
      caution: row.caution ?? "",
      note: "",
    };
  }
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
    homepage_url: "",
    latest_ver: "",
    latest_date: d,
    checked_at: d,
    os_support: "",
    caution: "",
    note: "",
  };
}

export function CatalogForm({ initial, options, onSave, onDelete, onDone }: CatalogFormProps) {
  const form = useForm<Values>(initialValues(initial));
  const { values: v, set, errors: e } = form;
  const editing = Boolean(initial);
  const categoryOptions = [...new Set([...options.category, ...DEFAULT_CATEGORIES])].sort((a, b) => a.localeCompare(b, "ko"));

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
    <Input
      id={`cat-${key}`}
      value={v[key]}
      onChange={(ev) => set(key, ev.target.value)}
      placeholder={props.placeholder}
      list={props.list}
      type={props.type ?? "text"}
      aria-invalid={e[key] ? true : undefined}
      className={cn(props.mono && "font-mono")}
    />
  );

  return (
    <form className="flex flex-col gap-4" onSubmit={submit} noValidate>
      <div className="grid gap-x-4 gap-y-3 sm:grid-cols-2">
        <FormField id="cat-sw_id" label="ID (sw_id)" error={e.sw_id} hint={editing ? "ID 는 바꿀 수 없습니다" : "영문 소문자·숫자·. _ -"}>
          <Input
            id="cat-sw_id"
            value={v.sw_id}
            onChange={(ev) => set("sw_id", ev.target.value)}
            readOnly={editing}
            aria-invalid={e.sw_id ? true : undefined}
            className="font-mono read-only:bg-muted"
          />
        </FormField>
        <FormField id="cat-name" label="소프트웨어명" error={e.name}>{input("name")}</FormField>
        <FormField id="cat-category" label="카테고리" error={e.category}>{input("category", { list: "dl-category" })}</FormField>
        <FormField id="cat-kind" label="형태" error={e.kind}>{input("kind", { list: "dl-kind", placeholder: "app, library …" })}</FormField>
        <FormField id="cat-ecosystem" label="언어·생태계" error={e.ecosystem}>{input("ecosystem", { list: "dl-ecosystem" })}</FormField>
        <FormField id="cat-parent" label="상위 (선택)" error={e.parent}>{input("parent", { placeholder: "예: Go, Node.js" })}</FormField>
        <FormField id="cat-latest_ver" label="최신 버전" error={e.latest_ver}>{input("latest_ver", { mono: true })}</FormField>
        <FormField id="cat-latest_date" label="배포일" error={e.latest_date}>{input("latest_date", { type: "date" })}</FormField>
        <FormField id="cat-checked_at" label="확인일" error={e.checked_at}>{input("checked_at", { type: "date" })}</FormField>
        <FormField id="cat-source_url" label="출처 URL" error={e.source_url}>{input("source_url", { placeholder: "https://" })}</FormField>
        <FormField id="cat-homepage_url" label="제공 사이트 (선택)" error={e.homepage_url}>{input("homepage_url", { placeholder: "공식 사이트, 없으면 GitHub" })}</FormField>
        <FormField id="cat-os_support" label="지원 OS (선택)" error={e.os_support}>{input("os_support", { placeholder: "windows,macos,linux (조건부는 ?)" })}</FormField>
        <FormField id="cat-caution" label="주의 메모 (선택)" error={e.caution} hint="입력 시 Software 첫 아이콘을 빨간색으로 표시">{input("caution", { placeholder: "아카이브·호환성 제약 등" })}</FormField>
        <FormField id="cat-purpose" label="용도" error={e.purpose} wide>
          <Textarea
            id="cat-purpose"
            rows={2}
            value={v.purpose}
            onChange={(ev) => set("purpose", ev.target.value)}
            aria-invalid={e.purpose ? true : undefined}
          />
        </FormField>
        <FormField id="cat-note" label="변경 메모 (선택)" hint="변경 이력에 남습니다" wide>{input("note")}</FormField>
      </div>
      <datalist id="dl-category">{categoryOptions.map((o) => <option key={o} value={o} />)}</datalist>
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
