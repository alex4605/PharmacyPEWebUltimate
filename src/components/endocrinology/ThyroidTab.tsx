import { useEffect, useState } from 'react';
import { Clock, X, ZoomIn } from 'lucide-react';
import {
  THYROID_GUIDE_IMAGE,
  THYROID_INTERACTIONS,
} from '../../data/endocrinologyContent';
import { SafeImage } from '../SafeImage';

export function ThyroidTab() {
  const [selectedInteractionId, setSelectedInteractionId] = useState<string>(
    THYROID_INTERACTIONS[0].id
  );
  const [isZoomOpen, setIsZoomOpen] = useState(false);

  useEffect(() => {
    if (!isZoomOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsZoomOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [isZoomOpen]);

  const selectedInteraction =
    THYROID_INTERACTIONS.find((item) => item.id === selectedInteractionId) ??
    THYROID_INTERACTIONS[0];

  return (
    <div className="space-y-7 sm:space-y-8">
      {/* Golden Rule + Illustrated Guide Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-white border border-[#E6E4DE] rounded-xl p-5 sm:p-7 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <p className="text-xs sm:text-sm font-semibold text-[#14533C]">
              左旋甲狀腺素（Levothyroxine）正確服藥方式
            </p>
            <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#161B19] leading-snug">
              早上空腹或睡前，配開水吃
            </h3>
            <p className="text-sm sm:text-base text-[#525C58] leading-[1.8]">
              建議<strong>早上早餐前 30–60 分鐘</strong>空腹配白開水單次服用，吸收最穩定；請勿與食物、牛奶、咖啡或其他藥物一起吞服。若早上容易忘記，
              <strong>睡前（晚餐後至少 2–3 小時）</strong>
              也是合理的替代方案，重點是每天維持固定作息，且切勿自行停藥。
            </p>
          </div>

          <div className="pt-4 border-t border-[#E6E4DE] space-y-1.5 text-sm sm:text-base text-[#525C58] leading-relaxed">
            <p className="font-semibold text-[#161B19]">忘記吃怎麼辦？</p>
            <p>
              當天想起來可補服（盡量與進食或鈣／鐵／胃藥錯開）；若隔天才想起，照常服用當天劑量即可，切勿自行加倍補吃（除非醫師特別指示）。
            </p>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-[#E6E4DE] rounded-xl overflow-hidden flex flex-col">
          <button
            type="button"
            onClick={() => setIsZoomOpen(true)}
            className="group relative flex-1 min-h-[260px] bg-[#FAF9F6] overflow-hidden cursor-pointer text-left"
            aria-label="放大檢視左旋甲狀腺素服藥衛教圖解"
          >
            <SafeImage
              src={THYROID_GUIDE_IMAGE.src}
              alt={THYROID_GUIDE_IMAGE.alt}
              className="w-full h-full max-h-[340px] object-contain p-3 group-hover:scale-[1.02] transition-transform duration-200"
            />
            <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-medium bg-[#161B19]/80 text-white rounded-lg">
              <ZoomIn className="w-4 h-4" aria-hidden="true" />
              <span>點圖放大閱讀</span>
            </span>
          </button>
          <div className="px-4 py-3 border-t border-[#E6E4DE] bg-white">
            <p className="text-xs sm:text-sm font-medium text-[#525C58]">
              左旋甲狀腺素服藥重點一圖看懂（點圖片可全螢幕放大）
            </p>
          </div>
        </div>
      </div>

      {/* Interactive Supplement & Beverage Spacing Checker */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-2.5">
          <p className="text-xs sm:text-sm font-medium text-[#525C58]">
            點擊你平常有在吃或喝的項目，立即看建議間隔：
          </p>
          <div className="space-y-2">
            {THYROID_INTERACTIONS.map((item) => {
              const isSelected = item.id === selectedInteraction.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedInteractionId(item.id)}
                  className={`w-full min-h-[54px] text-left px-4 py-3 rounded-xl border transition-colors flex items-center justify-between gap-3 cursor-pointer ${
                    isSelected
                      ? 'bg-[#EDF5F1] border-[#14533C] text-[#14533C] font-semibold'
                      : 'bg-white border-[#E6E4DE] text-[#161B19] hover:border-[#14533C]/50'
                  }`}
                >
                  <span className="text-sm sm:text-base leading-snug">
                    {item.name}
                  </span>
                  <span
                    className={`text-xs font-mono shrink-0 ${
                      item.severity === 'lab_alert'
                        ? 'text-[#991B1B]'
                        : item.severity === 'must_space'
                          ? 'text-[#92400E]'
                          : 'text-[#525C58]'
                    }`}
                  >
                    {item.severity === 'lab_alert'
                      ? '抽血前停'
                      : item.severity === 'must_space'
                        ? '隔 4 小時'
                        : '錯開吃'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-[#E6E4DE] rounded-xl p-5 sm:p-8 space-y-5">
          <div className="space-y-1.5 pb-5 border-b border-[#E6E4DE]">
            <p className="text-xs sm:text-sm font-medium text-[#525C58]">
              {selectedInteraction.category}
            </p>
            <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#161B19]">
              {selectedInteraction.name}
            </h3>
            <div
              className={`inline-flex items-center gap-2 pt-1 text-base sm:text-lg font-semibold ${
                selectedInteraction.severity === 'lab_alert'
                  ? 'text-[#991B1B]'
                  : selectedInteraction.severity === 'must_space'
                    ? 'text-[#92400E]'
                    : 'text-[#14533C]'
              }`}
            >
              <Clock className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>建議作法：{selectedInteraction.intervalLabel}</span>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <p className="text-xs sm:text-sm font-semibold text-[#525C58] mb-1">
                為什麼要注意？
              </p>
              <p className="text-sm sm:text-base text-[#2D3532] leading-[1.8]">
                {selectedInteraction.mechanism}
              </p>
            </div>

            <div className="p-4 rounded-lg bg-[#FAF9F6] border border-[#E6E4DE]">
              <p className="text-xs sm:text-sm font-semibold text-[#14533C] mb-1">
                藥師實用安排建議
              </p>
              <p className="text-sm sm:text-base text-[#161B19] leading-[1.8]">
                {selectedInteraction.actionTip}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen Lightbox for Levothyroxine Illustrated Guide */}
      {isZoomOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#161B19]/80 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="左旋甲狀腺素服藥衛教圖解放大檢視"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsZoomOpen(false);
          }}
        >
          <div className="relative w-full max-w-3xl bg-white rounded-xl overflow-hidden border border-[#E6E4DE] max-h-[92dvh] flex flex-col">
            <div className="flex items-center justify-between px-5 py-3 border-b border-[#E6E4DE]">
              <p className="text-xs sm:text-sm font-medium text-[#525C58] truncate pr-4">
                {THYROID_GUIDE_IMAGE.caption}
              </p>
              <button
                type="button"
                onClick={() => setIsZoomOpen(false)}
                aria-label="關閉圖解檢視"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#525C58] hover:text-[#161B19] hover:bg-[#F3F2EE] rounded-lg transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <div className="bg-[#FAF9F6] p-3 sm:p-5 overflow-y-auto flex justify-center">
              <SafeImage
                src={THYROID_GUIDE_IMAGE.src}
                alt={THYROID_GUIDE_IMAGE.alt}
                className="w-full max-w-[640px] h-auto object-contain rounded-lg"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
