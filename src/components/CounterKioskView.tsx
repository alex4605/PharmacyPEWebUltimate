import { useCallback, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bandage,
  BookOpen,
  HelpCircle,
  PhoneCall,
  Play,
  ShieldCheck,
  Type,
} from 'lucide-react';
import { useIdleReturn } from '../games/pharmacy/hooks/useIdleReturn';
import { WoundCareSection } from './WoundCareSection';
import { DosingAndHandoutsSection } from './DosingAndHandoutsSection';
import { PWAInstallButton } from './PWAInstallButton';

type KioskTool = 'home' | 'wound' | 'safety';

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
        <main className="flex-1 max-w-6xl w-full mx-auto px-5 sm:px-8 py-6 sm:py-9 flex flex-col justify-between gap-7">
          <div className="space-y-6">
            {/* Warm Waiting-Room Greeting */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-2">
                <p className="text-xs sm:text-sm font-medium tracking-wider text-[#14533C]">
                  候藥空檔免費體驗 · 不留任何個人資料
                </p>
                <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-[#161B19] leading-[1.3]">
                  正在等領藥嗎？先玩 3 分鐘互動遊戲，或做個用藥小測驗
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
                  <p className="text-xs sm:text-sm font-medium text-white/85 mb-2">
                    推薦首選 · 約 3 分鐘 · 靜音可隨時暫停
                  </p>
                  <h2 className="font-serif text-2xl sm:text-3xl font-semibold leading-snug mb-2.5">
                    到你手上之前｜社區藥局遊戲
                  </h2>
                  <p className="text-sm sm:text-base text-white/90 leading-relaxed">
                    換你站到櫃檯後方數藥排、核對劑量與提醒吃法，體驗一袋藥交到你手上前，藥師都在幫你把關什麼。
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
                className="group text-left p-6 sm:p-7 rounded-2xl bg-white border border-[#E6E4DE] hover:border-[#14533C] transition-colors flex flex-col justify-between min-h-[210px] cursor-pointer"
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

            {/* 3 Clean Self-Service Health Tools */}
            <div>
              <p className="text-xs sm:text-sm font-medium tracking-wider text-[#525C58] mb-3.5">
                用藥小測驗與居家照護重點
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button
                  type="button"
                  onClick={onOpenQuiz}
                  className="group text-left p-5 sm:p-6 rounded-xl bg-white border border-[#E6E4DE] hover:border-[#14533C] transition-colors flex flex-col justify-between min-h-[136px] cursor-pointer"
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
                  className="group text-left p-5 sm:p-6 rounded-xl bg-white border border-[#E6E4DE] hover:border-[#14533C] transition-colors flex flex-col justify-between min-h-[136px] cursor-pointer"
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
                  className="group text-left p-5 sm:p-6 rounded-xl bg-white border border-[#E6E4DE] hover:border-[#14533C] transition-colors flex flex-col justify-between min-h-[136px] cursor-pointer"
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

          <footer className="pt-5 border-t border-[#E6E4DE] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm text-[#525C58] leading-relaxed">
            <span>
              領藥叫號時隨時可放下平板，閒置 2 分鐘將自動回到本畫面。
            </span>
            <span>若對吃法或保健食品併用有疑問，歡迎直接詢問櫃檯藥師。</span>
          </footer>
        </main>
      ) : (
        <main className="flex-1">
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
    </div>
  );
}
