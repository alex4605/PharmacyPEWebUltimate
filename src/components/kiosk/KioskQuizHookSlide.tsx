import { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  HelpCircle,
  Info,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import type { KioskQuizHookData } from '../../types/kioskMedia';

interface KioskQuizHookSlideProps {
  slideId: string;
  resetKey?: string;
  categoryLabel: string;
  quizHook: KioskQuizHookData;
  quizPosition?: { current: number; total: number };
  actionLabel?: string;
  isFullPage?: boolean;
  idleDurationSec?: number;
  autoAdvanceSec?: number;
  onAction?: () => void;
  onNextSlide?: () => void;
  onNextQuizSlide?: () => void;
  onAnswerStateChange?: (isAnswered: boolean) => void;
}

/**
 * 輪播中的「大字互動鉤子卡」：以一句臨床迷思二選一吸引候藥民眾伸手點擊；
 * 若未點選，於停留時間過半時自動揭曉正確答案與重點解析，讓遠看也能完整吸收。
 */
export function KioskQuizHookSlide({
  slideId,
  resetKey,
  categoryLabel,
  quizHook,
  quizPosition,
  actionLabel,
  isFullPage = false,
  idleDurationSec,
  autoAdvanceSec,
  onAction,
  onNextSlide,
  onNextQuizSlide,
  onAnswerStateChange,
}: KioskQuizHookSlideProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isAutoRevealed, setIsAutoRevealed] = useState(false);
  const [hasManualReset, setHasManualReset] = useState(false);

  const cycleIdentity = resetKey ?? slideId;

  useEffect(() => {
    setSelectedId(null);
    setIsAutoRevealed(false);
    setHasManualReset(false);
    onAnswerStateChange?.(false);
  }, [cycleIdentity, onAnswerStateChange]);

  useEffect(() => {
    if (!idleDurationSec || selectedId || isAutoRevealed || hasManualReset) {
      return;
    }

    const revealDelayMs = Math.max(1500, Math.round((idleDurationSec * 1000) / 2));
    const timer = window.setTimeout(() => {
      setIsAutoRevealed(true);
    }, revealDelayMs);

    return () => window.clearTimeout(timer);
  }, [idleDurationSec, selectedId, isAutoRevealed, hasManualReset, cycleIdentity]);

  const selectedOption =
    quizHook.options.find((opt) => opt.id === selectedId) ?? null;
  const correctOption =
    quizHook.options.find((opt) => opt.isCorrect) ?? null;
  const isRevealed = Boolean(selectedOption) || isAutoRevealed;
  const revealHalfSec = idleDurationSec ? Math.ceil(idleDurationSec / 2) : undefined;

  const handleSelect = (optionId: string) => {
    setSelectedId(optionId);
    setIsAutoRevealed(false);
    onAnswerStateChange?.(true);
  };

  const handleReset = () => {
    setSelectedId(null);
    setIsAutoRevealed(false);
    setHasManualReset(true);
    onAnswerStateChange?.(false);
  };

  const outerClass = isFullPage
    ? 'w-full h-full flex items-center justify-center p-6 sm:p-10 lg:p-16 overflow-y-auto'
    : 'w-full h-full px-5 pb-5 pt-14 sm:px-7 sm:pb-7 sm:pt-12 lg:px-8 lg:pb-8 lg:pt-12 flex items-center justify-center overflow-y-auto';

  const innerClass = isFullPage
    ? 'w-full max-w-4xl space-y-7 sm:space-y-9'
    : 'w-full max-w-4xl space-y-4 sm:space-y-5';

  const questionClass = isFullPage
    ? 'font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#161B19] leading-[1.28] [text-wrap:balance]'
    : 'font-serif text-xl sm:text-2xl lg:text-[28px] font-semibold text-[#161B19] leading-[1.32] [text-wrap:balance]';

  return (
    <div className={`${outerClass} bg-[#F5F7F4] text-[#161B19]`}>
      <div className={innerClass}>
        {/* Clean Unboxed Kicker + Big Balanced Question */}
        <div className="space-y-2.5 sm:space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm font-semibold text-[#14533C]">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <span className="inline-flex items-center gap-1.5">
                <HelpCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{categoryLabel}</span>
              </span>
              {quizPosition && quizPosition.total > 1 && (
                <>
                  <span aria-hidden="true" className="text-[#B8C4BC]">
                    ·
                  </span>
                  <span className="font-mono tabular-nums text-[#14533C]">
                    第 {quizPosition.current} / {quizPosition.total} 題
                  </span>
                </>
              )}
              <span aria-hidden="true" className="text-[#B8C4BC]">
                ·
              </span>
              <span className="text-[#525C58] font-medium">
                {isAutoRevealed && !selectedOption ? '自動揭曉正確答案' : quizHook.promptLabel}
              </span>
            </div>

            {!isRevealed && onNextQuizSlide && (
              <button
                type="button"
                onClick={onNextQuizSlide}
                className="min-h-[36px] inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-[#14533C] hover:bg-[#E7F2EC] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>換下一題</span>
                <ChevronRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </button>
            )}
          </div>
          <h2 className={questionClass}>{quizHook.question}</h2>
        </div>

        {/* Interactive Two-Choice Stage or Instant / Half-Time Auto Pharmacist Reveal */}
        {!isRevealed ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-5">
            {quizHook.options.map((opt, idx) => {
              const marker = idx === 0 ? 'A' : 'B';
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleSelect(opt.id)}
                  className={`group text-left rounded-2xl bg-white border-2 border-[#D7E2DA] hover:border-[#14533C] hover:bg-[#FAFDFB] active:scale-[0.99] transition-all cursor-pointer flex items-center gap-4 ${
                    isFullPage
                      ? 'p-5 sm:p-7 min-h-[112px] sm:min-h-[132px]'
                      : 'p-4 sm:p-5 min-h-[78px] sm:min-h-[92px]'
                  }`}
                >
                  <span
                    className={`font-mono font-bold rounded-xl bg-[#EDF5F1] text-[#14533C] group-hover:bg-[#14533C] group-hover:text-white transition-colors flex items-center justify-center shrink-0 ${
                      isFullPage
                        ? 'w-12 h-12 sm:w-14 sm:h-14 text-lg sm:text-xl'
                        : 'w-10 h-10 sm:w-11 sm:h-11 text-base'
                    }`}
                  >
                    {marker}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p
                      className={`font-serif font-semibold text-[#161B19] group-hover:text-[#14533C] transition-colors leading-snug ${
                        isFullPage ? 'text-xl sm:text-2xl' : 'text-base sm:text-lg'
                      }`}
                    >
                      {opt.label}
                    </p>
                    {opt.sublabel && (
                      <p
                        className={`text-[#525C58] mt-0.5 ${
                          isFullPage ? 'text-sm sm:text-base' : 'text-xs sm:text-sm'
                        }`}
                      >
                        {opt.sublabel}
                      </p>
                    )}
                  </div>
                  <ChevronRight
                    className="w-5 h-5 text-[#707A75] group-hover:text-[#14533C] group-hover:translate-x-0.5 transition-all shrink-0"
                    aria-hidden="true"
                  />
                </button>
              );
            })}
            {revealHalfSec && !hasManualReset && (
              <p className="sm:col-span-2 text-xs text-[#707A75] text-right tabular-nums">
                未點選將於 {revealHalfSec} 秒後自動揭曉正確答案
              </p>
            )}
          </div>
        ) : (
          <div
            role="status"
            aria-live="polite"
            className={`rounded-2xl border-2 bg-white ${
              !selectedOption || selectedOption.isCorrect
                ? 'border-[#14533C]/40'
                : 'border-[#B45309]/40'
            } ${isFullPage ? 'p-6 sm:p-8 space-y-5' : 'p-4 sm:p-5 space-y-3.5'}`}
          >
            <div className="flex items-start gap-3">
              {!selectedOption || selectedOption.isCorrect ? (
                <CheckCircle2
                  className={`text-[#14533C] shrink-0 mt-0.5 ${
                    isFullPage ? 'w-7 h-7' : 'w-6 h-6'
                  }`}
                  aria-hidden="true"
                />
              ) : (
                <Info
                  className={`text-[#B45309] shrink-0 mt-0.5 ${
                    isFullPage ? 'w-7 h-7' : 'w-6 h-6'
                  }`}
                  aria-hidden="true"
                />
              )}
              <div className="min-w-0 flex-1 space-y-2">
                {selectedOption ? (
                  <>
                    <p
                      className={`font-serif font-semibold leading-snug ${
                        selectedOption.isCorrect ? 'text-[#14533C]' : 'text-[#92400E]'
                      } ${isFullPage ? 'text-xl sm:text-2xl' : 'text-base sm:text-lg'}`}
                    >
                      {selectedOption.isCorrect
                        ? quizHook.correctHeadline
                        : quizHook.wrongHeadline}
                    </p>

                    {!selectedOption.isCorrect && correctOption && (
                      <p
                        className={`font-semibold text-[#14533C] bg-[#EDF5F1] px-3 py-1.5 rounded-lg inline-block ${
                          isFullPage ? 'text-sm sm:text-base' : 'text-xs sm:text-sm'
                        }`}
                      >
                        正確答案：{correctOption.label}
                      </p>
                    )}
                  </>
                ) : (
                  correctOption && (
                    <div className="space-y-1">
                      <p
                        className={`font-serif font-semibold text-[#14533C] leading-snug ${
                          isFullPage ? 'text-xl sm:text-2xl' : 'text-base sm:text-lg'
                        }`}
                      >
                        正確答案：{correctOption.label}
                      </p>
                      {correctOption.sublabel && (
                        <p
                          className={`text-[#14533C]/85 font-medium ${
                            isFullPage ? 'text-sm sm:text-base' : 'text-xs sm:text-sm'
                          }`}
                        >
                          {correctOption.sublabel}
                        </p>
                      )}
                    </div>
                  )
                )}

                <p
                  className={`text-[#2D3532] leading-relaxed ${
                    isFullPage ? 'text-base sm:text-lg' : 'text-xs sm:text-sm'
                  }`}
                >
                  {quizHook.explanation}
                </p>
              </div>
            </div>

            <div className="pt-2.5 border-t border-[#E6E4DE] flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex flex-wrap items-center gap-2">
                {onNextSlide && (
                  <button
                    type="button"
                    onClick={onNextSlide}
                    className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold bg-[#14533C] text-white hover:bg-[#0F3F2D] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <span>看下一張對應圖解</span>
                    <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </button>
                )}
                {onNextQuizSlide && (
                  <button
                    type="button"
                    onClick={onNextQuizSlide}
                    className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold bg-[#EDF5F1] text-[#14533C] hover:bg-[#DCECE4] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>下一題快問快答</span>
                  </button>
                )}
                {actionLabel && onAction && (
                  <button
                    type="button"
                    onClick={onAction}
                    className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-[#14533C] hover:bg-[#EDF5F1] border border-[#14533C]/25 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <span>{actionLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-3">
                {selectedOption && autoAdvanceSec ? (
                  <span className="text-xs text-[#707A75] hidden sm:inline">
                    {autoAdvanceSec} 秒後自動續播
                  </span>
                ) : (
                  idleDurationSec && (
                    <span className="text-xs text-[#707A75] hidden sm:inline">
                      即將自動切換至對應海報
                    </span>
                  )
                )}
                <button
                  type="button"
                  onClick={handleReset}
                  className="min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium text-[#525C58] hover:text-[#161B19] rounded-lg hover:bg-[#F3F2EE] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>{selectedOption ? '重答' : '我自己答'}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
