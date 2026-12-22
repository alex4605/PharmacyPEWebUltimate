import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  FolderPlus,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Shuffle,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type {
  KioskSlideActionTarget,
  ResolvedKioskSlide,
} from '../../types/kioskMedia';
import { LongPressButton } from '../LongPressButton';

interface KioskSlideshowControlsProps {
  slides: ResolvedKioskSlide[];
  currentSlide: ResolvedKioskSlide;
  currentIndex: number;
  isFullPage: boolean;
  isPlaying: boolean;
  isShuffled: boolean;
  isMuted: boolean;
  hasMediaError: boolean;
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
 * 幻燈片底部播放控制列：依內嵌／全螢幕模式自動切換白底或深色控制外觀。
 */
export function KioskSlideshowControls({
  slides,
  currentSlide,
  currentIndex,
  isFullPage,
  isPlaying,
  isShuffled,
  isMuted,
  hasMediaError,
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
}: KioskSlideshowControlsProps) {
  const isCurrentVideo = currentSlide.kind === 'video';
  const formattedIndex = String(currentIndex + 1).padStart(2, '0');
  const formattedTotal = String(slides.length).padStart(2, '0');

  return (
    <div
      className={`px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-2.5 shrink-0 ${
        isFullPage ? 'bg-transparent text-white' : 'bg-white text-[#161B19]'
      }`}
    >
      {/* Left: Playback Navigation + Slide Stepper */}
      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={onPrev}
              aria-label="上一張"
              className={`min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                isFullPage
                  ? 'border-white/20 text-white hover:bg-white/15'
                  : 'border-[#E6E4DE] text-[#161B19] hover:border-[#14533C] hover:text-[#14533C]'
              }`}
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onTogglePlay}
              aria-pressed={!isPlaying}
              className={`min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                isFullPage
                  ? 'border-white/20 text-white hover:bg-white/15'
                  : 'border-[#E6E4DE] text-[#161B19] hover:border-[#14533C]'
              }`}
            >
              {isPlaying ? (
                <>
                  <Pause
                    className={`w-3.5 h-3.5 shrink-0 ${
                      isFullPage ? 'text-[#4ADE80]' : 'text-[#14533C]'
                    }`}
                    aria-hidden="true"
                  />
                  <span>輪播中</span>
                </>
              ) : (
                <>
                  <Play
                    className={`w-3.5 h-3.5 shrink-0 ${
                      isFullPage ? 'text-[#4ADE80]' : 'text-[#14533C]'
                    }`}
                    aria-hidden="true"
                  />
                  <span>已暫停</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={onNext}
              aria-label="下一張"
              className={`min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                isFullPage
                  ? 'border-white/20 text-white hover:bg-white/15'
                  : 'border-[#E6E4DE] text-[#161B19] hover:border-[#14533C] hover:text-[#14533C]'
              }`}
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onToggleShuffle}
              aria-pressed={isShuffled}
              aria-label={isShuffled ? '隨機輪播中，點擊改為順序輪播' : '順序輪播中，點擊開啟隨機輪播'}
              className={`min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                isFullPage
                  ? isShuffled
                    ? 'bg-white/15 border-[#4ADE80]/60 text-white'
                    : 'border-white/20 text-white/75 hover:bg-white/15'
                  : isShuffled
                    ? 'bg-[#EDF5F1] border-[#14533C]/40 text-[#14533C]'
                    : 'border-[#E6E4DE] text-[#525C58] hover:border-[#14533C] hover:text-[#14533C]'
              }`}
            >
              <Shuffle
                className={`w-3.5 h-3.5 shrink-0 ${
                  isFullPage
                    ? isShuffled
                      ? 'text-[#4ADE80]'
                      : 'text-white/70'
                    : isShuffled
                      ? 'text-[#14533C]'
                      : 'text-[#707A75]'
                }`}
                aria-hidden="true"
              />
              <span>{isShuffled ? '隨機' : '順序'}</span>
            </button>
          </>
        )}

        <span
          className={`font-mono text-xs sm:text-sm font-medium tabular-nums px-1.5 whitespace-nowrap ${
            isFullPage ? 'text-white/80' : 'text-[#525C58]'
          }`}
        >
          {formattedIndex} / {formattedTotal}
        </span>

        {slides.length > 1 && slides.length <= 10 && (
          <div
            className="hidden md:flex items-center gap-1 pl-1"
            role="tablist"
            aria-label="切換幻燈片"
          >
            {slides.map((slide, idx) => {
              const isActive = idx === currentIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`第 ${idx + 1} 張：${slide.title}`}
                  onClick={() => onSelectIndex(idx)}
                  className="min-h-[36px] px-1 flex items-center justify-center cursor-pointer"
                >
                  <span
                    className={`block h-2 rounded-full transition-all duration-200 ${
                      isActive
                        ? isFullPage
                          ? 'w-6 bg-[#4ADE80]'
                          : 'w-6 bg-[#14533C]'
                        : isFullPage
                          ? 'w-2 bg-white/30 hover:bg-white/55'
                          : 'w-2 bg-[#D3D0C8] hover:bg-[#9BA39F]'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Right: Video Audio Toggle, Contextual Action (in Full-Page), Full-Page Toggle & Staff Media Manager */}
      <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
        {isCurrentVideo && !hasMediaError && (
          <button
            type="button"
            onClick={onToggleMute}
            aria-pressed={!isMuted}
            className={`min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
              isFullPage
                ? 'border-white/20 text-white hover:bg-white/15'
                : 'border-[#E6E4DE] text-[#161B19] hover:border-[#14533C]'
            }`}
          >
            {isMuted ? (
              <>
                <VolumeX
                  className={`w-4 h-4 shrink-0 ${
                    isFullPage ? 'text-white/75' : 'text-[#525C58]'
                  }`}
                  aria-hidden="true"
                />
                <span>開啟聲音</span>
              </>
            ) : (
              <>
                <Volume2
                  className={`w-4 h-4 shrink-0 ${
                    isFullPage ? 'text-[#4ADE80]' : 'text-[#14533C]'
                  }`}
                  aria-hidden="true"
                />
                <span>聲音開</span>
              </>
            )}
          </button>
        )}

        {isFullPage &&
          currentSlide.kind !== 'builtin-card' &&
          currentSlide.actionLabel &&
          currentSlide.actionTarget && (
            <button
              type="button"
              onClick={() => onTriggerAction(currentSlide.actionTarget!)}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold bg-[#14533C] text-white hover:bg-[#1B6B4E] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>{currentSlide.actionLabel}</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
          )}

        {isFullPage ? (
          <button
            type="button"
            onClick={onExitFullPage}
            className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold bg-white text-[#14533C] hover:bg-[#EDF5F1] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Minimize2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>縮小</span>
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={onEnterFullPage}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-lg bg-[#EDF5F1] text-[#14533C] border border-[#14533C]/30 hover:bg-[#14533C] hover:text-white transition-colors whitespace-nowrap cursor-pointer"
            >
              <Maximize2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>全螢幕輪播</span>
            </button>

            <LongPressButton
              onTrigger={onOpenMediaManager}
              durationMs={1000}
              hintText="長按 1 秒匯入媒體"
              ariaLabel="長按 1 秒開啟輪播媒體匯入與管理"
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium rounded-lg border border-[#E6E4DE] text-[#525C58] hover:text-[#14533C] hover:border-[#14533C]/50 transition-colors whitespace-nowrap cursor-pointer"
            >
              <FolderPlus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>匯入媒體</span>
            </LongPressButton>
          </>
        )}
      </div>
    </div>
  );
}
