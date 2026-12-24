import { useEffect, useRef } from 'react';

/** 由 iframe 等獨立視窗轉發的操作訊號（iframe 內的事件不會冒泡到主視窗） */
const FORWARDED_ACTIVITY_EVENT = 'kiosk-forwarded-activity';

const ACTIVITY_EVENTS = [
  'pointerdown',
  'keydown',
  'wheel',
  'touchstart',
  FORWARDED_ACTIVITY_EVENT,
] as const;

/** 將同源子視窗內的操作轉發給主視窗的閒置計時；含 input 以涵蓋手寫與語音輸入 */
export function forwardActivityFrom(childWindow: Window): void {
  const forward = () => window.dispatchEvent(new Event(FORWARDED_ACTIVITY_EVENT));
  for (const type of ['pointerdown', 'keydown', 'wheel', 'touchstart', 'input']) {
    childWindow.addEventListener(type, forward, { passive: true, capture: true });
  }
}

/**
 * Calls `onIdle` once after `idleMs` with no user input while `enabled`.
 * Intended for shared waiting-room tablets: hands the next patient a fresh
 * title screen instead of the previous player's game.
 */
export function useIdleReturn(enabled: boolean, idleMs: number, onIdle: () => void): void {
  const onIdleRef = useRef(onIdle);
  onIdleRef.current = onIdle;

  useEffect(() => {
    if (!enabled) return;

    let timeoutId = window.setTimeout(() => onIdleRef.current(), idleMs);
    const reset = () => {
      window.clearTimeout(timeoutId);
      timeoutId = window.setTimeout(() => onIdleRef.current(), idleMs);
    };

    ACTIVITY_EVENTS.forEach((type) => window.addEventListener(type, reset, { passive: true }));
    return () => {
      window.clearTimeout(timeoutId);
      ACTIVITY_EVENTS.forEach((type) => window.removeEventListener(type, reset));
    };
  }, [enabled, idleMs]);
}
