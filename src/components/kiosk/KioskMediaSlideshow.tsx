import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Film,
  FolderPlus,
  Image as ImageIcon,
  Maximize2,
  Pause,
  Play,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type {
  KioskSlideActionTarget,
  KioskSlideshowSettings,
  ResolvedKioskSlide,
} from '../../types/kioskMedia';
import { useModalOverlay } from '../../hooks/useModalOverlay';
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
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [failedMediaIds, setFailedMediaIds] = useState<Record<string, boolean>>({});
  const [progressCycleKey, setProgressCycleKey] = useState(0);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const lightboxVideoRef = useRef<HTMLVideoElement | null>(null);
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

  const closeLightbox = useCallback(() => {
    setIsLightboxOpen(false);
  }, []);

  useModalOverlay(isLightboxOpen, closeLightbox);

  const isEffectivelyPaused =
    !isPlaying || isPausedByOverlay || isLightboxOpen || slides.length <= 1;

  // Auto-advance timer for image & built-in card slides (videos advance on `ended` event)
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

  // Sync HTML5 video play/pause & mute state cleanly across slides and modals
  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl || !currentSlide || currentSlide.kind !== 'video') return;

    videoEl.muted = isMuted;

    if (!isPlaying || isPausedByOverlay || isLightboxOpen) {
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
  }, [currentSlide, isPlaying, isPausedByOverlay, isLightboxOpen, isMuted]);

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
    currentSlide.fit === 'cover' ? 'object-cover' : 'object-contain';

  const formattedIndex = String(currentIndex + 1).padStart(2, '0');
  const formattedTotal = String(slides.length).padStart(2, '0');

  return (
    <section
      aria-label="候藥衛教輪播看板"
      aria-roledescription="carousel"
      className="rounded-2xl bg-white border border-[#E6E4DE] overflow-hidden"
    >
      {/* Main Visual Stage */}
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className={`relative w-full aspect-[16/10] sm:aspect-[16/9] max-h-[360px] sm:max-h-[420px] lg:max-h-[460px] overflow-hidden select-none ${
          currentSlide.kind === 'builtin-card' ? 'bg-[#FAF8F4]' : 'bg-[#141A18]'
        }`}
      >
        {currentSlide.kind === 'builtin-card' && currentSlide.cardVariant ? (
          <KioskBuiltinSlideCard
            variant={currentSlide.cardVariant}
            categoryLabel={currentSlide.categoryLabel}
            title={currentSlide.title}
            subtitle={currentSlide.subtitle}
            actionLabel={currentSlide.actionLabel}
            onAction={
              currentSlide.actionTarget
                ? () => onSlideAction(currentSlide.actionTarget!)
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
            autoPlay={isPlaying && !isPausedByOverlay && !isLightboxOpen}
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

        {/* Measured Contrast Scrim & Editorial Caption for Image / Video Slides */}
        {currentSlide.kind !== 'builtin-card' && (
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
                  onClick={() => onSlideAction(currentSlide.actionTarget!)}
                  className="pointer-events-auto min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold bg-white text-[#14533C] rounded-lg hover:bg-[#EDF5F1] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>{currentSlide.actionLabel}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Subtle Prev / Next Side Touch Controls (Visible when >1 slides) */}
        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="上一張衛教幻燈片"
              className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-[#161B19]/55 text-white hover:bg-[#161B19]/80 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="下一張衛教幻燈片"
              className="hidden sm:flex absolute right-3 top-1/2 -translate-y-1/2 min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-[#161B19]/55 text-white hover:bg-[#161B19]/80 transition-colors cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      {/* Slim Auto-Advance Indicator Bar */}
      <div className="h-1 w-full bg-[#EFECE6] overflow-hidden" aria-hidden="true">
        {!isEffectivelyPaused && !isCurrentVideo ? (
          <div
            key={`${currentSlide.id}-${progressCycleKey}`}
            className="h-full bg-[#14533C] origin-left animate-slide-progress"
            style={{
              animationDuration: `${Math.max(3, currentSlide.durationSec)}s`,
            }}
          />
        ) : (
          <div
            className="h-full bg-[#14533C]/45 transition-transform duration-200 origin-left"
            style={{
              transform: `scaleX(${(currentIndex + 1) / slides.length})`,
            }}
          />
        )}
      </div>

      {/* Clean Single-Row Control Bar (Touch-Friendly & Large-Text Safe) */}
      <div className="px-4 sm:px-5 py-2.5 bg-white flex flex-wrap items-center justify-between gap-2.5">
        {/* Left: Playback Navigation + Slide Stepper */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {slides.length > 1 && (
            <>
              <button
                type="button"
                onClick={goPrev}
                aria-label="上一張"
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg border border-[#E6E4DE] text-[#161B19] hover:border-[#14533C] hover:text-[#14533C] transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setIsPlaying((prev) => !prev)}
                aria-pressed={!isPlaying}
                className="min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium rounded-lg border border-[#E6E4DE] text-[#161B19] hover:border-[#14533C] transition-colors whitespace-nowrap cursor-pointer"
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-3.5 h-3.5 text-[#14533C] shrink-0" aria-hidden="true" />
                    <span>輪播中</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 text-[#14533C] shrink-0" aria-hidden="true" />
                    <span>已暫停</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="下一張"
                className="min-h-[44px] min-w-[44px] inline-flex items-center justify-center rounded-lg border border-[#E6E4DE] text-[#161B19] hover:border-[#14533C] hover:text-[#14533C] transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </>
          )}

          <span className="font-mono text-xs sm:text-sm font-medium tabular-nums text-[#525C58] px-1.5 whitespace-nowrap">
            {formattedIndex} / {formattedTotal}
          </span>

          {slides.length > 1 && slides.length <= 10 && (
            <div className="hidden md:flex items-center gap-1 pl-1" role="tablist" aria-label="切換幻燈片">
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
                          ? 'w-6 bg-[#14533C]'
                          : 'w-2 bg-[#D3D0C8] hover:bg-[#9BA39F]'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Right: Video Audio Toggle, Fullscreen View, and Staff Media Manager Entry */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          {isCurrentVideo && !hasMediaError && (
            <button
              type="button"
              onClick={() => setIsMuted((prev) => !prev)}
              aria-pressed={!isMuted}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium rounded-lg border border-[#E6E4DE] text-[#161B19] hover:border-[#14533C] transition-colors whitespace-nowrap cursor-pointer"
            >
              {isMuted ? (
                <>
                  <VolumeX className="w-4 h-4 text-[#525C58] shrink-0" aria-hidden="true" />
                  <span>開啟聲音</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4 text-[#14533C] shrink-0" aria-hidden="true" />
                  <span>聲音開</span>
                </>
              )}
            </button>
          )}

          {currentSlide.kind !== 'builtin-card' && !hasMediaError && (
            <button
              type="button"
              onClick={() => setIsLightboxOpen(true)}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium rounded-lg border border-[#E6E4DE] text-[#161B19] hover:border-[#14533C] transition-colors whitespace-nowrap cursor-pointer"
            >
              <Maximize2 className="w-4 h-4 text-[#14533C] shrink-0" aria-hidden="true" />
              <span>放大看</span>
            </button>
          )}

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
        </div>
      </div>

      {/* Fullscreen Lightbox for Patients to Inspect Posters or Watch Short Videos Clearly */}
      {isLightboxOpen && currentSlide.kind !== 'builtin-card' && currentSlide.mediaSrc && (
        <div
          className="fixed inset-0 z-50 bg-[#0E1311]/92 backdrop-blur-xs flex flex-col justify-between p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={`放大檢視：${currentSlide.title}`}
          onClick={(e) => {
            if (e.target === e.currentTarget) closeLightbox();
          }}
        >
          <div className="flex items-center justify-between gap-4 text-white">
            <div className="min-w-0">
              <p className="text-xs text-white/75">
                {currentSlide.categoryLabel} · {formattedIndex} / {formattedTotal}
              </p>
              <h3 className="font-serif text-lg sm:text-xl font-semibold truncate">
                {currentSlide.title}
              </h3>
            </div>
            <button
              type="button"
              onClick={closeLightbox}
              className="min-h-[46px] inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold bg-white/15 hover:bg-white/25 text-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <X className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>關閉放大</span>
            </button>
          </div>

          <div
            className="flex-1 min-h-0 flex items-center justify-center my-4"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            {isCurrentVideo ? (
              <video
                ref={lightboxVideoRef}
                key={`lb-${currentSlide.id}`}
                src={currentSlide.mediaSrc}
                controls
                autoPlay
                playsInline
                muted={isMuted}
                className="max-w-full max-h-full rounded-xl bg-black"
              />
            ) : (
              <img
                src={currentSlide.mediaSrc}
                alt={currentSlide.mediaAlt || currentSlide.title}
                referrerPolicy="no-referrer"
                className="max-w-full max-h-full object-contain rounded-xl"
              />
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 text-white">
            <p className="text-xs sm:text-sm text-white/80 max-w-2xl">
              {currentSlide.subtitle || '可左右滑動或點擊按鈕切換下一則衛教內容'}
            </p>
            {slides.length > 1 && (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={goPrev}
                  className="min-h-[46px] inline-flex items-center gap-1 px-4 py-2 text-sm font-medium bg-white/15 hover:bg-white/25 rounded-lg transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  <span>上一張</span>
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  className="min-h-[46px] inline-flex items-center gap-1 px-4 py-2 text-sm font-medium bg-white/15 hover:bg-white/25 rounded-lg transition-colors cursor-pointer"
                >
                  <span>下一張</span>
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
