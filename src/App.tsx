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
            <div className="min-h-[100dvh] bg-[#F8F7F4] text-[#161B19] flex flex-col items-center justify-center px-6 text-center">
              <p className="text-xs font-medium tracking-wider text-[#525C58] mb-2">
                載入互動體驗中
              </p>
              <p className="font-serif text-xl font-semibold text-[#14533C]">
                正在準備《到你手上之前》藥局櫃檯⋯⋯
              </p>
            </div>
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
            <div className="min-h-[100dvh] bg-[#0c1320] text-[#e8eef9] flex flex-col items-center justify-center px-6 text-center">
              <p className="text-xs font-medium tracking-wider text-[#8fa0bd] mb-2">
                載入互動體驗中
              </p>
              <p className="font-serif text-xl font-semibold text-[#ffb020]">
                正在連線 119 值班派遣台⋯⋯
              </p>
            </div>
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
        <div className="min-h-[100dvh] bg-[#F8F7F4] text-[#161B19] flex flex-col items-center justify-center px-6 text-center">
          <p className="text-xs font-medium tracking-wider text-[#525C58] mb-2">
            載入衛教手札中
          </p>
          <p className="font-serif text-xl font-semibold text-[#14533C]">
            正在準備藥學衛教手札⋯⋯
          </p>
        </div>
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
