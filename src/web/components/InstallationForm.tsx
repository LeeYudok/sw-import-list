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
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Switch } from "@/components/ui/switch";
import { FormActions } from "./FormActions";
import { FormField } from "./FormField";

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

  const invalid = (key: string) => (e[key] ? true : undefined);

  return (
    <form className="flex flex-col gap-4" onSubmit={submit} noValidate>
      <div className="grid gap-x-4 gap-y-3 sm:grid-cols-2">
        <FormField id="inst-sw_id" label="소프트웨어" error={e.sw_id} wide>
          <NativeSelect
            id="inst-sw_id"
            className="w-full"
            value={v.sw_id}
            onChange={(ev) => set("sw_id", ev.target.value)}
            disabled={editing}
            aria-invalid={invalid("sw_id")}
          >
            <NativeSelectOption value="">선택하세요</NativeSelectOption>
            {catalog.map((c) => (
              <NativeSelectOption key={c.sw_id} value={c.sw_id}>
                {c.name} ({c.sw_id})
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </FormField>
        <FormField id="inst-os" label="OS" error={e.os}>
          <NativeSelect
            id="inst-os"
            className="w-full"
            value={v.os}
            onChange={(ev) => set("os", ev.target.value as Values["os"])}
            disabled={editing}
          >
            {OS_LIST.map((o) => <NativeSelectOption key={o} value={o}>{OS_LABEL[o]}</NativeSelectOption>)}
          </NativeSelect>
        </FormField>
        <FormField id="inst-zone" label="구역" error={e.zone}>
          <NativeSelect
            id="inst-zone"
            className="w-full"
            value={v.zone}
            onChange={(ev) => set("zone", ev.target.value as Values["zone"])}
            disabled={editing}
          >
            {ZONE_LIST.map((z) => <NativeSelectOption key={z} value={z}>{ZONE_LABEL[z]}</NativeSelectOption>)}
          </NativeSelect>
        </FormField>
        <FormField id="inst-arch" label="아키텍처" error={e.arch}>
          <Input
            id="inst-arch"
            value={v.arch}
            onChange={(ev) => set("arch", ev.target.value)}
            list="dl-arch"
            className="font-mono"
            aria-invalid={invalid("arch")}
          />
        </FormField>
        <FormField
          id="inst-installed_ver"
          label="설치 버전"
          error={e.installed_ver}
          hint={entry ? `카탈로그 최신: ${entry.latest_ver}` : undefined}
        >
          <div className="flex gap-2">
            <Input
              id="inst-installed_ver"
              value={v.installed_ver}
              onChange={(ev) => set("installed_ver", ev.target.value)}
              className="font-mono"
              aria-invalid={invalid("installed_ver")}
            />
            <Button type="button" variant="outline" onClick={matchLatest} disabled={!entry}>
              최신으로
            </Button>
          </div>
        </FormField>
        <FormField id="inst-installed_date" label="설치일" error={e.installed_date}>
          <Input
            id="inst-installed_date"
            type="date"
            value={v.installed_date}
            onChange={(ev) => set("installed_date", ev.target.value)}
            aria-invalid={invalid("installed_date")}
          />
        </FormField>
        <FormField id="inst-status" label="상태" error={e.status}>
          <NativeSelect
            id="inst-status"
            className="w-full"
            value={v.status}
            onChange={(ev) => set("status", ev.target.value as Values["status"])}
          >
            {STATUS_LIST.map((s) => <NativeSelectOption key={s} value={s}>{STATUS_LABEL[s]}</NativeSelectOption>)}
          </NativeSelect>
        </FormField>
        <FormField id="inst-staged_ver" label="반입 버전" error={e.staged_ver} hint="반입 준비 상태일 때 목표 버전">
          <Input
            id="inst-staged_ver"
            value={v.staged_ver}
            onChange={(ev) => set("staged_ver", ev.target.value)}
            className="font-mono"
            aria-invalid={invalid("staged_ver")}
          />
        </FormField>
        <FormField id="inst-active" label="사용 중" error={e.active} hint={v.active ? "현재 쓰는 설치" : "더 이상 쓰지 않음"}>
          <Switch id="inst-active" checked={v.active} onCheckedChange={(checked) => set("active", checked)} />
        </FormField>
        <FormField id="inst-evidence" label="근거" error={e.evidence} hint="설치 경로나 반입 파일명">
          <Input
            id="inst-evidence"
            value={v.evidence}
            onChange={(ev) => set("evidence", ev.target.value)}
            aria-invalid={invalid("evidence")}
          />
        </FormField>
        <FormField id="inst-note" label="변경 메모 (선택)" hint="변경 이력에 남습니다" wide>
          <Input id="inst-note" value={v.note} onChange={(ev) => set("note", ev.target.value)} />
        </FormField>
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
