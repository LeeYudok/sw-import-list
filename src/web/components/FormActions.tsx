import { Trash } from "@phosphor-icons/react";
import { useState } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { Spinner } from "@/components/ui/spinner";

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
    <>
      {formError && (
        <Alert variant="destructive">
          <AlertDescription>{formError}</AlertDescription>
        </Alert>
      )}
      <DialogFooter className="sm:justify-between">
        {onDelete ? (
          <Button
            type="button"
            variant="destructive"
            size="sm"
            disabled={busy}
            onClick={() => (confirming ? onDelete() : setConfirming(true))}
            onBlur={() => setConfirming(false)}
          >
            <Trash data-icon="inline-start" /> {confirming ? "한 번 더 누르면 삭제" : "삭제"}
          </Button>
        ) : (
          <span />
        )}
        <div className="flex gap-2">
          <Button type="button" variant="outline" size="sm" onClick={onCancel} disabled={busy}>
            취소
          </Button>
          <Button type="submit" size="sm" disabled={busy}>
            {busy && <Spinner data-icon="inline-start" />}
            {busy ? "저장 중" : submitLabel}
          </Button>
        </div>
      </DialogFooter>
    </>
  );
}
