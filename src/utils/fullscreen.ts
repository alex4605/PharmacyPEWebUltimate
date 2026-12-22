interface FullscreenDocElement extends HTMLElement {
  webkitRequestFullscreen?: () => Promise<void> | void;
}

interface FullscreenDocument extends Document {
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
}

export function getNativeFullscreenElement(): Element | null {
  if (typeof document === 'undefined') return null;
  const doc = document as FullscreenDocument;
  return doc.fullscreenElement ?? doc.webkitFullscreenElement ?? null;
}

export function requestNativeFullscreen(): void {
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

export function exitNativeFullscreen(): void {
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
