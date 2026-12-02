import { Component, type ReactNode } from "react";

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
    return (
      <div className="center">
        <p>화면을 그리다 오류가 났습니다: {this.state.error.message}</p>
        <button type="button" className="btn" onClick={() => location.reload()}>
          새로 고침
        </button>
      </div>
    );
  }
}
