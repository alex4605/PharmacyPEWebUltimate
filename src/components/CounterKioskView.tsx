import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Bandage,
  BookOpen,
  Footprints,
  HelpCircle,
  PhoneCall,
  Pill,
  Play,
  RotateCcw,
  ShieldCheck,
  Syringe,
  Trash2,
  Type,
  X,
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

type KioskTool = 'home' | 'endocrinology' | 'wound' | 'safety';

const KIOSK_IDLE_RESET_MS = 2 * 60 * 1000;

const ENDO_TILE_ICONS: Record<EndocrinologyTabId, typeof Activity> = {
  hypoglycemia: Activity,
  thyroid: Pill,
  insulin: Syringe,
  'diabetic-foot': Footprints,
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

  useEffect(() => {
    if (!isStaffResetOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsStaffResetOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [isStaffResetOpen]);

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
                className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-[#14533C] bg-white border border-[#14533C]/35 rounded-lg hover:bg-[#EDF5F1] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>回候藥主畫面</span>
              </button>
            ) : (
              <span className="font-serif text-lg sm:text-xl font-semibold text-[#161B19] whitespace-nowrap shrink-0">
                藥學衛教手札 · 櫃檯候藥站
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onToggleFontScale}
              aria-pressed={isLargeText}
              className={`min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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
                <p className="text-xs sm:text-sm font-medium tracking-wider text-[#14533C]">
                  內分泌門診候藥免費體驗 · 不留任何個人資料
                </p>
                <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-[#161B19] leading-[1.3]">
                  正在等領藥嗎？先看看內分泌衛教重點，或玩 3 分鐘互動遊戲
                </h1>
              </div>
              <div className="shrink-0">
                <PWAInstallButton />
              </div>
            </div>

            {/* 2 Primary Interactive Simulation Tiles (iPad 7 Optimized) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Dominant Primary Anchor: Pharmacy Counter Game */}
              <button
                type="button"
                onClick={onLaunchPharmacyGame}
                className="group text-left p-6 sm:p-7 rounded-2xl bg-[#14533C] text-white hover:bg-[#0F3F2D] transition-colors flex flex-col justify-between min-h-[200px] cursor-pointer"
              >
                <div>
                  <p className="text-xs sm:text-sm font-medium text-white/85 mb-2">
                    推薦首選 · 約 3 分鐘 · 靜音可隨時暫停
                  </p>
                  <h2 className="font-serif text-2xl sm:text-3xl font-semibold leading-snug mb-2.5">
                    到你手上之前｜社區藥局遊戲
                  </h2>
                  <p className="text-sm sm:text-base text-white/90 leading-relaxed">
                    換你站到櫃檯後方數藥排、核對劑量與提醒甲狀腺藥吃法，體驗藥師都在幫你把關什麼。
                  </p>
                </div>
                <div className="mt-5 pt-4 border-t border-white/15 flex items-center justify-between text-sm sm:text-base font-semibold">
                  <span className="inline-flex items-center gap-2">
                    <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                    <span>直接開始玩</span>
                  </span>
                  <ArrowRight
                    className="w-4 h-4 group-hover:translate-x-0.5 transition-transform"
                    aria-hidden="true"
                  />
                </div>
              </button>

              {/* Secondary Simulation: 119 Dispatch Simulator */}
              <button
                type="button"
                onClick={onLaunchDispatchGame}
                className="group text-left p-6 sm:p-7 rounded-2xl bg-white border border-[#E6E4DE] hover:border-[#14533C] transition-colors flex flex-col justify-between min-h-[200px] cursor-pointer"
              >
                <div>
                  <p className="text-xs sm:text-sm font-medium text-[#525C58] mb-2">
                    緊急報案互動 · 免打字快捷提問 · 免填姓名即可玩
                  </p>
                  <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#161B19] leading-snug mb-2.5">
                    119 派遣模擬器｜站在電話另一端
                  </h2>
                  <p className="text-sm sm:text-base text-[#525C58] leading-relaxed">
                    接聽電梯受困、路口車禍與心跳停止 3 通報案電話，體會 119 為什麼總先追問地址與呼吸狀況。
                  </p>
                </div>
                <div className="mt-5 pt-4 border-t border-[#E6E4DE] flex items-center justify-between text-sm sm:text-base font-semibold text-[#14533C]">
                  <span className="inline-flex items-center gap-2">
                    <PhoneCall className="w-4 h-4" aria-hidden="true" />
                    <span>進入 119 派遣台</span>
                  </span>
                  <ArrowRight
                    className="w-4 h-4 group-hover:translate-x-0.5 transition-transform"
                    aria-hidden="true"
                  />
                </div>
              </button>
            </div>

            {/* Dedicated Endocrinology Clinic Module (4 Direct-Entry Tiles) */}
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3.5">
                <p className="text-xs sm:text-sm font-semibold tracking-wider text-[#14533C]">
                  內分泌門診衛教專區 · 點擊查看實證圖解與檢核表
                </p>
                <span className="text-xs text-[#525C58]">
                  低血糖 · 甲狀腺素 · 胰島素 · 糖尿病足
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {ENDOCRINOLOGY_TABS.map((tab) => {
                  const Icon = ENDO_TILE_ICONS[tab.id];
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => openEndocrinology(tab.id)}
                      className="group text-left p-5 rounded-xl bg-white border border-[#14533C]/25 hover:border-[#14533C] hover:bg-[#FAFBF9] transition-colors flex flex-col justify-between min-h-[144px] cursor-pointer"
                    >
                      <div className="flex items-center justify-between text-xs text-[#14533C] mb-3">
                        <span className="font-mono font-semibold tabular-nums">
                          {tab.number}
                        </span>
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <div>
                        <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#161B19] group-hover:text-[#14533C] transition-colors leading-snug">
                          {tab.shortTitle}
                        </h3>
                        <p className="text-xs sm:text-sm text-[#525C58] mt-1.5 leading-relaxed">
                          {tab.kioskSummary}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3 Clean General Self-Service Health Tools */}
            <div>
              <p className="text-xs sm:text-sm font-medium tracking-wider text-[#525C58] mb-3.5">
                用藥小測驗與居家照護重點
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button
                  type="button"
                  onClick={onOpenQuiz}
                  className="group text-left p-5 sm:p-6 rounded-xl bg-white border border-[#E6E4DE] hover:border-[#14533C] transition-colors flex flex-col justify-between min-h-[132px] cursor-pointer"
                >
                  <div className="flex items-center justify-between text-xs text-[#525C58] mb-3">
                    <span className="font-mono tabular-nums">01</span>
                    <HelpCircle className="w-5 h-5 text-[#14533C]" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#161B19] group-hover:text-[#14533C] transition-colors">
                      1 分鐘用藥小測驗
                    </h3>
                    <p className="text-xs sm:text-sm text-[#525C58] mt-1.5 leading-relaxed">
                      6 題日常吃藥觀念互動問答，作答後立即看藥師解析
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => openTool('safety')}
                  className="group text-left p-5 sm:p-6 rounded-xl bg-white border border-[#E6E4DE] hover:border-[#14533C] transition-colors flex flex-col justify-between min-h-[132px] cursor-pointer"
                >
                  <div className="flex items-center justify-between text-xs text-[#525C58] mb-3">
                    <span className="font-mono tabular-nums">02</span>
                    <ShieldCheck className="w-5 h-5 text-[#14533C]" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#161B19] group-hover:text-[#14533C] transition-colors">
                      止痛藥安全劑量速算
                    </h3>
                    <p className="text-xs sm:text-sm text-[#525C58] mt-1.5 leading-relaxed">
                      普拿疼成人單日上限試算，與消炎止痛藥注意事項
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => openTool('wound')}
                  className="group text-left p-5 sm:p-6 rounded-xl bg-white border border-[#E6E4DE] hover:border-[#14533C] transition-colors flex flex-col justify-between min-h-[132px] cursor-pointer"
                >
                  <div className="flex items-center justify-between text-xs text-[#525C58] mb-3">
                    <span className="font-mono tabular-nums">03</span>
                    <Bandage className="w-5 h-5 text-[#14533C]" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#161B19] group-hover:text-[#14533C] transition-colors">
                      居家傷口照護圖解
                    </h3>
                    <p className="text-xs sm:text-sm text-[#525C58] mt-1.5 leading-relaxed">
                      換藥不一定要擦優碘，8 項耗材檢核與 4 步驟示範
                    </p>
                  </div>
                </button>
              </div>
            </div>
          </div>

          {/* Quiet Kiosk Footer with Subtle Staff Reset & Full Handbook Entry */}
          <footer className="pt-5 border-t border-[#E6E4DE] space-y-3 text-xs sm:text-sm text-[#525C58] leading-relaxed">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <span>
                領藥叫號時隨時可放下平板，閒置 2 分鐘將自動回到本畫面。
              </span>
              <span>若對吃法或保健食品併用有疑問，歡迎直接詢問櫃檯藥師。</span>
            </div>

            <div className="pt-2 border-t border-[#E6E4DE]/60 flex flex-wrap items-center justify-end gap-x-4 gap-y-2 text-xs text-[#707A75]">
              <button
                type="button"
                onClick={openStaffResetModal}
                className="min-h-[36px] inline-flex items-center gap-1.5 hover:text-[#161B19] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>櫃檯人員：重設排行榜</span>
              </button>
              <span aria-hidden="true" className="text-[#C8C5BC]">
                ·
              </span>
              <button
                type="button"
                onClick={onExitToHandbook}
                className="min-h-[36px] inline-flex items-center gap-1.5 hover:text-[#161B19] transition-colors cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                <span>完整手札（含作品集與筆記）</span>
              </button>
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

      {/* Staff Leaderboard Reset Dialog (Safe Two-Step Control, No Browser Alerts) */}
      {isStaffResetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#161B19]/60 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="staff-reset-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsStaffResetOpen(false);
          }}
        >
          <div className="w-full max-w-md bg-white border border-[#E6E4DE] rounded-xl overflow-hidden shadow-xl">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E6E4DE]">
              <h2
                id="staff-reset-title"
                className="font-serif text-lg font-semibold text-[#161B19]"
              >
                櫃檯人員｜重設本機排行榜
              </h2>
              <button
                type="button"
                onClick={() => setIsStaffResetOpen(false)}
                aria-label="關閉視窗"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#525C58] hover:text-[#161B19] hover:bg-[#F3F2EE] rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <p className="text-sm text-[#525C58] leading-relaxed">
                方便每日診間打烊或定期歸零這台平板上的遊戲排行紀錄（清除後無法復原）。
              </p>

              <div className="divide-y divide-[#E6E4DE] border border-[#E6E4DE] rounded-lg bg-[#FAF9F6]">
                <div className="p-3.5 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-[#161B19]">
                      到你手上之前（社區藥局）
                    </p>
                    <p className="text-xs font-mono text-[#525C58]">
                      目前累積 {pharmacyCount} 筆紀錄
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={pharmacyCount === 0}
                    onClick={handleClearPharmacy}
                    className="min-h-[40px] px-3 py-1.5 text-xs font-semibold text-[#991B1B] bg-white border border-[#991B1B]/30 rounded-lg hover:bg-[#FEF2F2] disabled:opacity-40 transition-colors cursor-pointer shrink-0"
                  >
                    清除此排行
                  </button>
                </div>

                <div className="p-3.5 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-[#161B19]">
                      119 派遣模擬器
                    </p>
                    <p className="text-xs font-mono text-[#525C58]">
                      目前累積 {dispatchCount} 筆紀錄
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={dispatchCount === 0}
                    onClick={handleClearDispatch}
                    className="min-h-[40px] px-3 py-1.5 text-xs font-semibold text-[#991B1B] bg-white border border-[#991B1B]/30 rounded-lg hover:bg-[#FEF2F2] disabled:opacity-40 transition-colors cursor-pointer shrink-0"
                  >
                    清除此排行
                  </button>
                </div>
              </div>

              {resetNotice && (
                <p className="text-xs sm:text-sm font-medium text-[#14533C]">
                  {resetNotice}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsStaffResetOpen(false)}
                  className="min-h-[44px] px-4 py-2 text-sm font-medium text-[#525C58] bg-white border border-[#E6E4DE] rounded-lg hover:bg-[#F3F2EE] transition-colors cursor-pointer"
                >
                  關閉
                </button>
                <button
                  type="button"
                  disabled={pharmacyCount === 0 && dispatchCount === 0}
                  onClick={handleClearAllLeaderboards}
                  className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#991B1B] rounded-lg hover:bg-[#7F1D1D] disabled:opacity-40 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                  <span>全部歸零</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
