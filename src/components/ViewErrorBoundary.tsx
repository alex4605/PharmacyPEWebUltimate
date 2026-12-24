import { Component, type ReactNode } from 'react';

interface ViewErrorBoundaryProps {
  children: ReactNode;
}

interface ViewErrorBoundaryState {
  hasError: boolean;
}

/**
 * 攔截畫面渲染錯誤與按需載入失敗（例如網站改版後舊分頁找不到原本的程式檔），
 * 避免整頁空白，讓民眾或櫃檯人員能自行重新載入。
 */
export class ViewErrorBoundary extends Component<
  ViewErrorBoundaryProps,
  ViewErrorBoundaryState
> {
  state: ViewErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ViewErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div
        role="alert"
        className="min-h-[100dvh] flex flex-col items-center justify-center gap-4 px-6 text-center bg-[#F8F7F4] text-[#161B19]"
      >
        <h1 className="font-serif text-2xl font-semibold text-[#14533C]">
          這個畫面暫時無法載入
        </h1>
        <p className="max-w-md text-base leading-[1.8] text-[#525C58]">
          可能是網路中斷，或網站剛更新過。請重新載入；若仍無法開啟，請確認網路連線後再試一次。
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="min-h-[48px] px-5 py-3 text-base font-semibold bg-[#14533C] text-white rounded-lg hover:bg-[#0F3F2D] transition-colors cursor-pointer"
        >
          重新載入
        </button>
      </div>
    );
  }
}
