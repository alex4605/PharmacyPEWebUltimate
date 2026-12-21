import { useEffect, useRef, useState, type ReactNode } from 'react';

interface LongPressButtonProps {
  onTrigger: () => void;
  durationMs?: number;
  hintText?: string;
  className?: string;
  children: ReactNode;
  ariaLabel?: string;
}

export function LongPressButton({
  onTrigger,
  durationMs = 1500,
  hintText = '長按 1.5 秒開啟',
  className = '',
  children,
  ariaLabel,
}: LongPressButtonProps) {
  const [progress, setProgress] = useState(0);
  const [showHint, setShowHint] = useState(false);

  const pressingRef = useRef(false);
  const triggeredRef = useRef(false);
  const startTimeRef = useRef(0);
  const rafRef = useRef<number | null>(null);
  const hintTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearAnimation = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearAnimation();
      if (hintTimerRef.current !== null) {
        clearTimeout(hintTimerRef.current);
      }
    };
  }, []);

  const flashHint = () => {
    setShowHint(true);
    if (hintTimerRef.current !== null) {
      clearTimeout(hintTimerRef.current);
    }
    hintTimerRef.current = setTimeout(() => {
      setShowHint(false);
    }, 2200);
  };

  const startPress = () => {
    if (pressingRef.current) return;
    pressingRef.current = true;
    triggeredRef.current = false;
    startTimeRef.current = performance.now();
    setShowHint(false);

    const step = (now: number) => {
      if (!pressingRef.current) return;
      const elapsed = now - startTimeRef.current;
      const ratio = Math.min(elapsed / durationMs, 1);
      setProgress(ratio);

      if (ratio >= 1) {
        pressingRef.current = false;
        triggeredRef.current = true;
        clearAnimation();
        setProgress(0);
        onTrigger();
        return;
      }

      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
  };

  const endPress = (releasedEarly: boolean) => {
    if (!pressingRef.current) return;
    pressingRef.current = false;
    clearAnimation();
    setProgress(0);

    if (releasedEarly && !triggeredRef.current) {
      flashHint();
    }
  };

  return (
    <span className="relative inline-flex items-center">
      <button
        type="button"
        aria-label={ariaLabel}
        onPointerDown={(e) => {
          if (e.pointerType === 'mouse' && e.button !== 0) return;
          startPress();
        }}
        onPointerUp={() => endPress(true)}
        onPointerLeave={() => endPress(false)}
        onPointerCancel={() => endPress(false)}
        onContextMenu={(e) => e.preventDefault()}
        onKeyDown={(e) => {
          if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) {
            e.preventDefault();
            startPress();
          }
        }}
        onKeyUp={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            endPress(true);
          }
        }}
        className={`relative overflow-hidden select-none touch-none ${className}`}
      >
        {progress > 0 && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 bg-[#14533C]/15"
            style={{ width: `${Math.round(progress * 100)}%` }}
          />
        )}
        <span className="relative z-10 inline-flex items-center gap-1.5">
          {children}
        </span>
      </button>

      {showHint && (
        <span
          role="status"
          className="pointer-events-none absolute -top-9 right-0 whitespace-nowrap rounded-md bg-[#161B19] px-2.5 py-1 text-xs font-medium text-white shadow-sm z-20"
        >
          {hintText}
        </span>
      )}
    </span>
  );
}
