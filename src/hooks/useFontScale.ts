import { useCallback, useEffect, useState } from 'react';

export type FontScale = 'standard' | 'large';

export const FONT_SCALE_STORAGE_KEY = 'pharmacy_handbook_font_scale';

function readInitialFontScale(): FontScale {
  try {
    return window.localStorage.getItem(FONT_SCALE_STORAGE_KEY) === 'large'
      ? 'large'
      : 'standard';
  } catch {
    return 'standard';
  }
}

export function useFontScale() {
  const [fontScale, setFontScale] = useState<FontScale>(readInitialFontScale);

  useEffect(() => {
    const root = document.documentElement;
    if (fontScale === 'large') {
      root.dataset.fontScale = 'large';
    } else {
      delete root.dataset.fontScale;
    }
    try {
      window.localStorage.setItem(FONT_SCALE_STORAGE_KEY, fontScale);
    } catch {
      // Ignore storage errors in private browsing or restricted iframes
    }
  }, [fontScale]);

  const toggleFontScale = useCallback(() => {
    setFontScale((prev) => (prev === 'large' ? 'standard' : 'large'));
  }, []);

  return {
    fontScale,
    isLargeText: fontScale === 'large',
    toggleFontScale,
  };
}
