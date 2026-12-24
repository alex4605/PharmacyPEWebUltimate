import { Suspense, lazy, useState } from 'react';
import { OfflineIndicator } from './components/OfflineIndicator';
import { ViewErrorBoundary } from './components/ViewErrorBoundary';
import { useFontScale } from './hooks/useFontScale';
import { useIdleReturn } from './games/pharmacy/hooks/useIdleReturn';
import { clearDispatchShift } from './games/dispatch/utils/leaderboard';
import { useAppNavigation } from './hooks/useAppNavigation';
import { useKioskSlideshowData } from './hooks/useKioskSlideshowData';

/** 由候藥模式進入遊戲後，閒置多久自動回到候藥主畫面 */
const GAME_IDLE_RETURN_MS = 3 * 60 * 1000;

const PharmacyGameApp = lazy(() => import('./games/pharmacy/PharmacyGameApp'));
const DispatchGameView = lazy(() => import('./components/DispatchGameView'));
const CounterKioskView = lazy(() =>
  import('./components/CounterKioskView').then((m) => ({ default: m.CounterKioskView }))
);
const QuizModal = lazy(() =>
  import('./components/QuizModal').then((m) => ({ default: m.QuizModal }))
);
const HandbookView = lazy(() => import('./components/HandbookView'));

function ViewLoadingFallback({
  kicker,
  title,
  dark = false,
}: {
  kicker: string;
  title: string;
  dark?: boolean;
}) {
  return (
    <div
      className={`min-h-[100dvh] flex flex-col items-center justify-center px-6 text-center ${
        dark ? 'bg-[#0c1320] text-[#e8eef9]' : 'bg-[#F8F7F4] text-[#161B19]'
      }`}
    >
      <p
        className={`text-xs font-medium tracking-wider mb-2 ${
          dark ? 'text-[#8fa0bd]' : 'text-[#525C58]'
        }`}
      >
        {kicker}
      </p>
      <p
        className={`font-serif text-xl font-semibold ${
          dark ? 'text-[#ffb020]' : 'text-[#14533C]'
        }`}
      >
        {title}
      </p>
    </div>
  );
}

function AppViews() {
  const [isQuizOpen, setIsQuizOpen] = useState(false);
  const { isLargeText, toggleFontScale } = useFontScale();
  const slideshowData = useKioskSlideshowData();
  const {
    activeView,
    isGameFromCounter,
    openEmsArticleId,
    selectEmsArticle,
    openCounterView,
    openHandbookView,
    openGameView,
    openDispatchView,
    exitGameSubView,
  } = useAppNavigation(() => {
    setIsQuizOpen(false);
  });

  useIdleReturn(isGameFromCounter, GAME_IDLE_RETURN_MS, () => {
    if (activeView === 'dispatch') clearDispatchShift();
    exitGameSubView();
  });

  if (activeView === 'game') {
    return (
      <>
        <OfflineIndicator />
        <Suspense
          fallback={
            <ViewLoadingFallback
              kicker="載入互動體驗中"
              title="正在準備《到你手上之前》藥局櫃檯⋯⋯"
            />
          }
        >
          <PharmacyGameApp onExitToHandbook={exitGameSubView} />
        </Suspense>
      </>
    );
  }

  if (activeView === 'dispatch') {
    return (
      <>
        <OfflineIndicator />
        <Suspense
          fallback={
            <ViewLoadingFallback
              kicker="載入互動體驗中"
              title="正在連線 119 值班派遣台⋯⋯"
              dark
            />
          }
        >
          <DispatchGameView onExitToHandbook={exitGameSubView} />
        </Suspense>
      </>
    );
  }

  if (activeView === 'counter') {
    return (
      <>
        <OfflineIndicator />
        <Suspense
          fallback={
            <ViewLoadingFallback
              kicker="載入候藥模式中"
              title="正在準備櫃檯候藥站⋯⋯"
            />
          }
        >
          <CounterKioskView
            isLargeText={isLargeText}
            isQuizOpen={isQuizOpen}
            slideshowData={slideshowData}
            onToggleFontScale={toggleFontScale}
            onLaunchPharmacyGame={() => openGameView('counter')}
            onLaunchDispatchGame={() => openDispatchView('counter')}
            onOpenQuiz={() => setIsQuizOpen(true)}
            onCloseQuiz={() => setIsQuizOpen(false)}
            onExitToHandbook={openHandbookView}
          />
        </Suspense>
        {/* 共用平板：關閉即卸載，下一位民眾一律從第 1 題開始 */}
        {isQuizOpen && (
          <Suspense fallback={null}>
            <QuizModal isOpen onClose={() => setIsQuizOpen(false)} />
          </Suspense>
        )}
      </>
    );
  }

  return (
    <Suspense
      fallback={
        <ViewLoadingFallback
          kicker="載入衛教手札中"
          title="正在準備藥學衛教手札⋯⋯"
        />
      }
    >
      <HandbookView
        isLargeText={isLargeText}
        isQuizOpen={isQuizOpen}
        openEmsArticleId={openEmsArticleId}
        slideshowData={slideshowData}
        onToggleFontScale={toggleFontScale}
        onSetQuizOpen={setIsQuizOpen}
        onSelectEmsArticle={selectEmsArticle}
        onOpenCounterView={openCounterView}
        onOpenGameView={() => openGameView('handbook')}
        onOpenDispatchView={() => openDispatchView('handbook')}
      />
    </Suspense>
  );
}

export default function App() {
  return (
    <ViewErrorBoundary>
      <AppViews />
    </ViewErrorBoundary>
  );
}
