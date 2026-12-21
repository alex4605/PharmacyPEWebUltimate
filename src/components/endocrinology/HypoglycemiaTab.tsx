import { useState } from 'react';
import {
  Activity,
  AlertCircle,
  AlertOctagon,
  AlertTriangle,
  Ban,
  Candy,
  CheckCircle2,
  Eye,
  HeartPulse,
  PhoneCall,
  RefreshCw,
  ShieldAlert,
  Timer,
  Utensils,
  X,
  ZoomIn,
} from 'lucide-react';
import {
  FAST_CARB_ITEMS,
  HYPOGLYCEMIA_GUIDE_IMAGE,
  HYPOGLYCEMIA_SYMPTOMS,
} from '../../data/endocrinologyContent';
import { SafeImage } from '../SafeImage';
import { useModalOverlay } from '../../hooks/useModalOverlay';

const SYMPTOM_ICONS = [HeartPulse, Utensils, Eye, AlertCircle] as const;

export function HypoglycemiaTab() {
  const [isZoomOpen, setIsZoomOpen] = useState(false);

  useModalOverlay(isZoomOpen, () => setIsZoomOpen(false));

  return (
    <div className="space-y-6 sm:space-y-7">
      {/* Illustrated One-Glance Poster Card */}
      <div className="bg-white border border-[#E6E4DE] rounded-xl overflow-hidden">
        <button
          type="button"
          onClick={() => setIsZoomOpen(true)}
          className="group relative w-full bg-[#FAF9F6] overflow-hidden cursor-pointer text-left block"
          aria-label="放大檢視低血糖衛教 15-15 原則圖解"
        >
          <SafeImage
            src={HYPOGLYCEMIA_GUIDE_IMAGE.src}
            alt={HYPOGLYCEMIA_GUIDE_IMAGE.alt}
            className="w-full max-h-[420px] object-contain p-3 sm:p-4 mx-auto group-hover:scale-[1.01] transition-transform duration-200"
          />
          <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-medium bg-[#161B19]/80 text-white rounded-lg">
            <ZoomIn className="w-4 h-4" aria-hidden="true" />
            <span>點圖放大</span>
          </span>
        </button>
        <div className="px-4 sm:px-5 py-3 border-t border-[#E6E4DE] bg-white">
          <p className="text-xs sm:text-sm font-medium text-[#525C58]">
            {HYPOGLYCEMIA_GUIDE_IMAGE.caption}
          </p>
        </div>
      </div>
      {/* Threshold + Visual Symptom Icon Tiles */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 bg-white border border-[#E6E4DE] rounded-xl p-5 sm:p-6">
        <div className="lg:col-span-5 lg:border-r lg:border-[#E6E4DE] lg:pr-6 space-y-2.5">
          <div className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#991B1B]">
            <Activity className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>低血糖紅線（ADA 指引）</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-3xl sm:text-4xl font-semibold tabular-nums text-[#991B1B]">
              ＜ 70
            </span>
            <span className="font-mono text-sm text-[#525C58]">mg/dL</span>
          </div>
          <div className="space-y-1.5 text-sm text-[#525C58] leading-relaxed">
            <p className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-[#92400E] shrink-0" aria-hidden="true" />
              <span>
                <strong className="text-[#161B19]">＜ 70</strong>（或有症狀）立刻補糖
              </span>
            </p>
            <p className="flex items-center gap-2">
              <AlertOctagon className="w-4 h-4 text-[#991B1B] shrink-0" aria-hidden="true" />
              <span>
                <strong className="text-[#991B1B]">＜ 54</strong> 屬顯著低血糖警訊
              </span>
            </p>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-3">
          <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#161B19]">
            常見早期警訊
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {HYPOGLYCEMIA_SYMPTOMS.map((symptom, idx) => {
              const Icon = SYMPTOM_ICONS[idx % SYMPTOM_ICONS.length];
              return (
                <div
                  key={symptom}
                  className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg bg-[#FAF9F6] border border-[#E6E4DE] text-sm sm:text-base text-[#2D3532]"
                >
                  <Icon
                    className="w-4 h-4 text-[#14533C] shrink-0"
                    aria-hidden="true"
                  />
                  <span>{symptom}</span>
                </div>
              );
            })}
          </div>
          <p className="flex items-start gap-2 text-xs sm:text-sm text-[#92400E] pt-0.5 leading-relaxed">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              服用乙型阻斷劑（減慢心跳藥）者未必會心悸發抖，建議規律測血糖。
            </span>
          </p>
        </div>
      </div>

      {/* 15-15 Rule Visual 3-Step Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-white border border-[#E6E4DE] rounded-xl p-5 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="w-10 h-10 rounded-lg bg-[#EDF5F1] text-[#14533C] flex items-center justify-center">
              <Candy className="w-5 h-5" aria-hidden="true" />
            </span>
            <span className="font-mono text-xs font-semibold text-[#14533C]">
              STEP 01
            </span>
          </div>
          <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#161B19]">
            補充 15 克速效糖
          </h3>
          <p className="text-sm text-[#525C58] leading-relaxed">
            意識清楚可吞嚥時，立刻吃葡萄糖錠 3–4 顆或含糖果汁半杯。
          </p>
        </div>

        <div className="bg-white border border-[#E6E4DE] rounded-xl p-5 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="w-10 h-10 rounded-lg bg-[#EDF5F1] text-[#14533C] flex items-center justify-center">
              <Timer className="w-5 h-5" aria-hidden="true" />
            </span>
            <span className="font-mono text-xs font-semibold text-[#14533C]">
              STEP 02
            </span>
          </div>
          <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#161B19]">
            等 15 分鐘再重測
          </h3>
          <p className="text-sm text-[#525C58] leading-relaxed">
            靜坐休息 <strong className="text-[#161B19]">15 分鐘</strong>{' '}
            後再測，勿焦急狂吃甜點防反彈。
          </p>
        </div>

        <div className="bg-white border border-[#E6E4DE] rounded-xl p-5 space-y-2.5 sm:col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between">
            <span className="w-10 h-10 rounded-lg bg-[#EDF5F1] text-[#14533C] flex items-center justify-center">
              <RefreshCw className="w-5 h-5" aria-hidden="true" />
            </span>
            <span className="font-mono text-xs font-semibold text-[#14533C]">
              STEP 03
            </span>
          </div>
          <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#161B19]">
            未回穩就再補一次
          </h3>
          <p className="text-sm text-[#525C58] leading-relaxed">
            仍低於 70 再補 15 克；回穩後距正餐逾 1 小時可補半片吐司或餅乾。
          </p>
        </div>
      </div>

      {/* 15g Carb Comparison List */}
      <div className="bg-white border border-[#E6E4DE] rounded-xl overflow-hidden">
        <div className="px-5 sm:px-6 py-4 border-b border-[#E6E4DE] flex items-center justify-between gap-2">
          <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#161B19]">
            隨身 15 克速效糖分對照
          </h3>
          <div className="hidden sm:flex items-center gap-3 text-xs text-[#525C58]">
            <span className="inline-flex items-center gap-1 text-[#14533C] font-medium">
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>速效急救</span>
            </span>
            <span className="inline-flex items-center gap-1 text-[#92400E] font-medium">
              <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>升糖較慢</span>
            </span>
          </div>
        </div>
        <div className="divide-y divide-[#E6E4DE]">
          {FAST_CARB_ITEMS.map((item) => (
            <div
              key={item.id}
              className="px-5 sm:px-6 py-3.5 grid grid-cols-1 lg:grid-cols-12 gap-1.5 lg:gap-4 items-center"
            >
              <div className="lg:col-span-4 flex items-center gap-2.5">
                {item.recommended ? (
                  <CheckCircle2
                    className="w-5 h-5 text-[#14533C] shrink-0"
                    aria-hidden="true"
                  />
                ) : (
                  <AlertTriangle
                    className="w-5 h-5 text-[#92400E] shrink-0"
                    aria-hidden="true"
                  />
                )}
                <span className="font-semibold text-sm sm:text-base text-[#161B19]">
                  {item.name}
                </span>
              </div>
              <div className="lg:col-span-3 text-sm sm:text-base font-medium text-[#14533C]">
                {item.amount}
              </div>
              <div className="lg:col-span-5 text-xs sm:text-sm text-[#525C58] leading-relaxed">
                {item.note}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Emergency Visual Action Bar + Acarbose Callout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-5 rounded-xl bg-[#FEF2F2] border border-[#991B1B]/30 space-y-3">
          <div className="flex items-center gap-2 text-[#991B1B] font-semibold text-sm sm:text-base">
            <AlertOctagon className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>意識不清或昏迷怎麼辦？</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs sm:text-sm">
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/85 border border-[#991B1B]/20 text-[#991B1B] font-semibold">
              <Ban className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>絕不強灌食物</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/85 border border-[#991B1B]/20 text-[#2D3532] font-medium">
              <Activity className="w-4 h-4 text-[#991B1B] shrink-0" aria-hidden="true" />
              <span>側躺＋升糖素</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white/85 border border-[#991B1B]/20 text-[#991B1B] font-semibold">
              <PhoneCall className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>立刻打 119</span>
            </div>
          </div>
        </div>

        <div className="p-5 rounded-xl bg-[#FAF9F6] border border-[#E6E4DE] space-y-2">
          <div className="flex items-center gap-2 text-sm sm:text-base font-semibold text-[#92400E]">
            <Candy className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>服用「阿卡波糖（Acarbose）」族群</span>
          </div>
          <p className="text-sm text-[#525C58] leading-relaxed">
            低血糖時一般方糖吸收變慢，
            <strong className="text-[#161B19]">
              急救請直接用「純葡萄糖錠／液」或蜂蜜
            </strong>
            ，平常建議隨身備妥。
          </p>
        </div>
      </div>

      {/* Fullscreen Lightbox for Hypoglycemia Illustrated Guide */}
      {isZoomOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#161B19]/80 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="低血糖衛教 15-15 原則圖解放大檢視"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsZoomOpen(false);
          }}
        >
          <div className="relative w-full max-w-4xl bg-white rounded-xl overflow-hidden border border-[#E6E4DE] max-h-[92dvh] flex flex-col">
            <div className="flex items-center justify-between px-5 py-3 border-b border-[#E6E4DE]">
              <p className="text-xs sm:text-sm font-medium text-[#525C58] truncate pr-4">
                {HYPOGLYCEMIA_GUIDE_IMAGE.caption}
              </p>
              <button
                type="button"
                onClick={() => setIsZoomOpen(false)}
                aria-label="關閉圖解檢視"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#525C58] hover:text-[#161B19] hover:bg-[#F3F2EE] rounded-lg transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <div className="bg-[#FAF9F6] p-3 sm:p-5 overflow-y-auto flex justify-center">
              <SafeImage
                src={HYPOGLYCEMIA_GUIDE_IMAGE.src}
                alt={HYPOGLYCEMIA_GUIDE_IMAGE.alt}
                className="w-full max-w-[820px] h-auto object-contain rounded-lg"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
