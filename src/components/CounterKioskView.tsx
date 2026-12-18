import { useCallback, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Bandage,
  BookOpen,
  Calculator,
  CheckSquare,
  Clock,
  FlaskConical,
  Footprints,
  HelpCircle,
  Lock,
  MessageSquare,
  PhoneCall,
  Pill,
  Play,
  RotateCcw,
  ShieldCheck,
  Syringe,
  Tablets,
  Type,
  UserCheck,
  VolumeX,
} from 'lucide-react';
import { useIdleReturn } from '../games/pharmacy/hooks/useIdleReturn';
import {
  clearPharmacyLeaderboard,
  loadPharmacyLeaderboard,
} from '../games/pharmacy/utils/leaderboard';
import {
  clearDispatchLeaderboard,
  loadDispatchLeaderboard,
} from '../games/dispatch/utils/leaderboard';
import {
  ENDOCRINOLOGY_TABS,
  type EndocrinologyTabId,
} from '../data/endocrinologyContent';
import { EndocrinologyCareSection } from './EndocrinologyCareSection';
import { WoundCareSection } from './WoundCareSection';
import { DosingAndHandoutsSection } from './DosingAndHandoutsSection';
import { PWAInstallButton } from './PWAInstallButton';
import { StaffLeaderboardResetModal } from './StaffLeaderboardResetModal';
import { LongPressButton } from './LongPressButton';

type KioskTool = 'home' | 'endocrinology' | 'wound' | 'safety';

const KIOSK_IDLE_RESET_MS = 2 * 60 * 1000;

const ENDO_TILE_ICONS: Record<EndocrinologyTabId, typeof Activity> = {
  hypoglycemia: Activity,
  thyroid: Pill,
  insulin: Syringe,
  'diabetic-foot': Footprints,
  'lab-prep': FlaskConical,
  'oral-dm': Tablets,
};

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
        <main className="flex-1 max-w-6xl w-full mx-auto px-5 sm:px-8 py-6 sm:py-8 flex flex-col justify-between gap-7">
          <div className="space-y-7">
            {/* Warm Waiting-Room Greeting */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-2">
                <p className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium tracking-wider text-[#14533C]">
                  <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>免費瀏覽 · 免登入 · 不留個資</span>
                </p>
                <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-[#161B19] leading-[1.3]">
                  候藥空檔，先看衛教或玩小遊戲
                </h1>
              </div>
              <div className="shrink-0">
                <PWAInstallButton />
              </div>
            </div>

            {/* 2 Primary Interactive Simulation Tiles (Icon-led, Low-text for Waiting Room) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <button
                type="button"
                onClick={onLaunchPharmacyGame}
                className="group text-left p-5 sm:p-6 rounded-2xl bg-[#14533C] text-white hover:bg-[#0F3F2D] transition-colors flex flex-col justify-between min-h-[184px] cursor-pointer"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-white/85">
                      <Pill className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>社區藥局體驗</span>
                    </span>
                    <span className="inline-flex items-center gap-3 text-xs text-white/80">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>3 分鐘</span>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>靜音</span>
                      </span>
                    </span>
                  </div>

                  <h2 className="font-serif text-2xl sm:text-3xl font-semibold leading-snug">
                    到你手上之前
                  </h2>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs sm:text-sm text-white/90">
                    <span className="inline-flex items-center gap-1.5">
                      <CheckSquare className="w-4 h-4 shrink-0 text-white/80" aria-hidden="true" />
                      <span>親手數藥排</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 shrink-0 text-white/80" aria-hidden="true" />
                      <span>櫃檯核對把關</span>
                    </span>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-white/15 flex items-center justify-between text-sm sm:text-base font-semibold">
                  <span className="inline-flex items-center gap-2">
                    <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                    <span>開始玩</span>
                  </span>
                  <ArrowRight
                    className="w-4 h-4 group-hover:translate-x-0.5 transition-transform"
                    aria-hidden="true"
                  />
                </div>
              </button>

              <button
                type="button"
                onClick={onLaunchDispatchGame}
                className="group text-left p-5 sm:p-6 rounded-2xl bg-white border border-[#E6E4DE] hover:border-[#14533C] transition-colors flex flex-col justify-between min-h-[184px] cursor-pointer"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#14533C]">
                      <PhoneCall className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>緊急報案互動</span>
                    </span>
                    <span className="inline-flex items-center gap-3 text-xs text-[#525C58]">
                      <span className="inline-flex items-center gap-1">
                        <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>免填名</span>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>免打字</span>
                      </span>
                    </span>
                  </div>

                  <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#161B19] leading-snug">
                    119 派遣模擬器
                  </h2>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs sm:text-sm text-[#525C58]">
                    <span className="inline-flex items-center gap-1.5">
                      <PhoneCall className="w-4 h-4 shrink-0 text-[#14533C]" aria-hidden="true" />
                      <span>3 通報案情境</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Activity className="w-4 h-4 shrink-0 text-[#14533C]" aria-hidden="true" />
                      <span>地址與 CPR 引導</span>
                    </span>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-[#E6E4DE] flex items-center justify-between text-sm sm:text-base font-semibold text-[#14533C]">
                  <span className="inline-flex items-center gap-2">
                    <PhoneCall className="w-4 h-4" aria-hidden="true" />
                    <span>進入派遣台</span>
                  </span>
                  <ArrowRight
                    className="w-4 h-4 group-hover:translate-x-0.5 transition-transform"
                    aria-hidden="true"
                  />
                </div>
              </button>
            </div>

            {/* Dedicated Endocrinology Clinic Module (6 Balanced Icon Tiles: 2x3 iPad portrait, 3x2 landscape) */}
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3.5">
                <p className="text-xs sm:text-sm font-semibold tracking-wider text-[#14533C]">
                  門診衛教圖解 · 點擊查看
                </p>
                <span className="text-xs text-[#525C58]">
                  低血糖 · 甲狀腺素 · 注射筆 · 糖尿病足 · 抽血 · 口服藥
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {ENDOCRINOLOGY_TABS.map((tab) => {
                  const Icon = ENDO_TILE_ICONS[tab.id];
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => openEndocrinology(tab.id)}
                      className="group text-left p-5 rounded-xl bg-white border border-[#14533C]/25 hover:border-[#14533C] hover:bg-[#FAFBF9] transition-colors flex flex-col justify-between min-h-[128px] cursor-pointer"
                    >
                      <div className="flex items-center justify-between mb-3">
                        <span className="w-10 h-10 rounded-lg bg-[#EDF5F1] text-[#14533C] flex items-center justify-center">
                          <Icon className="w-5 h-5" aria-hidden="true" />
                        </span>
                        <span className="font-mono text-xs font-semibold tabular-nums text-[#707A75]">
                          {tab.number}
                        </span>
                      </div>
                      <div>
                        <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#161B19] group-hover:text-[#14533C] transition-colors leading-snug">
                          {tab.shortTitle}
                        </h3>
                        <p className="text-xs sm:text-sm text-[#525C58] mt-1 leading-snug">
                          {tab.kioskSummary}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3 Clean General Self-Service Health Tools (Icon-led, Minimal Text) */}
            <div>
              <p className="text-xs sm:text-sm font-medium tracking-wider text-[#525C58] mb-3.5">
                居家小工具
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <button
                  type="button"
                  onClick={onOpenQuiz}
                  className="group text-left p-5 rounded-xl bg-white border border-[#E6E4DE] hover:border-[#14533C] transition-colors flex items-center gap-4 min-h-[96px] cursor-pointer"
                >
                  <span className="w-11 h-11 rounded-lg bg-[#F3F2EE] group-hover:bg-[#EDF5F1] text-[#14533C] flex items-center justify-center shrink-0 transition-colors">
                    <HelpCircle className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#161B19] group-hover:text-[#14533C] transition-colors">
                      用藥小測驗
                    </h3>
                    <p className="text-xs sm:text-sm text-[#525C58] mt-0.5">
                      6 題快問快答 · 即看解析
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#707A75] group-hover:text-[#14533C] shrink-0" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => openTool('safety')}
                  className="group text-left p-5 rounded-xl bg-white border border-[#E6E4DE] hover:border-[#14533C] transition-colors flex items-center gap-4 min-h-[96px] cursor-pointer"
                >
                  <span className="w-11 h-11 rounded-lg bg-[#F3F2EE] group-hover:bg-[#EDF5F1] text-[#14533C] flex items-center justify-center shrink-0 transition-colors">
                    <Calculator className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#161B19] group-hover:text-[#14533C] transition-colors">
                      止痛藥劑量速算
                    </h3>
                    <p className="text-xs sm:text-sm text-[#525C58] mt-0.5">
                      單日上限試算 · 注意事項
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#707A75] group-hover:text-[#14533C] shrink-0" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => openTool('wound')}
                  className="group text-left p-5 rounded-xl bg-white border border-[#E6E4DE] hover:border-[#14533C] transition-colors flex items-center gap-4 min-h-[96px] sm:col-span-2 lg:col-span-1 cursor-pointer"
                >
                  <span className="w-11 h-11 rounded-lg bg-[#F3F2EE] group-hover:bg-[#EDF5F1] text-[#14533C] flex items-center justify-center shrink-0 transition-colors">
                    <Bandage className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#161B19] group-hover:text-[#14533C] transition-colors">
                      居家傷口照護
                    </h3>
                    <p className="text-xs sm:text-sm text-[#525C58] mt-0.5">
                      耗材檢核 · 4 步驟圖解
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#707A75] group-hover:text-[#14533C] shrink-0" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* Quiet Kiosk Footer with Subtle Staff Reset & Full Handbook Entry */}
          <footer className="pt-5 border-t border-[#E6E4DE] space-y-3 text-xs sm:text-sm text-[#525C58] leading-relaxed">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#14533C] shrink-0" aria-hidden="true" />
                <span>叫號隨時可放下，閒置 2 分鐘自動回首頁</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MessageSquare className="w-4 h-4 text-[#14533C] shrink-0" aria-hidden="true" />
                <span>用藥疑問歡迎直接詢問櫃檯藥師</span>
              </span>
            </div>

            <div className="pt-2 border-t border-[#E6E4DE]/60 flex flex-wrap items-center justify-end gap-x-3 gap-y-2 text-xs text-[#707A75]">
              <span className="inline-flex items-center gap-1 text-xs text-[#707A75]">
                <Lock className="w-3 h-3" aria-hidden="true" />
                <span>櫃檯管理（長按 1.5 秒）</span>
              </span>
              <LongPressButton
                onTrigger={openStaffResetModal}
                ariaLabel="長按 1.5 秒開啟櫃檯人員重設排行榜"
                className="min-h-[40px] px-2.5 rounded-lg inline-flex items-center gap-1.5 hover:text-[#161B19] hover:bg-[#EFECE6]/70 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>重設排行榜</span>
              </LongPressButton>
              <span aria-hidden="true" className="text-[#C8C5BC]">
                ·
              </span>
              <LongPressButton
                onTrigger={onExitToHandbook}
                ariaLabel="長按 1.5 秒切換至完整手札"
                className="min-h-[40px] px-2.5 rounded-lg inline-flex items-center gap-1.5 hover:text-[#161B19] hover:bg-[#EFECE6]/70 transition-colors cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                <span>完整手札</span>
              </LongPressButton>
            </div>
          </footer>
        </main>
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
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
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
