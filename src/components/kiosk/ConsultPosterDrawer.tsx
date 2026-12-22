import { Maximize2, X } from 'lucide-react';
import type { CounterConsultPoster } from '../../data/kioskConsultPosters';
import { useModalOverlay } from '../../hooks/useModalOverlay';

interface ConsultPosterDrawerProps {
  isOpen: boolean;
  posters: readonly CounterConsultPoster[];
  onSelectPoster: (poster: CounterConsultPoster) => void;
  onClose: () => void;
}

/**
 * 櫃檯藥師一鍵抽屜：收納購買諮詢用商品圖卡，避免分散病患候藥首頁視覺焦點，
 * 顧客詢問購買時一鍵點開即可選取並全螢幕講解。
 */
export function ConsultPosterDrawer({
  isOpen,
  posters,
  onSelectPoster,
  onClose,
}: ConsultPosterDrawerProps) {
  useModalOverlay(isOpen, onClose);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#161B19]/60 backdrop-blur-[2px] flex items-end sm:items-center justify-center sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="consult-poster-drawer-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl max-h-[85dvh] bg-[#F8F7F4] border border-[#E6E4DE] rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden flex flex-col">
        {/* Mobile Grab Handle Affordance */}
        <div className="sm:hidden pt-3 pb-1 flex justify-center shrink-0" aria-hidden="true">
          <span className="w-10 h-1.5 rounded-full bg-[#D1CEC7]" />
        </div>

        <div className="px-5 sm:px-6 py-4 bg-white border-b border-[#E6E4DE] flex items-start justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#14533C]">
              藥師櫃檯專用 · 一鍵開啟
            </p>
            <h2
              id="consult-poster-drawer-title"
              className="font-serif text-xl sm:text-2xl font-semibold text-[#161B19] mt-0.5"
            >
              櫃檯商品講解圖卡
            </h2>
            <p className="text-xs sm:text-sm text-[#525C58] mt-1">
              顧客詢問購買時點選展開全螢幕講解（不會出現在自動輪播中）。
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="關閉講解圖卡抽屜"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-[#525C58] hover:text-[#161B19] hover:bg-[#F3F2EE] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
          {posters.map((poster) => (
            <button
              key={poster.id}
              type="button"
              onClick={() => onSelectPoster(poster)}
              className="group w-full text-left p-3.5 sm:p-4 rounded-2xl bg-white border border-[#E6E4DE] hover:border-[#14533C] transition-colors flex items-center gap-4 min-h-[96px] cursor-pointer"
            >
              <div className="w-24 sm:w-28 aspect-[4/3] rounded-xl overflow-hidden bg-[#F3F6F8] border border-[#E6E4DE] shrink-0">
                <img
                  src={poster.imageSrc}
                  alt={poster.imageAlt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                />
              </div>
              <div className="min-w-0 flex-1 space-y-1.5">
                <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#161B19] group-hover:text-[#14533C] transition-colors leading-snug">
                  {poster.title}
                </h3>
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-[#525C58]">
                  <span className="whitespace-nowrap">{poster.cues[0]}</span>
                  <span aria-hidden="true" className="text-[#C8C5BC]">
                    ·
                  </span>
                  <span className="whitespace-nowrap">{poster.cues[1]}</span>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-semibold text-[#14533C] bg-[#EDF5F1] group-hover:bg-[#14533C] group-hover:text-white rounded-lg transition-colors whitespace-nowrap shrink-0">
                <Maximize2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>展開</span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
