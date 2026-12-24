import { useCallback, useState } from 'react';
import { ArrowLeft, Type } from 'lucide-react';
import { useIdleReturn } from '../games/pharmacy/hooks/useIdleReturn';
import {
  clearPharmacyLeaderboard,
  loadPharmacyLeaderboard,
} from '../games/pharmacy/utils/leaderboard';
import {
  clearDispatchLeaderboard,
  loadDispatchLeaderboard,
} from '../games/dispatch/utils/leaderboard';
import type { EndocrinologyTabId } from '../data/endocrinologyContent';
import { COUNTER_CONSULT_POSTERS } from '../data/kioskConsultPosters';
import type {
  KioskSlideActionTarget,
  ResolvedKioskSlide,
} from '../types/kioskMedia';
import { useAutoReloadOnUpdate } from '../hooks/useAutoReloadOnUpdate';
import type { UseKioskSlideshowDataResult } from '../hooks/useKioskSlideshowData';
import { EndocrinologyCareSection } from './EndocrinologyCareSection';
import { WoundCareSection } from './WoundCareSection';
import { DosingAndHandoutsSection } from './DosingAndHandoutsSection';
import { StaffLeaderboardResetModal } from './StaffLeaderboardResetModal';
import { KioskHomeContent } from './kiosk/KioskHomeContent';
import { KioskMediaManagerModal } from './kiosk/KioskMediaManagerModal';
import { ConsultPosterDrawer } from './kiosk/ConsultPosterDrawer';
import {
  ConsultPosterModal,
  type PosterViewerItem,
} from './kiosk/ConsultPosterModal';

type KioskTool = 'home' | 'endocrinology' | 'wound' | 'safety';

const KIOSK_IDLE_RESET_MS = 2 * 60 * 1000;

interface CounterKioskViewProps {
  isLargeText: boolean;
  isQuizOpen: boolean;
  slideshowData: UseKioskSlideshowDataResult;
  onToggleFontScale: () => void;
  onLaunchPharmacyGame: () => void;
  onLaunchDispatchGame: () => void;
  onOpenQuiz: () => void;
  onCloseQuiz: () => void;
  onExitToHandbook: () => void;
}

export function CounterKioskView({
  isLargeText,
  isQuizOpen,
  slideshowData,
  onToggleFontScale,
  onLaunchPharmacyGame,
  onLaunchDispatchGame,
  onOpenQuiz,
  onCloseQuiz,
  onExitToHandbook,
}: CounterKioskViewProps) {
  const [activeTool, setActiveTool] = useState<KioskTool>('home');
  const [endoTab, setEndoTab] = useState<EndocrinologyTabId>('hypoglycemia');
  const [isStaffResetOpen, setIsStaffResetOpen] = useState(false);
  const [isMediaManagerOpen, setIsMediaManagerOpen] = useState(false);
  const [isConsultDrawerOpen, setIsConsultDrawerOpen] = useState(false);
  const [activePosterViewer, setActivePosterViewer] =
    useState<PosterViewerItem | null>(null);
  const [pharmacyCount, setPharmacyCount] = useState(0);
  const [dispatchCount, setDispatchCount] = useState(0);
  const [resetNotice, setResetNotice] = useState<string | null>(null);

  const {
    settings: slideshowSettings,
    customSlides,
    builtinSlides,
    firstAidSlides,
    activeFirstAidSlideId,
    activeSlides,
    totalCustomBytes,
    updateSettings,
    toggleBuiltinSlide,
    advanceFirstAidRotation,
    selectFirstAidSpotlight,
  } = slideshowData;

  const refreshLeaderboardCounts = useCallback(() => {
    setPharmacyCount(loadPharmacyLeaderboard().length);
    setDispatchCount(loadDispatchLeaderboard().length);
  }, []);

  const resetToHome = useCallback(() => {
    setActiveTool('home');
    setIsStaffResetOpen(false);
    setIsMediaManagerOpen(false);
    setIsConsultDrawerOpen(false);
    setActivePosterViewer(null);
    onCloseQuiz();
    window.scrollTo(0, 0);
  }, [onCloseQuiz]);

  const isOverlayOpen =
    isQuizOpen ||
    isStaffResetOpen ||
    isMediaManagerOpen ||
    isConsultDrawerOpen ||
    Boolean(activePosterViewer);

  useAutoReloadOnUpdate(activeTool === 'home' && !isOverlayOpen);

  useIdleReturn(
    activeTool !== 'home' || isOverlayOpen,
    KIOSK_IDLE_RESET_MS,
    resetToHome
  );

  const openTool = (tool: KioskTool) => {
    setActiveTool(tool);
    window.scrollTo(0, 0);
  };

  const openEndocrinology = (tab: EndocrinologyTabId) => {
    setEndoTab(tab);
    setActiveTool('endocrinology');
    window.scrollTo(0, 0);
  };

  const handleSlideAction = (target: KioskSlideActionTarget) => {
    if (target.type === 'endocrinology') {
      openEndocrinology(target.tab);
    } else if (target.type === 'wound') {
      openTool('wound');
    } else if (target.type === 'safety') {
      openTool('safety');
    } else if (target.type === 'quiz') {
      onOpenQuiz();
    } else if (target.type === 'dispatch') {
      onLaunchDispatchGame();
    }
  };

  const handleOpenFirstAidTopic = (slide: ResolvedKioskSlide) => {
    if (!slide.mediaSrc) return;
    selectFirstAidSpotlight(slide.id);
    setActivePosterViewer({
      eyebrowLabel: '急救專題衛教圖解',
      title: slide.title,
      subtitle: slide.subtitle,
      imageSrc: slide.mediaSrc,
      imageAlt: slide.mediaAlt || slide.title,
      actionLabel: slide.actionLabel,
      onAction: slide.actionTarget
        ? () => {
            setActivePosterViewer(null);
            handleSlideAction(slide.actionTarget!);
          }
        : undefined,
    });
  };

  const openStaffResetModal = () => {
    refreshLeaderboardCounts();
    setResetNotice(null);
    setIsStaffResetOpen(true);
  };

  const handleClearPharmacy = () => {
    clearPharmacyLeaderboard();
    refreshLeaderboardCounts();
    setResetNotice('已清除《到你手上之前》本機排行榜。');
  };

  const handleClearDispatch = () => {
    clearDispatchLeaderboard();
    refreshLeaderboardCounts();
    setResetNotice('已清除《119 派遣模擬器》本機排行榜。');
  };

  const handleClearAllLeaderboards = () => {
    clearPharmacyLeaderboard();
    clearDispatchLeaderboard();
    refreshLeaderboardCounts();
    setResetNotice('已歸零本機所有遊戲排行榜紀錄。');
  };

  return (
    <div className="min-h-[100dvh] bg-[#F8F7F4] text-[#161B19] flex flex-col">
      {/* Compact Counter Kiosk Top Bar (Focused for Waiting-Room Patients) */}
      <header className="sticky top-0 z-40 bg-[#F8F7F4]/95 backdrop-blur-xs border-b border-[#E6E4DE]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 min-h-16 py-2 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            {activeTool !== 'home' ? (
              <button
                type="button"
                onClick={resetToHome}
                className="min-h-[46px] inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-[#14533C] bg-white border border-[#14533C]/35 rounded-lg hover:bg-[#EDF5F1] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>回候藥主畫面</span>
              </button>
            ) : (
              <span className="font-serif text-lg sm:text-xl font-semibold text-[#161B19] truncate">
                藥學衛教手札 · 櫃檯候藥站
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleFontScale}
              aria-pressed={isLargeText}
              className={`min-h-[46px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isLargeText
                  ? 'bg-[#14533C] text-white border-[#14533C]'
                  : 'bg-white text-[#161B19] border-[#E6E4DE] hover:border-[#14533C]'
              }`}
            >
              <Type className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{isLargeText ? '大字模式：開' : '放大字體'}</span>
            </button>
          </div>
        </div>
      </header>

      {activeTool === 'home' ? (
        <KioskHomeContent
          slides={activeSlides}
          firstAidSlides={firstAidSlides}
          activeFirstAidSlideId={activeFirstAidSlideId}
          slideshowSettings={slideshowSettings}
          isSlideshowPaused={isOverlayOpen}
          onSlideAction={handleSlideAction}
          onSlideshowCycleComplete={advanceFirstAidRotation}
          onToggleShuffle={() =>
            updateSettings({ shuffleSlides: !slideshowSettings.shuffleSlides })
          }
          onSelectFirstAidTopic={handleOpenFirstAidTopic}
          onOpenMediaManager={() => setIsMediaManagerOpen(true)}
          onLaunchPharmacyGame={onLaunchPharmacyGame}
          onLaunchDispatchGame={onLaunchDispatchGame}
          onOpenEndocrinology={openEndocrinology}
          onOpenQuiz={onOpenQuiz}
          onOpenSafety={() => openTool('safety')}
          onOpenWound={() => openTool('wound')}
          onOpenConsultDrawer={() => setIsConsultDrawerOpen(true)}
          onOpenStaffReset={openStaffResetModal}
          onExitToHandbook={onExitToHandbook}
        />
      ) : (
        <main className="flex-1">
          {activeTool === 'endocrinology' && (
            <EndocrinologyCareSection initialTab={endoTab} />
          )}
          {activeTool === 'wound' && <WoundCareSection />}
          {activeTool === 'safety' && <DosingAndHandoutsSection hideAnticoagulant />}
          <div className="max-w-6xl mx-auto px-5 sm:px-8 pb-12">
            <button
              type="button"
              onClick={resetToHome}
              className="min-h-[48px] inline-flex items-center gap-2 px-5 py-3 text-sm sm:text-base font-semibold bg-[#14533C] text-white rounded-lg hover:bg-[#0F3F2D] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>回到櫃檯候藥主畫面</span>
            </button>
          </div>
        </main>
      )}

      <StaffLeaderboardResetModal
        isOpen={isStaffResetOpen}
        pharmacyCount={pharmacyCount}
        dispatchCount={dispatchCount}
        resetNotice={resetNotice}
        onClearPharmacy={handleClearPharmacy}
        onClearDispatch={handleClearDispatch}
        onClearAll={handleClearAllLeaderboards}
        onClose={() => setIsStaffResetOpen(false)}
      />

      <KioskMediaManagerModal
        isOpen={isMediaManagerOpen}
        onClose={() => setIsMediaManagerOpen(false)}
        settings={slideshowSettings}
        customSlides={customSlides}
        builtinSlides={builtinSlides}
        activeFirstAidSlideId={activeFirstAidSlideId}
        totalCustomBytes={totalCustomBytes}
        onUpdateSettings={updateSettings}
        onToggleBuiltinSlide={toggleBuiltinSlide}
      />

      <ConsultPosterDrawer
        isOpen={isConsultDrawerOpen}
        posters={COUNTER_CONSULT_POSTERS}
        onSelectPoster={(poster) => {
          setIsConsultDrawerOpen(false);
          setActivePosterViewer({
            eyebrowLabel: '櫃檯購買衛教講解圖卡',
            title: poster.title,
            subtitle: poster.subtitle,
            imageSrc: poster.imageSrc,
            imageAlt: poster.imageAlt,
          });
        }}
        onClose={() => setIsConsultDrawerOpen(false)}
      />

      <ConsultPosterModal
        poster={activePosterViewer}
        onClose={() => setActivePosterViewer(null)}
      />
    </div>
  );
}

