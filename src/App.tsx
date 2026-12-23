import { Suspense, lazy, useState } from 'react';
import { CounterKioskView } from './components/CounterKioskView';
import { OfflineIndicator } from './components/OfflineIndicator';
import { QuizModal } from './components/QuizModal';
import { useFontScale } from './hooks/useFontScale';
import { useAppNavigation } from './hooks/useAppNavigation';
import { useKioskSlideshowData } from './hooks/useKioskSlideshowData';

const PharmacyGameApp = lazy(() => import('./games/pharmacy/PharmacyGameApp'));
const DispatchGameView = lazy(() => import('./components/DispatchGameView'));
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

export default function App() {
  const [isQuizOpen, setIsQuizOpen] = useState(false);
  const { isLargeText, toggleFontScale } = useFontScale();
  const slideshowData = useKioskSlideshowData();
  const {
    activeView,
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
        <CounterKioskView
          isLargeText={isLargeText}
          isQuizOpen={isQuizOpen}
          slideshowData={slideshowData}
          onToggleFontScale={toggleFontScale}
          onLaunchPharmacyGame={() => openGameView('counter')}
          onLaunchDispatchGame={() => openDispatchView('counter')}
          onOpenQuiz={() => setIsQuizOpen(true)}
          onExitToHandbook={openHandbookView}
        />
        <QuizModal isOpen={isQuizOpen} onClose={() => setIsQuizOpen(false)} />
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
