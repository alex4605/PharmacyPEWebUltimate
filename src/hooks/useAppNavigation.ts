import { useCallback, useEffect, useRef, useState } from 'react';
import { EMS_ARTICLES } from '../data/emsArticles';

export type ActiveView = 'handbook' | 'counter' | 'game' | 'dispatch';

function resolveViewFromHash(hash: string): ActiveView {
  if (hash === '#counter') return 'counter';
  if (hash === '#play-game') return 'game';
  if (hash === '#play-dispatch') return 'dispatch';
  return 'handbook';
}

function parseEmsHash(hash: string): string | null {
  if (!hash.startsWith('#ems=')) return null;
  try {
    const id = decodeURIComponent(hash.slice(5));
    return EMS_ARTICLES.some((article) => article.id === id) ? id : null;
  } catch {
    return null;
  }
}

/**
 * 集中管理手札、櫃檯候藥模式、兩款互動模擬與救護專欄的 URL Hash 同步與返回記憶。
 */
export function useAppNavigation(onBeforeViewChange?: () => void) {
  const [activeView, setActiveView] = useState<ActiveView>(() =>
    resolveViewFromHash(window.location.hash)
  );
  const returnViewRef = useRef<'handbook' | 'counter'>(
    window.location.hash === '#counter' ? 'counter' : 'handbook'
  );
  const [openEmsArticleId, setOpenEmsArticleId] = useState<string | null>(() =>
    parseEmsHash(window.location.hash)
  );
  const beforeChangeRef = useRef(onBeforeViewChange);
  beforeChangeRef.current = onBeforeViewChange;

  const selectEmsArticle = useCallback((id: string | null) => {
    setOpenEmsArticleId(id);
    const baseUrl = `${window.location.pathname}${window.location.search}`;
    if (id) {
      const nextHash = `#ems=${encodeURIComponent(id)}`;
      if (window.location.hash !== nextHash) {
        if (window.location.hash.startsWith('#ems=')) {
          window.history.replaceState(null, '', nextHash);
        } else {
          window.history.pushState(null, '', nextHash);
        }
      }
    } else if (window.location.hash.startsWith('#ems=')) {
      window.history.replaceState(null, '', baseUrl);
    }
  }, []);

  const openCounterView = useCallback(() => {
    beforeChangeRef.current?.();
    setOpenEmsArticleId(null);
    returnViewRef.current = 'counter';
    setActiveView('counter');
    if (window.location.hash !== '#counter') {
      window.history.pushState(null, '', '#counter');
    }
    window.scrollTo(0, 0);
  }, []);

  const openHandbookView = useCallback(() => {
    beforeChangeRef.current?.();
    returnViewRef.current = 'handbook';
    setActiveView('handbook');
    if (
      window.location.hash === '#counter' ||
      window.location.hash === '#play-game' ||
      window.location.hash === '#play-dispatch'
    ) {
      window.history.replaceState(
        null,
        '',
        `${window.location.pathname}${window.location.search}`
      );
    }
    window.scrollTo(0, 0);
  }, []);

  const openGameView = useCallback((from: 'handbook' | 'counter' = 'handbook') => {
    returnViewRef.current = from;
    beforeChangeRef.current?.();
    setOpenEmsArticleId(null);
    setActiveView('game');
    if (window.location.hash !== '#play-game') {
      window.history.pushState(null, '', '#play-game');
    }
    window.scrollTo(0, 0);
  }, []);

  const openDispatchView = useCallback((from: 'handbook' | 'counter' = 'handbook') => {
    returnViewRef.current = from;
    beforeChangeRef.current?.();
    setOpenEmsArticleId(null);
    setActiveView('dispatch');
    if (window.location.hash !== '#play-dispatch') {
      window.history.pushState(null, '', '#play-dispatch');
    }
    window.scrollTo(0, 0);
  }, []);

  const exitGameSubView = useCallback(() => {
    const target = returnViewRef.current;
    setActiveView(target);
    if (target === 'counter') {
      window.history.replaceState(null, '', '#counter');
    } else if (
      window.location.hash === '#play-game' ||
      window.location.hash === '#play-dispatch'
    ) {
      window.history.replaceState(
        null,
        '',
        `${window.location.pathname}${window.location.search}`
      );
    }
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const handleHashOrPop = () => {
      const hash = window.location.hash;
      const resolved = resolveViewFromHash(hash);
      if (resolved === 'counter' || resolved === 'handbook') {
        returnViewRef.current = resolved;
      }
      setActiveView(resolved);
      setOpenEmsArticleId(parseEmsHash(hash));
    };
    window.addEventListener('hashchange', handleHashOrPop);
    window.addEventListener('popstate', handleHashOrPop);
    return () => {
      window.removeEventListener('hashchange', handleHashOrPop);
      window.removeEventListener('popstate', handleHashOrPop);
    };
  }, []);

  return {
    activeView,
    openEmsArticleId,
    selectEmsArticle,
    openCounterView,
    openHandbookView,
    openGameView,
    openDispatchView,
    exitGameSubView,
  };
}
