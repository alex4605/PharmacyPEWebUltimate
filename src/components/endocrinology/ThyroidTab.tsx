import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Ban,
  Clock,
  Coffee,
  Droplets,
  FlaskConical,
  Moon,
  Pill,
  RotateCcw,
  Stethoscope,
  Sunrise,
  X,
  ZoomIn,
} from 'lucide-react';
import {
  THYROID_GUIDE_IMAGE,
  THYROID_INTERACTIONS,
  type ThyroidInteractionItem,
} from '../../data/endocrinologyContent';
import { SafeImage } from '../SafeImage';

function getCategoryIcon(item: ThyroidInteractionItem) {
  if (item.severity === 'lab_alert') return FlaskConical;
  if (item.category === '腸胃用藥' || item.category === '其他處方用藥') {
    return Stethoscope;
  }
  if (item.category === '日常飲品' || item.category === '早餐食物') {
    return Coffee;
  }
  return Pill;
}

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
    <div className="space-y-6 sm:space-y-7">
      {/* Golden Rule Visual Schedule + Illustrated Guide Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 bg-white border border-[#E6E4DE] rounded-xl p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="space-y-3.5">
            <p className="text-xs sm:text-sm font-semibold text-[#14533C]">
              左旋甲狀腺素（Levothyroxine）服藥重點
            </p>
            <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#161B19] leading-snug">
              早上空腹或睡前，配開水吃
            </h3>

            {/* 2 Visual Timing Option Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-[#EDF5F1] border border-[#14533C]/25 space-y-1">
                <div className="flex items-center gap-2 text-[#14533C] font-semibold text-sm sm:text-base">
                  <Sunrise className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>首選：早上空腹</span>
                </div>
                <p className="text-xs sm:text-sm text-[#2D3532] leading-relaxed">
                  早餐前 <strong>30–60 分鐘</strong>空腹服用
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#FAF9F6] border border-[#E6E4DE] space-y-1">
                <div className="flex items-center gap-2 text-[#161B19] font-semibold text-sm sm:text-base">
                  <Moon className="w-4 h-4 text-[#14533C] shrink-0" aria-hidden="true" />
                  <span>替代：睡前服用</span>
                </div>
                <p className="text-xs sm:text-sm text-[#525C58] leading-relaxed">
                  晚餐後至少 <strong>2–3 小時</strong>空腹
                </p>
              </div>
            </div>

            {/* 2 Visual Beverage & Consistency Micro-Cues */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm">
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#FAF9F6] border border-[#E6E4DE] text-[#161B19] font-medium">
                <Droplets className="w-4 h-4 text-[#14533C] shrink-0" aria-hidden="true" />
                <span>一律配白開水單獨吞服</span>
              </div>
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#FEF2F2] border border-[#991B1B]/20 text-[#991B1B] font-medium">
                <Ban className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>勿配牛奶、咖啡，勿自行停藥</span>
              </div>
            </div>
          </div>

          <div className="pt-3.5 border-t border-[#E6E4DE] flex items-start gap-2.5 text-xs sm:text-sm text-[#525C58] leading-relaxed">
            <RotateCcw className="w-4 h-4 text-[#14533C] shrink-0 mt-0.5" aria-hidden="true" />
            <p>
              <strong className="text-[#161B19]">忘記吃：</strong>
              當天想起可補服（錯開餐與鈣鐵）；隔天才想起照常吃當天量，<strong>勿自行加倍</strong>。
            </p>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-[#E6E4DE] rounded-xl overflow-hidden flex flex-col">
          <button
            type="button"
            onClick={() => setIsZoomOpen(true)}
            className="group relative flex-1 min-h-[250px] bg-[#FAF9F6] overflow-hidden cursor-pointer text-left"
            aria-label="放大檢視左旋甲狀腺素服藥衛教圖解"
          >
            <SafeImage
              src={THYROID_GUIDE_IMAGE.src}
              alt={THYROID_GUIDE_IMAGE.alt}
              className="w-full h-full max-h-[330px] object-contain p-3 group-hover:scale-[1.02] transition-transform duration-200"
            />
            <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-medium bg-[#161B19]/80 text-white rounded-lg">
              <ZoomIn className="w-4 h-4" aria-hidden="true" />
              <span>點圖放大</span>
            </span>
          </button>
          <div className="px-4 py-3 border-t border-[#E6E4DE] bg-white">
            <p className="text-xs sm:text-sm font-medium text-[#525C58]">
              左旋甲狀腺素服藥一圖看懂
            </p>
          </div>
        </div>
      </div>

      {/* Interactive Supplement & Beverage Spacing Checker */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-5 space-y-2.5">
          <p className="text-xs sm:text-sm font-medium text-[#525C58]">
            點選常吃的藥品或飲品，查建議間隔：
          </p>
          <div className="space-y-2">
            {THYROID_INTERACTIONS.map((item) => {
              const isSelected = item.id === selectedInteraction.id;
              const CatIcon = getCategoryIcon(item);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedInteractionId(item.id)}
                  className={`w-full min-h-[52px] text-left px-3.5 py-2.5 rounded-xl border transition-colors flex items-center justify-between gap-2.5 cursor-pointer ${
                    isSelected
                      ? 'bg-[#EDF5F1] border-[#14533C] text-[#14533C] font-semibold'
                      : 'bg-white border-[#E6E4DE] text-[#161B19] hover:border-[#14533C]/50'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <CatIcon
                      className={`w-4 h-4 shrink-0 ${
                        isSelected ? 'text-[#14533C]' : 'text-[#707A75]'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="text-sm sm:text-base leading-snug">
                      {item.name}
                    </span>
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-mono shrink-0 ${
                      item.severity === 'lab_alert'
                        ? 'text-[#991B1B]'
                        : item.severity === 'must_space'
                          ? 'text-[#92400E]'
                          : 'text-[#525C58]'
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>
                      {item.severity === 'lab_alert'
                        ? '抽血前停'
                        : item.severity === 'must_space'
                          ? '隔 4h'
                          : '30-60分'}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-[#E6E4DE] rounded-xl p-5 sm:p-7 space-y-5">
          <div className="space-y-1.5 pb-4 border-b border-[#E6E4DE]">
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
              <span>{selectedInteraction.intervalLabel}</span>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-start gap-2.5">
              <AlertCircle
                className="w-4 h-4 text-[#525C58] shrink-0 mt-1"
                aria-hidden="true"
              />
              <div>
                <p className="text-xs sm:text-sm font-semibold text-[#525C58] mb-0.5">
                  影響原因
                </p>
                <p className="text-sm sm:text-base text-[#2D3532] leading-[1.75]">
                  {selectedInteraction.mechanism}
                </p>
              </div>
            </div>

            <div className="p-4 rounded-lg bg-[#FAF9F6] border border-[#E6E4DE] flex items-start gap-2.5">
              <Pill
                className="w-4 h-4 text-[#14533C] shrink-0 mt-1"
                aria-hidden="true"
              />
              <div>
                <p className="text-xs sm:text-sm font-semibold text-[#14533C] mb-0.5">
                  藥師建議安排
                </p>
                <p className="text-sm sm:text-base text-[#161B19] leading-[1.75]">
                  {selectedInteraction.actionTip}
                </p>
              </div>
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
