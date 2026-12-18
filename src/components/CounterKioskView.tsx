import { useCallback, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bandage,
  BookOpen,
  Clock,
  HelpCircle,
  PhoneCall,
  Play,
  ShieldCheck,
  Type,
} from 'lucide-react';
import { useIdleReturn } from '../games/pharmacy/hooks/useIdleReturn';
import { TimingFinderSection } from './TimingFinderSection';
import { WoundCareSection } from './WoundCareSection';
import { DosingAndHandoutsSection } from './DosingAndHandoutsSection';
import { PWAInstallButton } from './PWAInstallButton';

type KioskTool = 'home' | 'timing' | 'wound' | 'safety';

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

  const resetToHome = useCallback(() => {
    setActiveTool('home');
    window.scrollTo(0, 0);
  }, []);

  useIdleReturn(activeTool !== 'home', KIOSK_IDLE_RESET_MS, resetToHome);

  const openTool = (tool: KioskTool) => {
    setActiveTool(tool);
    window.scrollTo(0, 0);
  };

  return (
    <div className="min-h-[100dvh] bg-[#F8F7F4] text-[#161B19] flex flex-col">
      {/* Compact Counter Kiosk Top Bar */}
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
                藥學衛教手札 · 櫃檯候藥自助站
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

            <button
              type="button"
              onClick={onExitToHandbook}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-[#525C58] bg-white border border-[#E6E4DE] rounded-lg hover:text-[#161B19] hover:border-[#C8C5BC] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">完整手札</span>
            </button>
          </div>
        </div>
      </header>

      {activeTool === 'home' ? (
        <main className="flex-1 max-w-6xl w-full mx-auto px-5 sm:px-8 py-8 sm:py-10 flex flex-col justify-between gap-8">
          <div className="space-y-7">
            {/* Warm Waiting-Room Greeting */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-medium tracking-wider text-[#14533C] mb-2">
                  候藥空檔免費體驗 · 全程不留個人資料
                </p>
                <h1 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#161B19] leading-[1.25]">
                  正在等領藥嗎？先玩 3 分鐘互動遊戲或查用藥重點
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
                className="group text-left p-6 sm:p-7 rounded-2xl bg-[#14533C] text-white hover:bg-[#0F3F2D] transition-colors flex flex-col justify-between min-h-[210px] cursor-pointer"
              >
                <div>
                  <p className="text-xs font-medium text-white/80 mb-2">
                    推薦首選 · 約 3 分鐘 · 全程靜音可暫停
                  </p>
                  <h2 className="font-serif text-2xl sm:text-3xl font-semibold leading-snug mb-2.5">
                    到你手上之前｜社區藥局遊戲
                  </h2>
                  <p className="text-sm sm:text-[15px] text-white/85 leading-relaxed">
                    站到櫃檯後方親手數藥排、核對劑量與攔下交互作用，體驗一袋藥交到你手上前藥師都在忙什麼。
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-white/15 flex items-center justify-between text-sm font-semibold">
                  <span className="inline-flex items-center gap-2">
                    <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                    <span>直接開始體驗</span>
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
                className="group text-left p-6 sm:p-7 rounded-2xl bg-white border border-[#E6E4DE] hover:border-[#14533C] transition-colors flex flex-col justify-between min-h-[210px] cursor-pointer"
              >
                <div>
                  <p className="text-xs font-medium text-[#525C58] mb-2">
                    緊急報案互動 · 3 通情境 · 內建快捷提問免打字
                  </p>
                  <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#161B19] leading-snug mb-2.5">
                    119 派遣模擬器｜站在電話另一端
                  </h2>
                  <p className="text-sm sm:text-[15px] text-[#525C58] leading-relaxed">
                    換你接聽電梯受困、路口車禍與 OHCA 報案電話，體會為什麼 119 總先追問地點與呼吸狀態。
                  </p>
                </div>
                <div className="mt-6 pt-4 border-t border-[#E6E4DE] flex items-center justify-between text-sm font-semibold text-[#14533C]">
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

            {/* 4 Oversized Self-Service Health Lookup Tiles */}
            <div>
              <p className="text-xs font-medium tracking-wider text-[#525C58] mb-3.5">
                居家用藥與照護自助速查
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <button
                  type="button"
                  onClick={() => openTool('timing')}
                  className="group text-left p-5 rounded-xl bg-white border border-[#E6E4DE] hover:border-[#14533C] transition-colors flex flex-col justify-between min-h-[124px] cursor-pointer"
                >
                  <div className="flex items-center justify-between text-xs text-[#525C58] mb-3">
                    <span className="font-mono tabular-nums">01</span>
                    <Clock className="w-5 h-5 text-[#14533C]" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-serif text-lg font-semibold text-[#161B19] group-hover:text-[#14533C] transition-colors">
                      藥品早晚服藥速查
                    </h3>
                    <p className="text-xs text-[#525C58] mt-1 leading-relaxed">
                      查詢 14 類常見慢性病藥該早上、睡前還是餐前吃
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={onOpenQuiz}
                  className="group text-left p-5 rounded-xl bg-white border border-[#E6E4DE] hover:border-[#14533C] transition-colors flex flex-col justify-between min-h-[124px] cursor-pointer"
                >
                  <div className="flex items-center justify-between text-xs text-[#525C58] mb-3">
                    <span className="font-mono tabular-nums">02</span>
                    <HelpCircle className="w-5 h-5 text-[#14533C]" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-serif text-lg font-semibold text-[#161B19] group-hover:text-[#14533C] transition-colors">
                      1 分鐘用藥小測驗
                    </h3>
                    <p className="text-xs text-[#525C58] mt-1 leading-relaxed">
                      6 題日常生活用藥觀念互動問答，立即看藥師解析
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => openTool('safety')}
                  className="group text-left p-5 rounded-xl bg-white border border-[#E6E4DE] hover:border-[#14533C] transition-colors flex flex-col justify-between min-h-[124px] cursor-pointer"
                >
                  <div className="flex items-center justify-between text-xs text-[#525C58] mb-3">
                    <span className="font-mono tabular-nums">03</span>
                    <ShieldCheck className="w-5 h-5 text-[#14533C]" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-serif text-lg font-semibold text-[#161B19] group-hover:text-[#14533C] transition-colors">
                      止痛藥劑量與抗凝血
                    </h3>
                    <p className="text-xs text-[#525C58] mt-1 leading-relaxed">
                      普拿疼每日上限速算與 Warfarin 飲食、漏服對照
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => openTool('wound')}
                  className="group text-left p-5 rounded-xl bg-white border border-[#E6E4DE] hover:border-[#14533C] transition-colors flex flex-col justify-between min-h-[124px] cursor-pointer"
                >
                  <div className="flex items-center justify-between text-xs text-[#525C58] mb-3">
                    <span className="font-mono tabular-nums">04</span>
                    <Bandage className="w-5 h-5 text-[#14533C]" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-serif text-lg font-semibold text-[#161B19] group-hover:text-[#14533C] transition-colors">
                      無痛傷口照護圖解
                    </h3>
                    <p className="text-xs text-[#525C58] mt-1 leading-relaxed">
                      為什麼不一定要擦優碘？8 項耗材與 4 步驟示範
                    </p>
                  </div>
                </button>
              </div>
            </div>
          </div>

          <footer className="pt-5 border-t border-[#E6E4DE] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#525C58]">
            <span>
              領藥叫號時隨時可放下平板，閒置 2 分鐘將自動回到本畫面。
            </span>
            <span>若有個別用藥或保健食品併用疑問，請直接詢問櫃檯藥師。</span>
          </footer>
        </main>
      ) : (
        <main className="flex-1">
          {activeTool === 'timing' && (
            <TimingFinderSection onOpenQuiz={onOpenQuiz} />
          )}
          {activeTool === 'wound' && <WoundCareSection />}
          {activeTool === 'safety' && <DosingAndHandoutsSection />}
          <div className="max-w-6xl mx-auto px-5 sm:px-8 pb-12">
            <button
              type="button"
              onClick={resetToHome}
              className="min-h-[48px] inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold bg-[#14533C] text-white rounded-lg hover:bg-[#0F3F2D] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>回到櫃檯候藥主畫面</span>
            </button>
          </div>
        </main>
      )}
    </div>
  );
}
