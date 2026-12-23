import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, EyeOff, Minimize2, Pause, Play } from 'lucide-react';
import type {
  KioskSlideActionTarget,
  ResolvedKioskSlide,
} from '../../types/kioskMedia';
import { KioskSlideshowControls } from './KioskSlideshowControls';

interface KioskFullPageSlideshowProps {
  slides: ResolvedKioskSlide[];
  currentSlide: ResolvedKioskSlide;
  currentIndex: number;
  isPlaying: boolean;
  isShuffled: boolean;
  isMuted: boolean;
  hasMediaError: boolean;
  showControls: boolean;
  showHint: boolean;
  mediaContent: ReactNode;
  progressFill: ReactNode;
  onTouchStart: (e: React.TouchEvent<HTMLDivElement>) => void;
  onTouchEnd: (e: React.TouchEvent<HTMLDivElement>) => void;
  onStageClick: (e: React.MouseEvent<HTMLDivElement>) => void;
  onScheduleControlsAutoHide: () => void;
  onHideControls: () => void;
  onPrev: () => void;
  onNext: () => void;
  onSelectIndex: (index: number) => void;
  onTogglePlay: () => void;
  onToggleShuffle: () => void;
  onToggleMute: () => void;
  onEnterFullPage: () => void;
  onExitFullPage: () => void;
  onTriggerAction: (target: KioskSlideActionTarget) => void;
  onOpenMediaManager: () => void;
}

/**
 * 滿版無邊界全螢幕輪播看板（透過 Portal 渲染至 document.body）：
 * 預設完全隱藏上下控制列，輕觸畫面可浮動顯示並在 4 秒後自動隱藏。
 */
export function KioskFullPageSlideshow({
  slides,
  currentSlide,
  currentIndex,
  isPlaying,
  isShuffled,
  isMuted,
  hasMediaError,
  showControls,
  showHint,
  mediaContent,
  progressFill,
  onTouchStart,
  onTouchEnd,
  onStageClick,
  onScheduleControlsAutoHide,
  onHideControls,
  onPrev,
  onNext,
  onSelectIndex,
  onTogglePlay,
  onToggleShuffle,
  onToggleMute,
  onEnterFullPage,
  onExitFullPage,
  onTriggerAction,
  onOpenMediaManager,
}: KioskFullPageSlideshowProps) {
  if (typeof document === 'undefined') return null;

  const isCurrentVideo = currentSlide.kind === 'video';
  const formattedIndex = String(currentIndex + 1).padStart(2, '0');
  const formattedTotal = String(slides.length).padStart(2, '0');

  return createPortal(
    <section
      aria-label="全螢幕衛教幻燈片輪播"
      aria-roledescription="carousel"
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[9999] w-screen h-[100dvh] bg-[#0B0F0E] overflow-hidden select-none"
    >
      {/* 100% Full-Viewport Edge-to-Edge Stage */}
      <div
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        onClick={onStageClick}
        className={`relative w-full h-full overflow-hidden ${
          currentSlide.kind === 'builtin-card' ? 'bg-[#F5F7F4]' : 'bg-[#0B0F0E]'
        }`}
      >
        {mediaContent}
      </div>

      {/* Whisper-Thin Progress Indicator Overlaid at Top Edge (Takes 0px Layout Height) */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 z-30 h-[3px] bg-white/10 overflow-hidden"
        aria-hidden="true"
      >
        {progressFill}
      </div>

      {/* Quiet Top-Left Resume Button when Paused & Controls Auto-Hidden */}
      {!showControls && !isPlaying && slides.length > 1 && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onTogglePlay();
          }}
          aria-pressed
          aria-label="幻燈片已暫停，點擊繼續自動輪播"
          className="absolute left-4 top-4 z-20 min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold bg-[#14533C]/92 hover:bg-[#0F3F2D] text-white border border-white/25 rounded-lg backdrop-blur-xs shadow-lg transition-colors whitespace-nowrap cursor-pointer"
        >
          <Play className="w-4 h-4 text-[#4ADE80] shrink-0" aria-hidden="true" />
          <span>已暫停 · 點此繼續</span>
        </button>
      )}

      {/* Brief Auto-Disappearing Entry Hint */}
      {showHint && !showControls && (
        <div
          role="status"
          className="pointer-events-none absolute bottom-6 left-1/2 -translate-x-1/2 z-20 px-4 py-2 rounded-full bg-[#111614]/80 text-white/95 text-xs sm:text-sm font-medium backdrop-blur-xs shadow-lg whitespace-nowrap"
        >
          輕觸畫面可顯示控制列或返回 · 左右滑動切換
        </div>
      )}

      {/* Tap-to-Reveal Translucent Overlay Controls (Auto-Hide after 4s) */}
      {showControls && (
        <>
          <div
            onClick={onScheduleControlsAutoHide}
            className="absolute inset-x-0 top-0 z-20 px-4 sm:px-6 pt-3.5 pb-8 bg-gradient-to-b from-[#0B0F0E]/92 via-[#0B0F0E]/65 to-transparent text-white flex items-center justify-between gap-3"
          >
            <div className="min-w-0 flex items-center gap-2.5 sm:gap-3">
              {slides.length > 1 && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onTogglePlay();
                    onScheduleControlsAutoHide();
                  }}
                  aria-pressed={!isPlaying}
                  aria-label={isPlaying ? '暫停自動輪播' : '已暫停，點擊繼續輪播'}
                  className={`min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-semibold rounded-lg border backdrop-blur-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isPlaying
                      ? 'bg-white/15 hover:bg-white/25 text-white border-white/20'
                      : 'bg-[#14533C] hover:bg-[#1B6B4E] text-white border-[#4ADE80]/45'
                  }`}
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-4 h-4 text-[#4ADE80] shrink-0" aria-hidden="true" />
                      <span>暫停</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 text-[#4ADE80] shrink-0" aria-hidden="true" />
                      <span>繼續輪播</span>
                    </>
                  )}
                </button>
              )}

              <div className="min-w-0">
                <p className="text-xs text-white/75 truncate">
                  {currentSlide.categoryLabel} · {formattedIndex} / {formattedTotal}
                  {isCurrentVideo ? ' · 播畢自動切換' : ''}
                </p>
                <h2 className="font-serif text-base sm:text-xl font-semibold truncate">
                  {currentSlide.title}
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onHideControls();
                }}
                className="min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium bg-white/15 hover:bg-white/25 text-white rounded-lg backdrop-blur-xs transition-colors whitespace-nowrap cursor-pointer"
              >
                <EyeOff className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">隱藏控制列</span>
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onExitFullPage();
                }}
                className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold bg-white text-[#14533C] hover:bg-[#EDF5F1] rounded-lg shadow-md transition-colors whitespace-nowrap cursor-pointer"
              >
                <Minimize2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>返回候藥畫面</span>
              </button>
            </div>
          </div>

          {slides.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onPrev();
                  onScheduleControlsAutoHide();
                }}
                aria-label="上一張衛教幻燈片"
                className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 z-20 min-h-[48px] min-w-[48px] items-center justify-center rounded-full bg-[#161B19]/75 text-white hover:bg-[#161B19]/95 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-6 h-6" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onNext();
                  onScheduleControlsAutoHide();
                }}
                aria-label="下一張衛教幻燈片"
                className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 z-20 min-h-[48px] min-w-[48px] items-center justify-center rounded-full bg-[#161B19]/75 text-white hover:bg-[#161B19]/95 transition-colors cursor-pointer"
              >
                <ChevronRight className="w-6 h-6" aria-hidden="true" />
              </button>
            </>
          )}

          <div
            onClick={onScheduleControlsAutoHide}
            className="absolute inset-x-0 bottom-0 z-20 pt-8 bg-gradient-to-t from-[#0B0F0E]/95 via-[#0B0F0E]/75 to-transparent"
          >
            <KioskSlideshowControls
              slides={slides}
              currentSlide={currentSlide}
              currentIndex={currentIndex}
              isFullPage
              isShuffled={isShuffled}
              isMuted={isMuted}
              hasMediaError={hasMediaError}
              onPrev={onPrev}
              onNext={onNext}
              onSelectIndex={onSelectIndex}
              onToggleShuffle={onToggleShuffle}
              onToggleMute={onToggleMute}
              onEnterFullPage={onEnterFullPage}
              onExitFullPage={onExitFullPage}
              onTriggerAction={onTriggerAction}
              onOpenMediaManager={onOpenMediaManager}
            />
          </div>
        </>
      )}
    </section>,
    document.body
  );
}
