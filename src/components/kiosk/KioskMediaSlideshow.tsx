import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  EyeOff,
  Film,
  FolderPlus,
  Image as ImageIcon,
  Minimize2,
} from 'lucide-react';
import type {
  KioskSlideActionTarget,
  KioskSlideshowSettings,
  ResolvedKioskSlide,
} from '../../types/kioskMedia';
import { useModalOverlay } from '../../hooks/useModalOverlay';
import { useIdleReturn } from '../../games/pharmacy/hooks/useIdleReturn';
import { KioskBuiltinSlideCard } from './KioskBuiltinSlideCard';
import { KioskSlideshowControls } from './KioskSlideshowControls';

interface KioskMediaSlideshowProps {
  slides: ResolvedKioskSlide[];
  settings: KioskSlideshowSettings;
  isPausedByOverlay: boolean;
  onSlideAction: (target: KioskSlideActionTarget) => void;
  onOpenMediaManager: () => void;
}

const SWIPE_THRESHOLD_PX = 42;
const AUTO_FULLPAGE_IDLE_MS = 45 * 1000;
const FULLPAGE_CONTROLS_HIDE_MS = 4000;
const FULLPAGE_HINT_HIDE_MS = 2600;

interface FullscreenDocElement extends HTMLElement {
  webkitRequestFullscreen?: () => Promise<void> | void;
}

interface FullscreenDocument extends Document {
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
}

function getNativeFullscreenElement(): Element | null {
  if (typeof document === 'undefined') return null;
  const doc = document as FullscreenDocument;
  return doc.fullscreenElement ?? doc.webkitFullscreenElement ?? null;
}

function requestNativeFullscreen(): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement as FullscreenDocElement;
  try {
    if (typeof root.requestFullscreen === 'function') {
      void root.requestFullscreen().catch(() => {});
    } else if (typeof root.webkitRequestFullscreen === 'function') {
      void root.webkitRequestFullscreen();
    }
  } catch {
    // Gracefully fall back to viewport portal full-screen when browser restricts Fullscreen API
  }
}

function exitNativeFullscreen(): void {
  if (typeof document === 'undefined' || !getNativeFullscreenElement()) return;
  const doc = document as FullscreenDocument;
  try {
    if (typeof doc.exitFullscreen === 'function') {
      void doc.exitFullscreen().catch(() => {});
    } else if (typeof doc.webkitExitFullscreen === 'function') {
      void doc.webkitExitFullscreen();
    }
  } catch {
    // Ignore exit errors
  }
}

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
  const [showFullPageControls, setShowFullPageControls] = useState(false);
  const [showFullPageHint, setShowFullPageHint] = useState(false);
  const [isQuizAnswered, setIsQuizAnswered] = useState(false);
  const [failedMediaIds, setFailedMediaIds] = useState<Record<string, boolean>>({});
  const [progressCycleKey, setProgressCycleKey] = useState(0);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const touchStartXRef = useRef<number | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const justSwipedRef = useRef(false);
  const enteredNativeFullscreenRef = useRef(false);
  const controlsTimerRef = useRef<number | null>(null);
  const hintTimerRef = useRef<number | null>(null);

  useEffect(() => {
    setIsPlaying(settings.autoPlay);
  }, [settings.autoPlay]);

  useEffect(() => {
    setIsMuted(settings.mutedByDefault);
  }, [settings.mutedByDefault]);

  useEffect(() => {
    setCurrentIndex((prev) => {
      if (slides.length === 0) return 0;
      return prev >= slides.length ? 0 : prev;
    });
  }, [slides.length]);

  const currentSlide = slides[currentIndex] ?? null;

  useEffect(() => {
    setIsQuizAnswered(false);
  }, [currentSlide?.id]);

  const clearControlsTimer = useCallback(() => {
    if (controlsTimerRef.current !== null) {
      window.clearTimeout(controlsTimerRef.current);
      controlsTimerRef.current = null;
    }
  }, []);

  const clearHintTimer = useCallback(() => {
    if (hintTimerRef.current !== null) {
      window.clearTimeout(hintTimerRef.current);
      hintTimerRef.current = null;
    }
  }, []);

  const scheduleControlsAutoHide = useCallback(() => {
    clearControlsTimer();
    controlsTimerRef.current = window.setTimeout(() => {
      setShowFullPageControls(false);
      controlsTimerRef.current = null;
    }, FULLPAGE_CONTROLS_HIDE_MS);
  }, [clearControlsTimer]);

  useEffect(() => {
    return () => {
      clearControlsTimer();
      clearHintTimer();
    };
  }, [clearControlsTimer, clearHintTimer]);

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
    setShowFullPageControls(false);
    setShowFullPageHint(true);
    clearControlsTimer();
    clearHintTimer();
    hintTimerRef.current = window.setTimeout(() => {
      setShowFullPageHint(false);
      hintTimerRef.current = null;
    }, FULLPAGE_HINT_HIDE_MS);
    requestNativeFullscreen();
  }, [clearControlsTimer, clearHintTimer]);

  const exitFullPage = useCallback(() => {
    clearControlsTimer();
    clearHintTimer();
    setIsFullPage(false);
    setShowFullPageControls(false);
    setShowFullPageHint(false);
    enteredNativeFullscreenRef.current = false;
    exitNativeFullscreen();
  }, [clearControlsTimer, clearHintTimer]);

  // Sync if user exits native browser fullscreen via Esc or browser chrome
  useEffect(() => {
    if (!isFullPage) return;

    const handleFullscreenChange = () => {
      const isNativeActive = Boolean(getNativeFullscreenElement());
      if (isNativeActive) {
        enteredNativeFullscreenRef.current = true;
      } else if (enteredNativeFullscreenRef.current) {
        enteredNativeFullscreenRef.current = false;
        clearControlsTimer();
        clearHintTimer();
        setIsFullPage(false);
        setShowFullPageControls(false);
        setShowFullPageHint(false);
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
    };
  }, [isFullPage, clearControlsTimer, clearHintTimer]);

  useIdleReturn(
    settings.autoFullPageOnIdle &&
      !isFullPage &&
      !isPausedByOverlay &&
      slides.length > 0,
    AUTO_FULLPAGE_IDLE_MS,
    enterFullPage
  );

  useModalOverlay(isFullPage, exitFullPage);

  useEffect(() => {
    if (isPausedByOverlay && isFullPage) {
      exitFullPage();
    }
  }, [isPausedByOverlay, isFullPage, exitFullPage]);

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
    !isPlaying || isPausedByOverlay || isQuizAnswered || slides.length <= 1;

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
    justSwipedRef.current = false;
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
      justSwipedRef.current = true;
      if (dx < 0) goNext();
      else goPrev();
    }
  };

  const handleFullPageStageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (justSwipedRef.current) {
      justSwipedRef.current = false;
      return;
    }
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, a, select, input')) {
      return;
    }

    setShowFullPageHint(false);
    clearHintTimer();
    setShowFullPageControls((prev) => {
      const next = !prev;
      if (next) {
        scheduleControlsAutoHide();
      } else {
        clearControlsTimer();
      }
      return next;
    });
  };

  const handleInlineStageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (justSwipedRef.current) {
      justSwipedRef.current = false;
      return;
    }
    if (!currentSlide || currentSlide.kind !== 'image') return;
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, a, select, input')) {
      return;
    }
    enterFullPage();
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

  const renderSlideMedia = () => {
    if (currentSlide.kind === 'builtin-card' && currentSlide.cardVariant) {
      return (
        <KioskBuiltinSlideCard
          slideId={currentSlide.id}
          variant={currentSlide.cardVariant}
          categoryLabel={currentSlide.categoryLabel}
          title={currentSlide.title}
          subtitle={currentSlide.subtitle}
          quizHook={currentSlide.quizHook}
          actionLabel={currentSlide.actionLabel}
          isFullPage={isFullPage}
          onAction={
            currentSlide.actionTarget
              ? () => handleTriggerSlideAction(currentSlide.actionTarget!)
              : undefined
          }
          onNextSlide={slides.length > 1 ? goNext : undefined}
          onAnswerStateChange={setIsQuizAnswered}
        />
      );
    }

    if (hasMediaError || !currentSlide.mediaSrc) {
      return (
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
      );
    }

    if (isCurrentVideo) {
      return (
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
      );
    }

    return (
      <img
        key={currentSlide.id}
        src={currentSlide.mediaSrc}
        alt={currentSlide.mediaAlt || currentSlide.title}
        referrerPolicy="no-referrer"
        onError={() => markMediaFailed(currentSlide.id)}
        className={`w-full h-full ${fitClass} transition-opacity duration-200`}
      />
    );
  };

  const renderProgressFill = (fullPageMode: boolean) => {
    if (!isEffectivelyPaused && !isCurrentVideo) {
      return (
        <div
          key={`${currentSlide.id}-${progressCycleKey}`}
          className={`h-full origin-left animate-slide-progress ${
            fullPageMode ? 'bg-[#4ADE80]/80' : 'bg-[#14533C]'
          }`}
          style={{
            animationDuration: `${Math.max(3, currentSlide.durationSec)}s`,
          }}
        />
      );
    }
    return (
      <div
        className={`h-full transition-transform duration-200 origin-left ${
          fullPageMode ? 'bg-[#4ADE80]/55' : 'bg-[#14533C]/45'
        }`}
        style={{
          transform: `scaleX(${(currentIndex + 1) / slides.length})`,
        }}
      />
    );
  };

  const fullPageOverlay =
    isFullPage && typeof document !== 'undefined'
      ? createPortal(
          <section
            aria-label="全螢幕衛教幻燈片輪播"
            aria-roledescription="carousel"
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-[9999] w-screen h-[100dvh] bg-[#0B0F0E] overflow-hidden select-none"
          >
            {/* 100% Full-Viewport Edge-to-Edge Stage (Zero Permanent Top/Bottom Bars) */}
            <div
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
              onClick={handleFullPageStageClick}
              className={`relative w-full h-full overflow-hidden ${
                currentSlide.kind === 'builtin-card'
                  ? 'bg-[#FAF8F4]'
                  : 'bg-[#0B0F0E]'
              }`}
            >
              {renderSlideMedia()}
            </div>

            {/* Whisper-Thin Progress Indicator Overlaid at Top Edge (Takes 0px Layout Height) */}
            <div
              className="pointer-events-none absolute inset-x-0 top-0 z-30 h-[3px] bg-white/10 overflow-hidden"
              aria-hidden="true"
            >
              {renderProgressFill(true)}
            </div>

            {/* Brief Auto-Disappearing Entry Hint */}
            {showFullPageHint && !showFullPageControls && (
              <div
                role="status"
                className="pointer-events-none absolute bottom-6 left-1/2 -translate-x-1/2 z-20 px-4 py-2 rounded-full bg-[#111614]/80 text-white/95 text-xs sm:text-sm font-medium backdrop-blur-xs shadow-lg whitespace-nowrap"
              >
                輕觸畫面可顯示控制列或返回 · 左右滑動切換
              </div>
            )}

            {/* Tap-to-Reveal Translucent Overlay Controls (Auto-Hide after 4s) */}
            {showFullPageControls && (
              <>
                <div
                  onClick={scheduleControlsAutoHide}
                  className="absolute inset-x-0 top-0 z-20 px-4 sm:px-6 pt-3.5 pb-8 bg-gradient-to-b from-[#0B0F0E]/92 via-[#0B0F0E]/65 to-transparent text-white flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs text-white/75 truncate">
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
                      onClick={(e) => {
                        e.stopPropagation();
                        clearControlsTimer();
                        setShowFullPageControls(false);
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
                        exitFullPage();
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
                        goPrev();
                        scheduleControlsAutoHide();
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
                        goNext();
                        scheduleControlsAutoHide();
                      }}
                      aria-label="下一張衛教幻燈片"
                      className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 z-20 min-h-[48px] min-w-[48px] items-center justify-center rounded-full bg-[#161B19]/75 text-white hover:bg-[#161B19]/95 transition-colors cursor-pointer"
                    >
                      <ChevronRight className="w-6 h-6" aria-hidden="true" />
                    </button>
                  </>
                )}

                <div
                  onClick={scheduleControlsAutoHide}
                  className="absolute inset-x-0 bottom-0 z-20 pt-8 bg-gradient-to-t from-[#0B0F0E]/95 via-[#0B0F0E]/75 to-transparent"
                >
                  <KioskSlideshowControls
                    slides={slides}
                    currentSlide={currentSlide}
                    currentIndex={currentIndex}
                    isFullPage
                    isPlaying={isPlaying}
                    isMuted={isMuted}
                    hasMediaError={hasMediaError}
                    onPrev={goPrev}
                    onNext={goNext}
                    onSelectIndex={goToIndex}
                    onTogglePlay={() => setIsPlaying((prev) => !prev)}
                    onToggleMute={() => setIsMuted((prev) => !prev)}
                    onEnterFullPage={enterFullPage}
                    onExitFullPage={exitFullPage}
                    onTriggerAction={handleTriggerSlideAction}
                    onOpenMediaManager={onOpenMediaManager}
                  />
                </div>
              </>
            )}
          </section>,
          document.body
        )
      : null;

  return (
    <>
      <section
        aria-label="候藥衛教輪播看板"
        aria-roledescription="carousel"
        className="rounded-2xl bg-white border border-[#E6E4DE] overflow-hidden"
      >
        {/* Slim Auto-Advance Indicator Bar at Top */}
        <div
          className="h-1 w-full overflow-hidden shrink-0 bg-[#EFECE6]"
          aria-hidden="true"
        >
          {renderProgressFill(false)}
        </div>

        {/* Inline Visual Stage — Clean Unobstructed Image (Zero Overlaid Scrim) */}
        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onClick={handleInlineStageClick}
          className={`relative w-full aspect-[16/10] sm:aspect-[16/9] max-h-[380px] sm:max-h-[440px] lg:max-h-[480px] overflow-hidden select-none ${
            currentSlide.kind === 'builtin-card'
              ? 'bg-[#F5F7F4]'
              : currentSlide.kind === 'image'
                ? currentSlide.isBuiltin
                  ? 'bg-[#FAF9F6] cursor-zoom-in'
                  : 'bg-[#141A18] cursor-zoom-in'
                : 'bg-[#141A18]'
          }`}
        >
          {!isFullPage && renderSlideMedia()}

          {/* Side Prev / Next Touch Controls */}
          {slides.length > 1 && (
            <>
              <button
                type="button"
                onClick={goPrev}
                aria-label="上一張衛教幻燈片"
                className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 min-h-[46px] min-w-[46px] items-center justify-center rounded-full bg-[#161B19]/55 text-white hover:bg-[#161B19]/80 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="下一張衛教幻燈片"
                className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 min-h-[46px] min-w-[46px] items-center justify-center rounded-full bg-[#161B19]/55 text-white hover:bg-[#161B19]/80 transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" aria-hidden="true" />
              </button>
            </>
          )}
        </div>

        {/* Clean Below-Image Caption & Action Row (Never Covers Poster Text) */}
        {currentSlide.kind !== 'builtin-card' && (
          <div className="px-4 sm:px-5 py-2.5 bg-[#FAF9F6] border-b border-[#EFECE6] flex flex-wrap items-center justify-between gap-2.5">
            <div className="min-w-0 flex items-baseline gap-2 flex-wrap">
              <span className="text-xs font-semibold text-[#14533C] whitespace-nowrap">
                {currentSlide.categoryLabel}
                {isCurrentVideo ? ' · 播畢切換' : ''}
              </span>
              <span aria-hidden="true" className="text-[#C8C5BC]">
                ·
              </span>
              <h2 className="font-serif text-sm sm:text-base font-semibold text-[#161B19] truncate">
                {currentSlide.title}
              </h2>
            </div>

            {currentSlide.actionLabel && currentSlide.actionTarget && (
              <button
                type="button"
                onClick={() => handleTriggerSlideAction(currentSlide.actionTarget!)}
                className="min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-semibold text-[#14533C] hover:bg-[#EDF5F1] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{currentSlide.actionLabel}</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
            )}
          </div>
        )}

        {/* Inline Bottom Control Bar */}
        <KioskSlideshowControls
          slides={slides}
          currentSlide={currentSlide}
          currentIndex={currentIndex}
          isFullPage={false}
          isPlaying={isPlaying}
          isMuted={isMuted}
          hasMediaError={hasMediaError}
          onPrev={goPrev}
          onNext={goNext}
          onSelectIndex={goToIndex}
          onTogglePlay={() => setIsPlaying((prev) => !prev)}
          onToggleMute={() => setIsMuted((prev) => !prev)}
          onEnterFullPage={enterFullPage}
          onExitFullPage={exitFullPage}
          onTriggerAction={handleTriggerSlideAction}
          onOpenMediaManager={onOpenMediaManager}
        />
      </section>

      {fullPageOverlay}
    </>
  );
}
