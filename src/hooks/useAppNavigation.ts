import { useCallback, useEffect, useRef, useState } from 'react';
import { EMS_ARTICLES } from '../data/emsArticles';

export type ActiveView = 'handbook' | 'counter' | 'game' | 'dispatch';

type ReturnView = 'handbook' | 'counter';

const VIEW_HASHES = {
  counter: '#counter',
  game: '#play-game',
  dispatch: '#play-dispatch',
} as const satisfies Record<Exclude<ActiveView, 'handbook'>, string>;

function resolveViewFromHash(hash: string): ActiveView {
  if (hash === VIEW_HASHES.counter) return 'counter';
  if (hash === VIEW_HASHES.game) return 'game';
  if (hash === VIEW_HASHES.dispatch) return 'dispatch';
  return 'handbook';
}

function pushHash(hash: string): void {
  if (window.location.hash !== hash) {
    window.history.pushState(null, '', hash);
  }
}

function clearHash(): void {
  window.history.replaceState(
    null,
    '',
    `${window.location.pathname}${window.location.search}`
  );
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
  const returnViewRef = useRef<ReturnView>(
    window.location.hash === VIEW_HASHES.counter ? 'counter' : 'handbook'
  );
  const [openEmsArticleId, setOpenEmsArticleId] = useState<string | null>(() =>
    parseEmsHash(window.location.hash)
  );
  const beforeChangeRef = useRef(onBeforeViewChange);
  beforeChangeRef.current = onBeforeViewChange;
  const activeViewRef = useRef(activeView);
  activeViewRef.current = activeView;

  const selectEmsArticle = useCallback((id: string | null) => {
    setOpenEmsArticleId(id);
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
      clearHash();
    }
  }, []);

  const openView = useCallback(
    (view: Exclude<ActiveView, 'handbook'>, returnTo: ReturnView) => {
      beforeChangeRef.current?.();
      setOpenEmsArticleId(null);
      returnViewRef.current = returnTo;
      setActiveView(view);
      pushHash(VIEW_HASHES[view]);
      window.scrollTo(0, 0);
    },
    []
  );

  const openCounterView = useCallback(() => openView('counter', 'counter'), [openView]);

  const openGameView = useCallback(
    (from: ReturnView = 'handbook') => openView('game', from),
    [openView]
  );

  const openDispatchView = useCallback(
    (from: ReturnView = 'handbook') => openView('dispatch', from),
    [openView]
  );

  const openHandbookView = useCallback(() => {
    beforeChangeRef.current?.();
    returnViewRef.current = 'handbook';
    setActiveView('handbook');
    if (resolveViewFromHash(window.location.hash) !== 'handbook') clearHash();
    window.scrollTo(0, 0);
  }, []);

  const exitGameSubView = useCallback(() => {
    const target = returnViewRef.current;
    setActiveView(target);
    if (target === 'counter') {
      window.history.replaceState(null, '', VIEW_HASHES.counter);
    } else if (resolveViewFromHash(window.location.hash) !== 'handbook') {
      clearHash();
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
      // 瀏覽器上一頁／下一頁換畫面時，同樣收起開啟中的彈窗
      if (resolved !== activeViewRef.current) beforeChangeRef.current?.();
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
    /** 是否由櫃檯候藥模式進入遊戲（用於共用平板閒置歸位） */
    isGameFromCounter:
      (activeView === 'game' || activeView === 'dispatch') &&
      returnViewRef.current === 'counter',
    openEmsArticleId,
    selectEmsArticle,
    openCounterView,
    openHandbookView,
    openGameView,
    openDispatchView,
    exitGameSubView,
  };
}
