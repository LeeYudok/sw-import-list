import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Status } from "../../shared/types";
import { STATUS_LABEL } from "../lib/labels";

/** 상태별 색. 색만으로 구분하지 않도록 글자(상태명·버전)를 항상 함께 보인다. */
const TONE: Record<Status, string> = {
  latest: "bg-success/10 text-success",
  update: "bg-warning/15 text-foreground",
  staged: "bg-primary/10 text-primary",
  custom: "bg-secondary text-secondary-foreground",
};

export function StatusBadge({ status, text }: { status: Status; text?: string }) {
  return (
    <Badge variant="outline" className={cn("border-transparent font-mono", TONE[status])} title={STATUS_LABEL[status]}>
      {text ?? STATUS_LABEL[status]}
    </Badge>
  );
}
