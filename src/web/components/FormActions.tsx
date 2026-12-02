import { Trash } from "@phosphor-icons/react";
import { useState } from "react";

interface FormActionsProps {
  busy: boolean;
  submitLabel: string;
  onCancel: () => void;
  /** 있으면 삭제 버튼을 보인다. 한 번 더 눌러야 실제로 지운다. */
  onDelete?: () => void;
  formError?: string;
}

export function FormActions({ busy, submitLabel, onCancel, onDelete, formError }: FormActionsProps) {
  const [confirming, setConfirming] = useState(false);
  return (
    <footer className="form-actions">
      {formError && <p className="form-error">{formError}</p>}
      {onDelete && (
        <button
          type="button"
          className={`btn btn-danger${confirming ? " btn-danger-confirm" : ""}`}
          disabled={busy}
          onClick={() => (confirming ? onDelete() : setConfirming(true))}
          onBlur={() => setConfirming(false)}
        >
          <Trash size={16} /> {confirming ? "한 번 더 누르면 삭제" : "삭제"}
        </button>
      )}
      <span className="spacer" />
      <button type="button" className="btn" onClick={onCancel} disabled={busy}>
        취소
      </button>
      <button type="submit" className="btn btn-primary" disabled={busy}>
        {busy ? "저장 중…" : submitLabel}
      </button>
    </footer>
  );
}
