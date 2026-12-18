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
import { EndocrinologyCareSection } from './EndocrinologyCareSection';
import { WoundCareSection } from './WoundCareSection';
import { DosingAndHandoutsSection } from './DosingAndHandoutsSection';
import { StaffLeaderboardResetModal } from './StaffLeaderboardResetModal';
import { KioskHomeContent } from './kiosk/KioskHomeContent';

type KioskTool = 'home' | 'endocrinology' | 'wound' | 'safety';

const KIOSK_IDLE_RESET_MS = 2 * 60 * 1000;

interface CounterKioskViewProps {
  isLargeText: boolean;
  onToggleFontScale: () => void;
  onLaunchPharmacyGame: () => void;
  onLaunchDispatchGame: () => void;
  onOpenQuiz: () => void;
  onExitToHandbook: () => void;
}

export function CounterKioskView({
  isLargeText,
  onToggleFontScale,
  onLaunchPharmacyGame,
  onLaunchDispatchGame,
  onOpenQuiz,
  onExitToHandbook,
}: CounterKioskViewProps) {
  const [activeTool, setActiveTool] = useState<KioskTool>('home');
  const [endoTab, setEndoTab] = useState<EndocrinologyTabId>('hypoglycemia');
  const [isStaffResetOpen, setIsStaffResetOpen] = useState(false);
  const [pharmacyCount, setPharmacyCount] = useState(0);
  const [dispatchCount, setDispatchCount] = useState(0);
  const [resetNotice, setResetNotice] = useState<string | null>(null);

  const refreshLeaderboardCounts = useCallback(() => {
    setPharmacyCount(loadPharmacyLeaderboard().length);
    setDispatchCount(loadDispatchLeaderboard().length);
  }, []);

  const resetToHome = useCallback(() => {
    setActiveTool('home');
    setIsStaffResetOpen(false);
    window.scrollTo(0, 0);
  }, []);

  useIdleReturn(
    activeTool !== 'home' || isStaffResetOpen,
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
          onLaunchPharmacyGame={onLaunchPharmacyGame}
          onLaunchDispatchGame={onLaunchDispatchGame}
          onOpenEndocrinology={openEndocrinology}
          onOpenQuiz={onOpenQuiz}
          onOpenSafety={() => openTool('safety')}
          onOpenWound={() => openTool('wound')}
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
    </div>
  );
}
