import type { FormEvent } from "react";
import {
  OS_LIST,
  STATUS_LIST,
  ZONE_LIST,
  type CatalogRow,
  type InstallationInput,
  type InstallationRow,
} from "../../shared/types";
import { today } from "../../shared/time";
import { validateInstallation } from "../../shared/validate";
import { useForm } from "../hooks/useForm";
import { OS_LABEL, STATUS_LABEL, ZONE_LABEL } from "../lib/labels";
import { Field } from "./Field";
import { FormActions } from "./FormActions";

export interface InstallationFormProps {
  /** 없으면 새로 추가한다. */
  initial?: InstallationRow;
  catalog: readonly CatalogRow[];
  onSave: (input: InstallationInput, note: string) => Promise<unknown>;
  onDelete?: () => Promise<unknown>;
  onDone: () => void;
}

type Values = Omit<InstallationInput, "staged_ver"> & { staged_ver: string; note: string };

function initialValues(row?: InstallationRow): Values {
  if (row) {
    const { id: _id, updated_at: _updated, ...rest } = row;
    return { ...rest, staged_ver: rest.staged_ver ?? "", note: "" };
  }
  return {
    sw_id: "",
    os: "windows",
    arch: "x64",
    zone: "airgap",
    installed_ver: "",
    installed_date: today(),
    status: "latest",
    staged_ver: "",
    evidence: "",
    active: true,
    note: "",
  };
}

export function InstallationForm({ initial, catalog, onSave, onDelete, onDone }: InstallationFormProps) {
  const form = useForm<Values>(initialValues(initial));
  const { values: v, set, errors: e } = form;
  const editing = Boolean(initial);
  const entry = catalog.find((c) => c.sw_id === v.sw_id);

  async function submit(ev: FormEvent) {
    ev.preventDefault();
    const { note, ...rest } = v;
    const checked = validateInstallation(rest);
    if (!checked.ok) return form.setErrors(checked.errors);
    if (await form.run(() => onSave(checked.value, note))) onDone();
  }

  async function remove() {
    if (onDelete && (await form.run(onDelete))) onDone();
  }

  function matchLatest() {
    if (!entry) return;
    set("installed_ver", entry.latest_ver);
    set("staged_ver", "");
    set("status", "latest");
  }

  return (
    <form className="form" onSubmit={submit} noValidate>
      <div className="form-grid">
        <Field label="소프트웨어" error={e.sw_id} wide>
          <select value={v.sw_id} onChange={(ev) => set("sw_id", ev.target.value)} disabled={editing}>
            <option value="">선택하세요</option>
            {catalog.map((c) => (
              <option key={c.sw_id} value={c.sw_id}>
                {c.name} ({c.sw_id})
              </option>
            ))}
          </select>
        </Field>
        <Field label="OS" error={e.os}>
          <select value={v.os} onChange={(ev) => set("os", ev.target.value as Values["os"])} disabled={editing}>
            {OS_LIST.map((o) => <option key={o} value={o}>{OS_LABEL[o]}</option>)}
          </select>
        </Field>
        <Field label="구역" error={e.zone}>
          <select value={v.zone} onChange={(ev) => set("zone", ev.target.value as Values["zone"])} disabled={editing}>
            {ZONE_LIST.map((z) => <option key={z} value={z}>{ZONE_LABEL[z]}</option>)}
          </select>
        </Field>
        <Field label="아키텍처" error={e.arch}>
          <input value={v.arch} onChange={(ev) => set("arch", ev.target.value)} list="dl-arch" className="mono" />
        </Field>
        <Field
          label="설치 버전"
          error={e.installed_ver}
          hint={entry ? `카탈로그 최신: ${entry.latest_ver}` : undefined}
        >
          <div className="input-row">
            <input value={v.installed_ver} onChange={(ev) => set("installed_ver", ev.target.value)} className="mono" />
            <button type="button" className="btn btn-ghost" onClick={matchLatest} disabled={!entry}>
              최신으로
            </button>
          </div>
        </Field>
        <Field label="설치일" error={e.installed_date}>
          <input type="date" value={v.installed_date} onChange={(ev) => set("installed_date", ev.target.value)} />
        </Field>
        <Field label="상태" error={e.status}>
          <select value={v.status} onChange={(ev) => set("status", ev.target.value as Values["status"])}>
            {STATUS_LIST.map((s) => <option key={s} value={s}>{STATUS_LABEL[s]}</option>)}
          </select>
        </Field>
        <Field label="반입 버전" error={e.staged_ver} hint="반입 준비 상태일 때 목표 버전">
          <input value={v.staged_ver} onChange={(ev) => set("staged_ver", ev.target.value)} className="mono" />
        </Field>
        <Field label="사용 중" error={e.active}>
          <input type="checkbox" checked={v.active} onChange={(ev) => set("active", ev.target.checked)} />
        </Field>
        <Field label="근거" error={e.evidence} hint="설치 경로나 반입 파일명" wide>
          <input value={v.evidence} onChange={(ev) => set("evidence", ev.target.value)} />
        </Field>
        <Field label="변경 메모 (선택)" hint="변경 이력에 남습니다" wide>
          <input value={v.note} onChange={(ev) => set("note", ev.target.value)} />
        </Field>
      </div>
      <datalist id="dl-arch">
        {["x64", "arm64", "any"].map((a) => <option key={a} value={a} />)}
      </datalist>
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
