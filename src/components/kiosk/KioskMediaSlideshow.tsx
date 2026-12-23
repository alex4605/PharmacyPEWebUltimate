import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Film,
  FolderPlus,
  Image as ImageIcon,
  Pause,
  Play,
} from 'lucide-react';
import type {
  KioskSlideActionTarget,
  KioskSlideshowSettings,
  ResolvedKioskSlide,
} from '../../types/kioskMedia';
import { useKioskSlideshowController } from '../../hooks/useKioskSlideshowController';
import { KioskQuizHookSlide } from './KioskQuizHookSlide';
import { KioskSlideshowControls } from './KioskSlideshowControls';
import { KioskFullPageSlideshow } from './KioskFullPageSlideshow';

interface KioskMediaSlideshowProps {
  slides: ResolvedKioskSlide[];
  settings: KioskSlideshowSettings;
  isPausedByOverlay: boolean;
  onSlideAction: (target: KioskSlideActionTarget) => void;
  onCycleComplete?: () => void;
  onToggleShuffle: () => void;
  onOpenMediaManager: () => void;
}

export function KioskMediaSlideshow({
  slides,
  settings,
  isPausedByOverlay,
  onSlideAction,
  onCycleComplete,
  onToggleShuffle,
  onOpenMediaManager,
}: KioskMediaSlideshowProps) {
  const {
    currentSlide,
    currentIndex,
    isPlaying,
    isMuted,
    isFullPage,
    showFullPageControls,
    showFullPageHint,
    isQuizAnswered,
    isEffectivelyPaused,
    activeSlideDurationSec,
    quizAnsweredResumeSec,
    hasMediaError,
    progressCycleKey,
    quizPosition,
    nextQuizSlideIndex,
    videoRef,
    setIsQuizAnswered,
    goNext,
    goPrev,
    goToIndex,
    enterFullPage,
    exitFullPage,
    scheduleControlsAutoHide,
    hideFullPageControls,
    handleTouchStart,
    handleTouchEnd,
    handleFullPageStageClick,
    handleInlineStageClick,
    markMediaFailed,
    handleTriggerSlideAction,
    togglePlay,
    toggleMute,
  } = useKioskSlideshowController({
    slides,
    settings,
    isPausedByOverlay,
    onSlideAction,
    onCycleComplete,
  });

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
  const fitClass =
    currentSlide.fit === 'cover' && !isFullPage ? 'object-cover' : 'object-contain';

  const renderSlideMedia = () => {
    if (currentSlide.kind === 'builtin-card' && currentSlide.quizHook) {
      return (
        <KioskQuizHookSlide
          slideId={currentSlide.id}
          resetKey={`${currentSlide.id}-${currentIndex}-${progressCycleKey}`}
          categoryLabel={currentSlide.categoryLabel}
          quizHook={currentSlide.quizHook}
          quizPosition={quizPosition}
          actionLabel={currentSlide.actionLabel}
          isFullPage={isFullPage}
          idleDurationSec={!isEffectivelyPaused ? Math.max(3, currentSlide.durationSec) : undefined}
          autoAdvanceSec={!isEffectivelyPaused ? quizAnsweredResumeSec : undefined}
          onAction={
            currentSlide.actionTarget
              ? () => handleTriggerSlideAction(currentSlide.actionTarget!)
              : undefined
          }
          onNextSlide={slides.length > 1 ? goNext : undefined}
          onNextQuizSlide={
            nextQuizSlideIndex !== null ? () => goToIndex(nextQuizSlideIndex) : undefined
          }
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
          key={`${currentSlide.id}-${currentIndex}-${progressCycleKey}-${isQuizAnswered ? 'answered' : 'open'}`}
          className={`h-full origin-left animate-slide-progress ${
            fullPageMode ? 'bg-[#4ADE80]/80' : 'bg-[#14533C]'
          }`}
          style={{ animationDuration: `${activeSlideDurationSec}s` }}
        />
      );
    }
    return (
      <div
        className={`h-full transition-transform duration-200 origin-left ${
          fullPageMode ? 'bg-[#4ADE80]/55' : 'bg-[#14533C]/45'
        }`}
        style={{ transform: `scaleX(${(currentIndex + 1) / slides.length})` }}
      />
    );
  };

  const stageBgClass =
    currentSlide.kind === 'builtin-card'
      ? 'bg-[#F5F7F4]'
      : currentSlide.kind === 'image'
        ? currentSlide.isBuiltin
          ? 'bg-[#FAF9F6] cursor-zoom-in'
          : 'bg-[#141A18] cursor-zoom-in'
        : 'bg-[#141A18]';

  return (
    <>
      <section
        aria-label="候藥衛教輪播看板"
        aria-roledescription="carousel"
        className="rounded-2xl bg-white border border-[#E6E4DE] overflow-hidden"
      >
        <div className="h-1 w-full overflow-hidden shrink-0 bg-[#EFECE6]" aria-hidden="true">
          {renderProgressFill(false)}
        </div>

        <div
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onClick={handleInlineStageClick}
          className={`relative w-full aspect-[16/10] sm:aspect-[16/9] max-h-[380px] sm:max-h-[440px] lg:max-h-[480px] overflow-hidden select-none ${stageBgClass}`}
        >
          {!isFullPage && renderSlideMedia()}

          {slides.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  togglePlay();
                }}
                aria-pressed={!isPlaying}
                aria-label={isPlaying ? '暫停自動輪播' : '已暫停，點擊繼續輪播'}
                className={`absolute left-3 top-3 z-20 min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-lg border backdrop-blur-xs shadow-sm transition-colors whitespace-nowrap cursor-pointer ${
                  isPlaying
                    ? 'bg-[#161B19]/70 hover:bg-[#161B19]/88 text-white border-white/15'
                    : 'bg-[#14533C] hover:bg-[#0F3F2D] text-white border-white/25'
                }`}
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-3.5 h-3.5 text-[#4ADE80] shrink-0" aria-hidden="true" />
                    <span>暫停</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 text-[#4ADE80] shrink-0" aria-hidden="true" />
                    <span>已暫停 · 繼續</span>
                  </>
                )}
              </button>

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

        <KioskSlideshowControls
          slides={slides}
          currentSlide={currentSlide}
          currentIndex={currentIndex}
          isFullPage={false}
          isShuffled={settings.shuffleSlides}
          isMuted={isMuted}
          hasMediaError={hasMediaError}
          onPrev={goPrev}
          onNext={goNext}
          onSelectIndex={goToIndex}
          onToggleShuffle={() => {
            onToggleShuffle();
            goToIndex(0);
          }}
          onToggleMute={toggleMute}
          onEnterFullPage={enterFullPage}
          onExitFullPage={exitFullPage}
          onTriggerAction={handleTriggerSlideAction}
          onOpenMediaManager={onOpenMediaManager}
        />
      </section>

      {isFullPage && (
        <KioskFullPageSlideshow
          slides={slides}
          currentSlide={currentSlide}
          currentIndex={currentIndex}
          isPlaying={isPlaying}
          isShuffled={settings.shuffleSlides}
          isMuted={isMuted}
          hasMediaError={hasMediaError}
          showControls={showFullPageControls}
          showHint={showFullPageHint}
          mediaContent={renderSlideMedia()}
          progressFill={renderProgressFill(true)}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onStageClick={handleFullPageStageClick}
          onScheduleControlsAutoHide={scheduleControlsAutoHide}
          onHideControls={hideFullPageControls}
          onPrev={goPrev}
          onNext={goNext}
          onSelectIndex={goToIndex}
          onTogglePlay={togglePlay}
          onToggleShuffle={() => {
            onToggleShuffle();
            goToIndex(0);
          }}
          onToggleMute={toggleMute}
          onEnterFullPage={enterFullPage}
          onExitFullPage={exitFullPage}
          onTriggerAction={handleTriggerSlideAction}
          onOpenMediaManager={onOpenMediaManager}
        />
      )}
    </>
  );
}
