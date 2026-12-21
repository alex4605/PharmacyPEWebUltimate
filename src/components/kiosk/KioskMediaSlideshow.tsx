import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Film,
  FolderPlus,
  Image as ImageIcon,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type {
  KioskSlideActionTarget,
  KioskSlideshowSettings,
  ResolvedKioskSlide,
} from '../../types/kioskMedia';
import { useModalOverlay } from '../../hooks/useModalOverlay';
import { useIdleReturn } from '../../games/pharmacy/hooks/useIdleReturn';
import { LongPressButton } from '../LongPressButton';
import { KioskBuiltinSlideCard } from './KioskBuiltinSlideCard';

interface KioskMediaSlideshowProps {
  slides: ResolvedKioskSlide[];
  settings: KioskSlideshowSettings;
  isPausedByOverlay: boolean;
  onSlideAction: (target: KioskSlideActionTarget) => void;
  onOpenMediaManager: () => void;
}

const SWIPE_THRESHOLD_PX = 42;
const AUTO_FULLPAGE_IDLE_MS = 45 * 1000;

export function KioskMediaSlideshow({
  slides,
  settings,
  isPausedByOverlay,
  onSlideAction,
  onOpenMediaManager,
}: KioskMediaSlideshowProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(settings.autoPlay);
  const [isMuted, setIsMuted] = useState(settings.mutedByDefault);
  const [isFullPage, setIsFullPage] = useState(false);
  const [isCleanSignage, setIsCleanSignage] = useState(false);
  const [failedMediaIds, setFailedMediaIds] = useState<Record<string, boolean>>({});
  const [progressCycleKey, setProgressCycleKey] = useState(0);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);

  useEffect(() => {
    setIsPlaying(settings.autoPlay);
  }, [settings.autoPlay]);

  useEffect(() => {
    setIsMuted(settings.mutedByDefault);
  }, [settings.mutedByDefault]);

  // Clamp index whenever playlist length changes (e.g., after importing or deleting slides)
  useEffect(() => {
    setCurrentIndex((prev) => {
      if (slides.length === 0) return 0;
      return prev >= slides.length ? 0 : prev;
    });
  }, [slides.length]);

  const currentSlide = slides[currentIndex] ?? null;

  const goNext = useCallback(() => {
    if (slides.length <= 1) return;
    setCurrentIndex((prev) => (prev + 1) % slides.length);
    setProgressCycleKey((prev) => prev + 1);
  }, [slides.length]);

  const goPrev = useCallback(() => {
    if (slides.length <= 1) return;
    setCurrentIndex((prev) => (prev - 1 + slides.length) % slides.length);
    setProgressCycleKey((prev) => prev + 1);
  }, [slides.length]);

  const goToIndex = useCallback((index: number) => {
    setCurrentIndex(index);
    setProgressCycleKey((prev) => prev + 1);
  }, []);

  const enterFullPage = useCallback(() => {
    setIsFullPage(true);
    setIsCleanSignage(false);
  }, []);

  const exitFullPage = useCallback(() => {
    setIsFullPage(false);
    setIsCleanSignage(false);
  }, []);

  // Optional auto-enter full-page signage mode when counter tablet is idle on home screen
  useIdleReturn(
    settings.autoFullPageOnIdle &&
      !isFullPage &&
      !isPausedByOverlay &&
      slides.length > 0,
    AUTO_FULLPAGE_IDLE_MS,
    enterFullPage
  );

  useModalOverlay(isFullPage, exitFullPage);

  // Close full-page mode automatically if an overlay modal (Media Manager / Quiz) is triggered
  useEffect(() => {
    if (isPausedByOverlay && isFullPage) {
      setIsFullPage(false);
      setIsCleanSignage(false);
    }
  }, [isPausedByOverlay, isFullPage]);

  // Keyboard shortcuts while in full-page slideshow mode
  useEffect(() => {
    if (!isFullPage) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      } else if (e.key === ' ') {
        e.preventDefault();
        setIsPlaying((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isFullPage, goNext, goPrev]);

  const isEffectivelyPaused =
    !isPlaying || isPausedByOverlay || slides.length <= 1;

  // Auto-advance timer for image & built-in card slides (continues seamlessly in full-page mode!)
  useEffect(() => {
    if (!currentSlide || isEffectivelyPaused) return;
    if (currentSlide.kind === 'video' && !failedMediaIds[currentSlide.id]) {
      return;
    }

    const durationMs = Math.max(3, currentSlide.durationSec) * 1000;
    const timer = window.setTimeout(() => {
      goNext();
    }, durationMs);

    return () => window.clearTimeout(timer);
  }, [currentSlide, isEffectivelyPaused, failedMediaIds, goNext, progressCycleKey]);

  // Sync HTML5 video play/pause & mute state cleanly across inline and full-page modes
  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl || !currentSlide || currentSlide.kind !== 'video') return;

    videoEl.muted = isMuted;

    if (!isPlaying || isPausedByOverlay) {
      videoEl.pause();
    } else {
      const playPromise = videoEl.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // If unmuted autoplay is blocked by iPad browser policy, retry muted
          if (!videoEl.muted) {
            videoEl.muted = true;
            setIsMuted(true);
            void videoEl.play().catch(() => {});
          }
        });
      }
    }
  }, [currentSlide, isPlaying, isPausedByOverlay, isMuted, isFullPage]);

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    if (!touch) return;
    touchStartXRef.current = touch.clientX;
    touchStartYRef.current = touch.clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (touchStartXRef.current === null || touchStartYRef.current === null) return;
    const touch = e.changedTouches[0];
    if (!touch) return;

    const dx = touch.clientX - touchStartXRef.current;
    const dy = touch.clientY - touchStartYRef.current;
    touchStartXRef.current = null;
    touchStartYRef.current = null;

    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) >= SWIPE_THRESHOLD_PX) {
      if (dx < 0) goNext();
      else goPrev();
    }
  };

  const markMediaFailed = (slideId: string) => {
    setFailedMediaIds((prev) => ({ ...prev, [slideId]: true }));
  };

  const handleTriggerSlideAction = (target: KioskSlideActionTarget) => {
    if (isFullPage) {
      exitFullPage();
    }
    onSlideAction(target);
  };

  // Empty state if pharmacist hid all built-in slides and has no custom uploads yet
  if (!currentSlide) {
    return (
      <section
        aria-label="候藥衛教幻燈片"
        className="rounded-2xl bg-white border border-[#E6E4DE] p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
      >
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-[#14533C]">候藥衛教輪播看板</p>
          <h2 className="font-serif text-xl font-semibold text-[#161B19]">
            目前尚未啟用任何輪播媒體
          </h2>
          <p className="text-sm text-[#525C58]">
            可匯入診所衛教圖片、短片，或重新開啟內建門診衛教圖卡。
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenMediaManager}
          className="min-h-[46px] inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold bg-[#14533C] text-white rounded-lg hover:bg-[#0F3F2D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <FolderPlus className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>匯入衛教圖片或短片</span>
        </button>
      </section>
    );
  }

  const isCurrentVideo = currentSlide.kind === 'video';
  const hasMediaError = Boolean(failedMediaIds[currentSlide.id]);
  const fitClass =
    currentSlide.fit === 'cover' && !isFullPage ? 'object-cover' : 'object-contain';

  const formattedIndex = String(currentIndex + 1).padStart(2, '0');
  const formattedTotal = String(slides.length).padStart(2, '0');

  const containerClass = isFullPage
    ? 'fixed inset-0 z-50 w-screen h-[100dvh] bg-[#0F1412] flex flex-col overflow-hidden'
    : 'rounded-2xl bg-white border border-[#E6E4DE] overflow-hidden';

  const stageClass = isFullPage
    ? `relative flex-1 min-h-0 w-full overflow-hidden select-none ${
        currentSlide.kind === 'builtin-card' ? 'bg-[#FAF8F4]' : 'bg-[#0F1412]'
      }`
    : `relative w-full aspect-[16/10] sm:aspect-[16/9] max-h-[360px] sm:max-h-[420px] lg:max-h-[460px] overflow-hidden select-none ${
        currentSlide.kind === 'builtin-card' ? 'bg-[#FAF8F4]' : 'bg-[#141A18]'
      }`;

  return (
    <section
      aria-label={isFullPage ? '全螢幕衛教幻燈片輪播' : '候藥衛教輪播看板'}
      aria-roledescription="carousel"
      role={isFullPage ? 'dialog' : undefined}
      aria-modal={isFullPage ? true : undefined}
      className={containerClass}
    >
      {/* Full-Page Top Bar (Hidden when Clean Signage mode is active) */}
      {isFullPage && !isCleanSignage && (
        <div className="px-4 sm:px-6 py-3 bg-[#141A18] border-b border-white/10 text-white flex items-center justify-between gap-3 shrink-0">
          <div className="min-w-0">
            <p className="text-xs text-white/70 truncate">
              {currentSlide.categoryLabel} · {formattedIndex} / {formattedTotal}
              {isCurrentVideo ? ' · 播畢自動切換' : ''}
            </p>
            <h2 className="font-serif text-base sm:text-xl font-semibold truncate">
              {currentSlide.title}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsCleanSignage(true)}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <EyeOff className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">隱藏控制列</span>
            </button>
            <button
              type="button"
              onClick={exitFullPage}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold bg-white text-[#14533C] hover:bg-[#EDF5F1] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <Minimize2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>返回候藥畫面</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Visual Stage (Single Shared Stage for Seamless Inline ↔ Full-Page Promotion) */}
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className={stageClass}
      >
        {currentSlide.kind === 'builtin-card' && currentSlide.cardVariant ? (
          <KioskBuiltinSlideCard
            variant={currentSlide.cardVariant}
            categoryLabel={currentSlide.categoryLabel}
            title={currentSlide.title}
            subtitle={currentSlide.subtitle}
            actionLabel={currentSlide.actionLabel}
            isFullPage={isFullPage}
            onAction={
              currentSlide.actionTarget
                ? () => handleTriggerSlideAction(currentSlide.actionTarget!)
                : undefined
            }
          />
        ) : hasMediaError || !currentSlide.mediaSrc ? (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-white/90 bg-gradient-to-br from-[#16231F] to-[#111614]">
            {isCurrentVideo ? (
              <Film className="w-10 h-10 text-white/60 mb-3" aria-hidden="true" />
            ) : (
              <ImageIcon className="w-10 h-10 text-white/60 mb-3" aria-hidden="true" />
            )}
            <p className="font-serif text-lg font-semibold">{currentSlide.title}</p>
            <p className="text-xs sm:text-sm text-white/70 mt-1 max-w-md">
              此媒體檔案暫時無法載入，請在媒體管理中確認格式或重新匯入。
            </p>
          </div>
        ) : isCurrentVideo ? (
          <video
            ref={videoRef}
            key={currentSlide.id}
            src={currentSlide.mediaSrc}
            muted={isMuted}
            playsInline
            autoPlay={isPlaying && !isPausedByOverlay}
            loop={slides.length === 1}
            preload="metadata"
            onEnded={goNext}
            onError={() => markMediaFailed(currentSlide.id)}
            className={`w-full h-full ${fitClass}`}
          />
        ) : (
          <img
            key={currentSlide.id}
            src={currentSlide.mediaSrc}
            alt={currentSlide.mediaAlt || currentSlide.title}
            referrerPolicy="no-referrer"
            onError={() => markMediaFailed(currentSlide.id)}
            className={`w-full h-full ${fitClass} transition-opacity duration-200`}
          />
        )}

        {/* Measured Contrast Scrim & Editorial Caption (Inline Only; Full-Page Keeps Posters 100% Unobstructed!) */}
        {!isFullPage && currentSlide.kind !== 'builtin-card' && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#111614]/88 via-[#111614]/50 to-transparent px-4 sm:px-6 pt-12 pb-3.5 sm:pb-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="min-w-0 max-w-2xl">
                <p className="text-xs font-medium text-white/80 tracking-wide">
                  {currentSlide.categoryLabel}
                  {isCurrentVideo ? ' · 播畢自動切換' : ''}
                </p>
                <h2 className="font-serif text-lg sm:text-xl lg:text-2xl font-semibold text-white leading-snug line-clamp-1">
                  {currentSlide.title}
                </h2>
                {currentSlide.subtitle && (
                  <p className="text-xs sm:text-sm text-white/85 mt-0.5 line-clamp-1">
                    {currentSlide.subtitle}
                  </p>
                )}
              </div>

              {currentSlide.actionLabel && currentSlide.actionTarget && (
                <button
                  type="button"
                  onClick={() => handleTriggerSlideAction(currentSlide.actionTarget!)}
                  className="pointer-events-auto min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold bg-white text-[#14533C] rounded-lg hover:bg-[#EDF5F1] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>{currentSlide.actionLabel}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Side Prev / Next Touch Controls (Hidden in Clean Signage Mode) */}
        {slides.length > 1 && !(isFullPage && isCleanSignage) && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="上一張衛教幻燈片"
              className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 min-h-[46px] min-w-[46px] items-center justify-center rounded-full bg-[#161B19]/60 text-white hover:bg-[#161B19]/85 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="下一張衛教幻燈片"
              className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 min-h-[46px] min-w-[46px] items-center justify-center rounded-full bg-[#161B19]/60 text-white hover:bg-[#161B19]/85 transition-colors cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" aria-hidden="true" />
            </button>
          </>
        )}

        {/* Unobtrusive Floating Exit / Restore Controls when Clean Signage Mode is Active */}
        {isFullPage && isCleanSignage && (
          <div className="absolute bottom-4 right-4 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsCleanSignage(false)}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium bg-[#161B19]/75 hover:bg-[#161B19]/90 text-white rounded-lg backdrop-blur-xs transition-colors whitespace-nowrap cursor-pointer"
            >
              <Eye className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>顯示控制列</span>
            </button>
            <button
              type="button"
              onClick={exitFullPage}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold bg-white/92 hover:bg-white text-[#14533C] rounded-lg shadow-md transition-colors whitespace-nowrap cursor-pointer"
            >
              <Minimize2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>返回候藥畫面</span>
            </button>
          </div>
        )}
      </div>

      {/* Slim Auto-Advance Indicator Bar */}
      <div
        className={`h-1 w-full overflow-hidden shrink-0 ${
          isFullPage ? 'bg-white/15' : 'bg-[#EFECE6]'
        }`}
        aria-hidden="true"
      >
        {!isEffectivelyPaused && !isCurrentVideo ? (
          <div
            key={`${currentSlide.id}-${progressCycleKey}`}
            className={`h-full origin-left animate-slide-progress ${
              isFullPage ? 'bg-[#4ADE80]' : 'bg-[#14533C]'
            }`}
            style={{
              animationDuration: `${Math.max(3, currentSlide.durationSec)}s`,
            }}
          />
        ) : (
          <div
            className={`h-full transition-transform duration-200 origin-left ${
              isFullPage ? 'bg-[#4ADE80]/55' : 'bg-[#14533C]/45'
            }`}
            style={{
              transform: `scaleX(${(currentIndex + 1) / slides.length})`,
            }}
          />
        )}
      </div>

      {/* Bottom Control Bar (Adapts cleanly between Inline White Bar & Full-Page Dark Dock) */}
      {!(isFullPage && isCleanSignage) && (
        <div
          className={`px-4 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-2.5 shrink-0 ${
            isFullPage
              ? 'bg-[#141A18] border-t border-white/10 text-white'
              : 'bg-white text-[#161B19]'
          }`}
        >
          {/* Left: Playback Navigation + Slide Stepper */}
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {slides.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={goPrev}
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
                  onClick={() => setIsPlaying((prev) => !prev)}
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
                  onClick={goNext}
                  aria-label="下一張"
                  className={`min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                    isFullPage
                      ? 'border-white/20 text-white hover:bg-white/15'
                      : 'border-[#E6E4DE] text-[#161B19] hover:border-[#14533C] hover:text-[#14533C]'
                  }`}
                >
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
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
                      onClick={() => goToIndex(idx)}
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
                onClick={() => setIsMuted((prev) => !prev)}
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
                  onClick={() => handleTriggerSlideAction(currentSlide.actionTarget!)}
                  className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold bg-[#14533C] text-white hover:bg-[#1B6B4E] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>{currentSlide.actionLabel}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </button>
              )}

            {isFullPage ? (
              <button
                type="button"
                onClick={exitFullPage}
                className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold bg-white text-[#14533C] hover:bg-[#EDF5F1] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
              >
                <Minimize2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>縮小</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={enterFullPage}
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
      )}
    </section>
  );
}
