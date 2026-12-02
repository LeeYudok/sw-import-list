import { WarningCircle } from "@phosphor-icons/react";
import { Component, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";

interface State {
  error: Error | null;
}

/** 렌더 중 오류가 나도 빈 화면 대신 원인을 보여 준다. */
export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  override state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  override render() {
    if (!this.state.error) return this.props.children;
    return <StateMessage title="화면을 그리다 오류가 났습니다" detail={this.state.error.message} actionLabel="새로 고침" onAction={() => location.reload()} />;
  }
}

interface StateMessageProps {
  title: string;
  detail?: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: ReactNode;
}

/** 전체 화면 상태 안내(오류·불러오는 중). */
export function StateMessage({ title, detail, actionLabel, onAction, icon }: StateMessageProps) {
  return (
    <div role={actionLabel ? "alert" : "status"} className="grid min-h-dvh place-items-center p-4">
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">{icon ?? <WarningCircle />}</EmptyMedia>
          <EmptyTitle>{title}</EmptyTitle>
          {detail && <EmptyDescription>{detail}</EmptyDescription>}
        </EmptyHeader>
        {actionLabel && onAction && (
          <EmptyContent>
            <Button type="button" variant="outline" size="sm" onClick={onAction}>
              {actionLabel}
            </Button>
          </EmptyContent>
        )}
      </Empty>
    </div>
  );
}
