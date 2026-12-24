import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  KioskSlideActionTarget,
  KioskSlideshowSettings,
  ResolvedKioskSlide,
} from '../types/kioskMedia';
import { useModalOverlay } from './useModalOverlay';
import { useIdleReturn } from '../games/pharmacy/hooks/useIdleReturn';
import {
  exitNativeFullscreen,
  getNativeFullscreenElement,
  requestNativeFullscreen,
} from '../utils/fullscreen';

const SWIPE_THRESHOLD_PX = 42;
const AUTO_FULLPAGE_IDLE_MS = 45 * 1000;
const FULLPAGE_CONTROLS_HIDE_MS = 4000;
const FULLPAGE_HINT_HIDE_MS = 2600;
const QUIZ_ANSWERED_RESUME_SEC = 20;
const VIDEO_STALL_CHECK_MS = 5000;
const VIDEO_STALL_CHECKS_BEFORE_SKIP = 3;

interface UseKioskSlideshowControllerParams {
  slides: ResolvedKioskSlide[];
  settings: KioskSlideshowSettings;
  isPausedByOverlay: boolean;
  onSlideAction: (target: KioskSlideActionTarget) => void;
  onCycleComplete?: () => void;
}

/**
 * 統一管理候藥衛教輪播的播放排程、全螢幕與手勢切換、快問快答續播計時與影片控制，
 * 讓 KioskMediaSlideshow 保持純粹的畫面排版與事件分派。
 */
export function useKioskSlideshowController({
  slides,
  settings,
  isPausedByOverlay,
  onSlideAction,
  onCycleComplete,
}: UseKioskSlideshowControllerParams) {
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
  }, [currentSlide?.id, currentIndex, progressCycleKey]);

  // Preload upcoming image slide so counter tablet transitions stay flicker-free
  useEffect(() => {
    if (slides.length <= 1) return;
    const nextSlide = slides[(currentIndex + 1) % slides.length];
    if (nextSlide?.kind !== 'image' || !nextSlide.mediaSrc) return;
    const img = new Image();
    img.src = nextSlide.mediaSrc;
  }, [slides, currentIndex]);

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

  const hideFullPageControls = useCallback(() => {
    clearControlsTimer();
    setShowFullPageControls(false);
  }, [clearControlsTimer]);

  useEffect(() => {
    return () => {
      clearControlsTimer();
      clearHintTimer();
    };
  }, [clearControlsTimer, clearHintTimer]);

  const goNext = useCallback(() => {
    if (slides.length <= 1) return;
    const isWrapping = currentIndex + 1 >= slides.length;
    setCurrentIndex(isWrapping ? 0 : currentIndex + 1);
    setProgressCycleKey((prev) => prev + 1);
    if (isWrapping) {
      // 每輪重試曾載入失敗的媒體，短暫斷網後可自行恢復
      setFailedMediaIds({});
      onCycleComplete?.();
    }
  }, [slides.length, currentIndex, onCycleComplete]);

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
    !isPlaying || isPausedByOverlay || slides.length <= 1;

  const activeSlideDurationSec = currentSlide
    ? isQuizAnswered
      ? QUIZ_ANSWERED_RESUME_SEC
      : Math.max(3, currentSlide.durationSec)
    : 60;

  useEffect(() => {
    if (!currentSlide || isEffectivelyPaused) return;
    if (currentSlide.kind === 'video' && !failedMediaIds[currentSlide.id]) {
      return;
    }

    const timer = window.setTimeout(() => {
      goNext();
    }, activeSlideDurationSec * 1000);

    return () => window.clearTimeout(timer);
  }, [
    currentSlide,
    isEffectivelyPaused,
    activeSlideDurationSec,
    isQuizAnswered,
    failedMediaIds,
    goNext,
    progressCycleKey,
  ]);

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

  // 短片卡住（斷網或解碼停滯，不一定會觸發 error）超過 15 秒就跳下一張
  useEffect(() => {
    if (currentSlide?.kind !== 'video' || isEffectivelyPaused) return;
    let lastTime = -1;
    let stalledChecks = 0;
    const intervalId = window.setInterval(() => {
      const videoEl = videoRef.current;
      if (!videoEl || document.hidden) return;
      stalledChecks = videoEl.currentTime === lastTime ? stalledChecks + 1 : 0;
      lastTime = videoEl.currentTime;
      if (stalledChecks >= VIDEO_STALL_CHECKS_BEFORE_SKIP) goNext();
    }, VIDEO_STALL_CHECK_MS);
    return () => window.clearInterval(intervalId);
  }, [currentSlide, isEffectivelyPaused, goNext, progressCycleKey]);

  const handleTouchStart = useCallback((e: React.TouchEvent<HTMLDivElement>) => {
    const touch = e.touches[0];
    if (!touch) return;
    justSwipedRef.current = false;
    touchStartXRef.current = touch.clientX;
    touchStartYRef.current = touch.clientY;
  }, []);

  const handleTouchEnd = useCallback(
    (e: React.TouchEvent<HTMLDivElement>) => {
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
    },
    [goNext, goPrev]
  );

  const handleFullPageStageClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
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
        if (next) scheduleControlsAutoHide();
        else clearControlsTimer();
        return next;
      });
    },
    [clearControlsTimer, clearHintTimer, scheduleControlsAutoHide]
  );

  const handleInlineStageClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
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
    },
    [currentSlide, enterFullPage]
  );

  const markMediaFailed = useCallback((slideId: string) => {
    setFailedMediaIds((prev) => ({ ...prev, [slideId]: true }));
  }, []);

  const handleTriggerSlideAction = useCallback(
    (target: KioskSlideActionTarget) => {
      if (isFullPage) exitFullPage();
      onSlideAction(target);
    },
    [isFullPage, exitFullPage, onSlideAction]
  );

  const togglePlay = useCallback(() => {
    setIsPlaying((prev) => !prev);
  }, []);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => !prev);
  }, []);

  const { quizPosition, nextQuizSlideIndex } = useMemo(() => {
    const indices: number[] = [];
    slides.forEach((slide, idx) => {
      if (slide.kind === 'builtin-card' && slide.quizHook) {
        indices.push(idx);
      }
    });
    const order = indices.indexOf(currentIndex);
    return {
      quizPosition:
        order !== -1 ? { current: order + 1, total: indices.length } : undefined,
      nextQuizSlideIndex:
        indices.length > 1 && order !== -1
          ? indices[(order + 1) % indices.length]
          : null,
    };
  }, [slides, currentIndex]);

  return {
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
    quizAnsweredResumeSec: QUIZ_ANSWERED_RESUME_SEC,
    hasMediaError: currentSlide ? Boolean(failedMediaIds[currentSlide.id]) : false,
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
  };
}
