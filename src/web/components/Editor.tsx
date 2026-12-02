// 추가·수정 모달. 어떤 폼을 띄울지와 API 연결만 맡는다.
import type { CatalogRow, InstallationRow, Ledger } from "../../shared/types";
import { api } from "../api/client";
import type { LedgerState } from "../hooks/useLedger";
import type { FacetOptions } from "../lib/filter";
import { CatalogForm } from "./CatalogForm";
import { InstallationForm } from "./InstallationForm";
import { Modal } from "./Modal";

export type EditTarget =
  | { type: "catalog"; row?: CatalogRow }
  | { type: "installation"; row?: InstallationRow };

interface EditorProps {
  target: EditTarget;
  ledger: Ledger;
  options: FacetOptions;
  mutate: LedgerState["mutate"];
  onClose: () => void;
}

export function Editor({ target, ledger, options, mutate, onClose }: EditorProps) {
  if (target.type === "catalog") {
    const row = target.row;
    return (
      <Modal title={row ? `소프트웨어 수정 — ${row.name}` : "소프트웨어 추가"} onClose={onClose}>
        <CatalogForm
          initial={row}
          options={options}
          onSave={(input, note) => mutate(() => (row ? api.updateCatalog(input, note) : api.createCatalog(input, note)))}
          onDelete={row ? () => mutate(() => api.deleteCatalog(row.sw_id)) : undefined}
          onDone={onClose}
        />
      </Modal>
    );
  }

  const row = target.row;
  return (
    <Modal title={row ? `설치 기록 수정 — ${row.id}` : "설치 기록 추가"} onClose={onClose}>
      <InstallationForm
        initial={row}
        catalog={ledger.catalog}
        onSave={(input, note) =>
          mutate(() => (row ? api.updateInstallation(row.id, input, note) : api.createInstallation(input, note)))
        }
        onDelete={row ? () => mutate(() => api.deleteInstallation(row.id)) : undefined}
        onDone={onClose}
      />
    </Modal>
  );
}
