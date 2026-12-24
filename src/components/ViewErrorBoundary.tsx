import { Component, type ReactNode } from 'react';
import { leaveGameForCounter } from '../hooks/useAppNavigation';
import {
  clearCrashCount,
  planRecovery,
  recordCrash,
  reloadAfterCrash,
} from '../utils/crashRecovery';

/** 正常運作超過此時間即視為已恢復，重新計算失敗次數 */
const STABLE_AFTER_MS = 60 * 1000;

interface ViewErrorBoundaryProps {
  children: ReactNode;
}

interface ViewErrorBoundaryState {
  hasError: boolean;
}

/**
 * 攔截畫面渲染錯誤與按需載入失敗（例如網站改版後舊分頁找不到原本的程式檔），
 * 避免整頁空白，並自動重新載入；無人看顧的平板不需人員處理即可恢復。
 */
export class ViewErrorBoundary extends Component<
  ViewErrorBoundaryProps,
  ViewErrorBoundaryState
> {
  state: ViewErrorBoundaryState = { hasError: false };

  private stableTimer: number | undefined;
  private retryTimer: number | undefined;

  static getDerivedStateFromError(): ViewErrorBoundaryState {
    return { hasError: true };
  }

  componentDidMount() {
    this.stableTimer = window.setTimeout(clearCrashCount, STABLE_AFTER_MS);
  }

  componentDidCatch() {
    window.clearTimeout(this.stableTimer);
    window.clearTimeout(this.retryTimer);
    const { delayMs, shouldLeaveGame } = planRecovery(recordCrash());
    this.retryTimer = window.setTimeout(() => {
      if (shouldLeaveGame) leaveGameForCounter();
      void reloadAfterCrash();
    }, delayMs);
  }

  componentWillUnmount() {
    window.clearTimeout(this.stableTimer);
    window.clearTimeout(this.retryTimer);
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
          可能是網路中斷，或網站剛更新過。系統會自動重試，您也可以直接按下方按鈕重新載入。
        </p>
        <button
          type="button"
          onClick={() => void reloadAfterCrash()}
          className="min-h-[48px] px-5 py-3 text-base font-semibold bg-[#14533C] text-white rounded-lg hover:bg-[#0F3F2D] transition-colors cursor-pointer"
        >
          重新載入
        </button>
      </div>
    );
  }
}
