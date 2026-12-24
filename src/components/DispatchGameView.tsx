import { ArrowLeft } from 'lucide-react';
import { forwardActivityFrom } from '../games/pharmacy/hooks/useIdleReturn';
import { publicPath } from '../utils/publicPath';

interface DispatchGameViewProps {
  onExitToHandbook: () => void;
}

export default function DispatchGameView({
  onExitToHandbook,
}: DispatchGameViewProps) {
  return (
    <div className="h-[100dvh] w-full flex flex-col bg-[#0c1320] text-[#e8eef9]">
      <header className="min-h-[48px] lg:min-h-[46px] px-4 sm:px-6 py-1 pt-[max(0.25rem,env(safe-area-inset-top))] bg-[#0a101b] border-b border-[#2a3854] flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onExitToHandbook}
            className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-medium text-[#e8eef9] bg-[#141d2e] border border-[#2a3854] rounded-lg hover:border-[#ffb020] hover:text-[#ffb020] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>回到藥學衛教手札</span>
          </button>
          <span className="text-sm sm:text-base font-semibold text-[#e8eef9] truncate">
            119 派遣模擬器
          </span>
        </div>

        <span className="hidden md:inline text-xs text-[#8fa0bd] whitespace-nowrap shrink-0">
          互動衛教模擬 · 離開即自動停止音效
        </span>
      </header>

      <iframe
        src={publicPath('dispatch.html')}
        title="119 派遣模擬器互動體驗"
        referrerPolicy="no-referrer"
        onLoad={(event) => {
          const childWindow = event.currentTarget.contentWindow;
          if (childWindow) forwardActivityFrom(childWindow);
        }}
        className="w-full flex-1 border-0 bg-[#0c1320]"
      />
    </div>
  );
}
