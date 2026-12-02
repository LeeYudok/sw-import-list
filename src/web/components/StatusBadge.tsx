import type { Status } from "../../shared/types";
import { STATUS_LABEL } from "../lib/labels";

export function StatusBadge({ status, text }: { status: Status; text?: string }) {
  return (
    <span className={`badge badge-${status}`} title={STATUS_LABEL[status]}>
      {text ?? STATUS_LABEL[status]}
    </span>
  );
}
