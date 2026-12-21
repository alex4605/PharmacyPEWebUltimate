import {
  Activity,
  ArrowRight,
  Bandage,
  BookOpen,
  Calculator,
  CheckCircle2,
  CheckSquare,
  Clock,
  Droplet,
  Droplets,
  Eye,
  FlaskConical,
  FolderPlus,
  HeartPulse,
  HelpCircle,
  ListChecks,
  Lock,
  Maximize2,
  MessageSquare,
  PhoneCall,
  Pill,
  Play,
  RotateCcw,
  RotateCw,
  ShieldAlert,
  ShieldCheck,
  Snowflake,
  Sunrise,
  Thermometer,
  Timer,
  UserCheck,
  Utensils,
  UtensilsCrossed,
  VolumeX,
} from 'lucide-react';
import {
  ENDOCRINOLOGY_TABS,
  type EndocrinologyTabId,
} from '../../data/endocrinologyContent';
import {
  COUNTER_CONSULT_POSTERS,
  type CounterConsultPoster,
} from '../../data/kioskConsultPosters';
import type {
  KioskSlideActionTarget,
  KioskSlideshowSettings,
  ResolvedKioskSlide,
} from '../../types/kioskMedia';
import { PWAInstallButton } from '../PWAInstallButton';
import { LongPressButton } from '../LongPressButton';
import {
  DispatchGamePictogram,
  EndoTopicPictogram,
  PharmacyGamePictogram,
} from '../KioskPictograms';
import { KioskMediaSlideshow } from './KioskMediaSlideshow';

interface TopicVisualCue {
  icon: typeof Clock;
  label: string;
  tone?: 'alert' | 'warm' | 'primary';
}

const ENDO_TOPIC_VISUAL_CUES: Record<EndocrinologyTabId, readonly TopicVisualCue[]> = {
  hypoglycemia: [
    { icon: Droplet, label: '血糖 <70', tone: 'alert' },
    { icon: Timer, label: '15克糖 · 等15分', tone: 'primary' },
  ],
  thyroid: [
    { icon: Sunrise, label: '空腹配水', tone: 'primary' },
    { icon: Clock, label: '鈣鐵隔 4h', tone: 'warm' },
  ],
  insulin: [
    { icon: Snowflake, label: '7 款保存', tone: 'primary' },
    { icon: RotateCw, label: '4 部位輪替', tone: 'primary' },
  ],
  'diabetic-foot': [
    { icon: Eye, label: '每日看足', tone: 'primary' },
    { icon: Thermometer, label: '溫水試溫', tone: 'warm' },
  ],
  'lab-prep': [
    { icon: UtensilsCrossed, label: '空腹 8h', tone: 'alert' },
    { icon: FlaskConical, label: '停生物素', tone: 'warm' },
  ],
  'oral-dm': [
    { icon: Utensils, label: '餐前 / 隨餐', tone: 'primary' },
    { icon: HeartPulse, label: '生病日守則', tone: 'warm' },
  ],
};

function getCueToneClass(tone?: TopicVisualCue['tone']): string {
  if (tone === 'alert') return 'text-[#991B1B]';
  if (tone === 'warm') return 'text-[#92400E]';
  return 'text-[#14533C]';
}

interface KioskHomeContentProps {
  slides: ResolvedKioskSlide[];
  slideshowSettings: KioskSlideshowSettings;
  isSlideshowPaused: boolean;
  onSlideAction: (target: KioskSlideActionTarget) => void;
  onOpenMediaManager: () => void;
  onLaunchPharmacyGame: () => void;
  onLaunchDispatchGame: () => void;
  onOpenEndocrinology: (tab: EndocrinologyTabId) => void;
  onOpenQuiz: () => void;
  onOpenSafety: () => void;
  onOpenWound: () => void;
  onOpenConsultPoster: (poster: CounterConsultPoster) => void;
  onOpenStaffReset: () => void;
  onExitToHandbook: () => void;
}

export function KioskHomeContent({
  slides,
  slideshowSettings,
  isSlideshowPaused,
  onSlideAction,
  onOpenMediaManager,
  onLaunchPharmacyGame,
  onLaunchDispatchGame,
  onOpenEndocrinology,
  onOpenQuiz,
  onOpenSafety,
  onOpenWound,
  onOpenConsultPoster,
  onOpenStaffReset,
  onExitToHandbook,
}: KioskHomeContentProps) {
  return (
    <main className="flex-1 max-w-6xl w-full mx-auto px-5 sm:px-8 py-5 sm:py-7 flex flex-col justify-between gap-7">
      <div className="space-y-7">
        {/* Top Auto-Rotating Health Education Slideshow (Images & Short Videos) */}
        <KioskMediaSlideshow
          slides={slides}
          settings={slideshowSettings}
          isPausedByOverlay={isSlideshowPaused}
          onSlideAction={onSlideAction}
          onOpenMediaManager={onOpenMediaManager}
        />

        {/* Warm Waiting-Room Greeting with Visual Trust Cues */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 min-w-0">
            <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-xs sm:text-sm font-medium text-[#14533C]">
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <UserCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>免登入</span>
              </span>
              <span aria-hidden="true" className="text-[#C8C5BC]">
                ·
              </span>
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>不留個資</span>
              </span>
              <span aria-hidden="true" className="text-[#C8C5BC]">
                ·
              </span>
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>叫號隨時可放</span>
              </span>
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-[#161B19] leading-[1.3]">
              候藥空檔，看圖解或玩遊戲
            </h1>
          </div>
          <div className="shrink-0">
            <PWAInstallButton />
          </div>
        </div>

        {/* 2 Primary Interactive Simulation Tiles (Stacked Kicker Prevents Large-Text Crowding) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <button
            type="button"
            onClick={onLaunchPharmacyGame}
            className="group text-left p-5 sm:p-6 rounded-2xl bg-[#14533C] text-white hover:bg-[#0F3F2D] transition-colors flex flex-col justify-between min-h-[184px] cursor-pointer"
          >
            <div className="space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-white/80">
                <span className="font-medium whitespace-nowrap">社區藥局體驗</span>
                <span className="inline-flex items-center gap-3 whitespace-nowrap">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span className="tabular-nums">3 分鐘</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <VolumeX className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>靜音</span>
                  </span>
                </span>
              </div>

              <div className="flex items-center gap-3.5 min-w-0">
                <PharmacyGamePictogram className="w-12 h-12 shrink-0" />
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold leading-snug">
                  到你手上之前
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs sm:text-sm text-white/90">
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <CheckSquare className="w-4 h-4 shrink-0 text-white/80" aria-hidden="true" />
                  <span>親手數藥排</span>
                </span>
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <ShieldCheck className="w-4 h-4 shrink-0 text-white/80" aria-hidden="true" />
                  <span>櫃檯核對把關</span>
                </span>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-white/15 flex items-center justify-between text-sm sm:text-base font-semibold">
              <span className="inline-flex items-center gap-2 whitespace-nowrap">
                <Play className="w-4 h-4 fill-current shrink-0" aria-hidden="true" />
                <span>點此開始</span>
              </span>
              <ArrowRight
                className="w-4 h-4 group-hover:translate-x-0.5 transition-transform shrink-0"
                aria-hidden="true"
              />
            </div>
          </button>

          <button
            type="button"
            onClick={onLaunchDispatchGame}
            className="group text-left p-5 sm:p-6 rounded-2xl bg-white border border-[#E6E4DE] hover:border-[#14533C] transition-colors flex flex-col justify-between min-h-[184px] cursor-pointer"
          >
            <div className="space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#525C58]">
                <span className="font-medium text-[#14533C] whitespace-nowrap">
                  緊急報案互動
                </span>
                <span className="inline-flex items-center gap-3 whitespace-nowrap">
                  <span className="inline-flex items-center gap-1">
                    <UserCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>免填名</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MessageSquare className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>免打字</span>
                  </span>
                </span>
              </div>

              <div className="flex items-center gap-3.5 min-w-0">
                <DispatchGamePictogram className="w-12 h-12 shrink-0" />
                <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#161B19] leading-snug">
                  119 派遣模擬器
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs sm:text-sm text-[#525C58]">
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <PhoneCall className="w-4 h-4 shrink-0 text-[#14533C]" aria-hidden="true" />
                  <span>3 通情境</span>
                </span>
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <Activity className="w-4 h-4 shrink-0 text-[#14533C]" aria-hidden="true" />
                  <span>地址 · CPR 引導</span>
                </span>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-[#E6E4DE] flex items-center justify-between text-sm sm:text-base font-semibold text-[#14533C]">
              <span className="inline-flex items-center gap-2 whitespace-nowrap">
                <PhoneCall className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>進入派遣台</span>
              </span>
              <ArrowRight
                className="w-4 h-4 group-hover:translate-x-0.5 transition-transform shrink-0"
                aria-hidden="true"
              />
            </div>
          </button>
        </div>

        {/* Dedicated Endocrinology Clinic Module (6 Pictogram-First Tiles) */}
        <div>
          <p className="text-xs sm:text-sm font-semibold tracking-wider text-[#14533C] mb-3.5">
            門診衛教圖解 · 點圖查看
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {ENDOCRINOLOGY_TABS.map((tab) => {
              const cues = ENDO_TOPIC_VISUAL_CUES[tab.id];
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onOpenEndocrinology(tab.id)}
                  className="group text-left p-4 sm:p-5 rounded-2xl bg-white border border-[#14533C]/25 hover:border-[#14533C] hover:bg-[#FAFBF9] transition-colors flex flex-col justify-between gap-3.5 min-h-[132px] cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <EndoTopicPictogram
                        tabId={tab.id}
                        className="w-12 h-12 sm:w-14 sm:h-14 shrink-0"
                      />
                      <div className="min-w-0">
                        <span className="font-mono text-xs font-semibold tabular-nums text-[#707A75] block">
                          {tab.number}
                        </span>
                        <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#161B19] group-hover:text-[#14533C] transition-colors leading-snug">
                          {tab.shortTitle}
                        </h3>
                      </div>
                    </div>
                    <ArrowRight
                      className="w-4 h-4 text-[#707A75] group-hover:text-[#14533C] group-hover:translate-x-0.5 transition-transform shrink-0"
                      aria-hidden="true"
                    />
                  </div>

                  {/* 2 Scannable Icon + Keyword Micro-Cues (Each Non-Breaking for Large-Text Safety) */}
                  <div className="pt-2.5 border-t border-[#E6E4DE]/70 flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-xs sm:text-sm font-medium">
                    {cues.map((cue) => {
                      const CueIcon = cue.icon;
                      return (
                        <span
                          key={cue.label}
                          className="inline-flex items-center gap-1.5 text-[#2D3532] whitespace-nowrap"
                        >
                          <CueIcon
                            className={`w-4 h-4 shrink-0 ${getCueToneClass(cue.tone)}`}
                            aria-hidden="true"
                          />
                          <span className="tabular-nums">{cue.label}</span>
                        </span>
                      );
                    })}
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
              className="group text-left p-4 sm:p-5 rounded-2xl bg-white border border-[#E6E4DE] hover:border-[#14533C] transition-colors flex items-center gap-4 min-h-[96px] cursor-pointer"
            >
              <span className="w-12 h-12 rounded-xl bg-[#EDF5F1] text-[#14533C] flex items-center justify-center shrink-0">
                <HelpCircle className="w-6 h-6" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1 space-y-1">
                <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#161B19] group-hover:text-[#14533C] transition-colors">
                  用藥小測驗
                </h3>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-[#525C58]">
                  <span className="inline-flex items-center gap-1 whitespace-nowrap">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#14533C] shrink-0" aria-hidden="true" />
                    <span className="tabular-nums">6 題快答</span>
                  </span>
                  <span className="inline-flex items-center gap-1 whitespace-nowrap">
                    <BookOpen className="w-3.5 h-3.5 text-[#14533C] shrink-0" aria-hidden="true" />
                    <span>即看解析</span>
                  </span>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-[#707A75] group-hover:text-[#14533C] shrink-0" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onOpenSafety}
              className="group text-left p-4 sm:p-5 rounded-2xl bg-white border border-[#E6E4DE] hover:border-[#14533C] transition-colors flex items-center gap-4 min-h-[96px] cursor-pointer"
            >
              <span className="w-12 h-12 rounded-xl bg-[#FEF9EC] text-[#92400E] flex items-center justify-center shrink-0">
                <Calculator className="w-6 h-6" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1 space-y-1">
                <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#161B19] group-hover:text-[#14533C] transition-colors">
                  止痛藥劑量速算
                </h3>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-[#525C58]">
                  <span className="inline-flex items-center gap-1 whitespace-nowrap">
                    <Pill className="w-3.5 h-3.5 text-[#14533C] shrink-0" aria-hidden="true" />
                    <span className="tabular-nums">500mg/錠</span>
                  </span>
                  <span className="inline-flex items-center gap-1 whitespace-nowrap">
                    <ShieldAlert className="w-3.5 h-3.5 text-[#92400E] shrink-0" aria-hidden="true" />
                    <span>上限試算</span>
                  </span>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-[#707A75] group-hover:text-[#14533C] shrink-0" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onOpenWound}
              className="group text-left p-4 sm:p-5 rounded-2xl bg-white border border-[#E6E4DE] hover:border-[#14533C] transition-colors flex items-center gap-4 min-h-[96px] sm:col-span-2 lg:col-span-1 cursor-pointer"
            >
              <span className="w-12 h-12 rounded-xl bg-[#EDF5F1] text-[#14533C] flex items-center justify-center shrink-0">
                <Bandage className="w-6 h-6" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1 space-y-1">
                <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#161B19] group-hover:text-[#14533C] transition-colors">
                  居家傷口照護
                </h3>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-[#525C58]">
                  <span className="inline-flex items-center gap-1 whitespace-nowrap">
                    <Droplets className="w-3.5 h-3.5 text-[#14533C] shrink-0" aria-hidden="true" />
                    <span>沖洗保濕</span>
                  </span>
                  <span className="inline-flex items-center gap-1 whitespace-nowrap">
                    <ListChecks className="w-3.5 h-3.5 text-[#14533C] shrink-0" aria-hidden="true" />
                    <span className="tabular-nums">4 步驟圖解</span>
                  </span>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-[#707A75] group-hover:text-[#14533C] shrink-0" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* On-Demand Counter Product Explanation Posters (Opened When Customer Inquires) */}
        <div>
          <p className="text-xs sm:text-sm font-medium tracking-wider text-[#525C58] mb-3.5">
            櫃檯購買說明圖卡 · 點開講解
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {COUNTER_CONSULT_POSTERS.map((poster) => (
              <button
                key={poster.id}
                type="button"
                onClick={() => onOpenConsultPoster(poster)}
                className="group text-left p-3.5 sm:p-4 rounded-2xl bg-white border border-[#E6E4DE] hover:border-[#14533C] transition-colors flex items-center gap-4 min-h-[96px] cursor-pointer"
              >
                <div className="w-24 sm:w-28 aspect-[4/3] rounded-xl overflow-hidden bg-[#F3F6F8] border border-[#E6E4DE] shrink-0">
                  <img
                    src={poster.imageSrc}
                    alt={poster.imageAlt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                  />
                </div>
                <div className="min-w-0 flex-1 space-y-1.5">
                  <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#161B19] group-hover:text-[#14533C] transition-colors leading-snug">
                    {poster.title}
                  </h3>
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-[#525C58]">
                    <span className="whitespace-nowrap">{poster.cues[0]}</span>
                    <span aria-hidden="true" className="text-[#C8C5BC]">
                      ·
                    </span>
                    <span className="whitespace-nowrap">{poster.cues[1]}</span>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-[#14533C] whitespace-nowrap shrink-0">
                  <Maximize2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="hidden sm:inline">展開</span>
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Quiet Kiosk Footer with Subtle Staff Reset & Full Handbook Entry */}
      <footer className="pt-5 border-t border-[#E6E4DE] space-y-3 text-xs sm:text-sm text-[#525C58] leading-relaxed">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-[#14533C] shrink-0" aria-hidden="true" />
            <span>閒置 2 分鐘自動回首頁</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MessageSquare className="w-4 h-4 text-[#14533C] shrink-0" aria-hidden="true" />
            <span>用藥疑問歡迎直接問藥師</span>
          </span>
        </div>

        <div className="pt-2 border-t border-[#E6E4DE]/60 flex flex-wrap items-center justify-end gap-x-3 gap-y-2 text-xs text-[#707A75]">
          <span className="inline-flex items-center gap-1 text-xs text-[#707A75]">
            <Lock className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span>櫃檯管理（長按 1.5 秒）</span>
          </span>
          <LongPressButton
            onTrigger={onOpenMediaManager}
            ariaLabel="長按 1.5 秒開啟平板輪播媒體匯入與管理"
            className="min-h-[40px] px-2.5 rounded-lg inline-flex items-center gap-1.5 hover:text-[#161B19] hover:bg-[#EFECE6]/70 transition-colors cursor-pointer"
          >
            <FolderPlus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>輪播媒體管理</span>
          </LongPressButton>
          <span aria-hidden="true" className="text-[#C8C5BC]">
            ·
          </span>
          <LongPressButton
            onTrigger={onOpenStaffReset}
            ariaLabel="長按 1.5 秒開啟櫃檯人員重設排行榜"
            className="min-h-[40px] px-2.5 rounded-lg inline-flex items-center gap-1.5 hover:text-[#161B19] hover:bg-[#EFECE6]/70 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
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
            <BookOpen className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>完整手札</span>
          </LongPressButton>
        </div>
      </footer>
    </main>
  );
}
