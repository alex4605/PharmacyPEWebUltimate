import {
  ArrowRight,
  Clock,
  Droplet,
  RotateCw,
  ShieldAlert,
  Snowflake,
  Sun,
  Timer,
} from 'lucide-react';
import type { BuiltinCardVariant } from '../../types/kioskMedia';

interface KioskBuiltinSlideCardProps {
  variant: BuiltinCardVariant;
  categoryLabel: string;
  title: string;
  subtitle: string;
  actionLabel?: string;
  isFullPage?: boolean;
  onAction?: () => void;
}

/**
 * 內建高對比門診衛教輪播圖卡（純向量圖示與清晰層級排版，
 * 讓平板在未匯入任何外部圖檔前即具備專業衛教看板視覺）。
 */
export function KioskBuiltinSlideCard({
  variant,
  categoryLabel,
  title,
  subtitle,
  actionLabel,
  isFullPage = false,
  onAction,
}: KioskBuiltinSlideCardProps) {
  const outerClass = isFullPage
    ? 'w-full h-full flex items-center justify-center p-6 sm:p-10 lg:p-14 overflow-y-auto'
    : 'w-full h-full p-5 sm:p-7 lg:p-8 flex flex-col justify-between gap-4 overflow-y-auto';

  const innerClass = isFullPage
    ? 'w-full max-w-5xl space-y-8 sm:space-y-10'
    : 'w-full h-full flex flex-col justify-between gap-4';

  const headingClass = isFullPage
    ? 'font-serif text-2xl sm:text-4xl lg:text-5xl font-semibold text-[#161B19] leading-snug'
    : 'font-serif text-xl sm:text-2xl lg:text-3xl font-semibold text-[#161B19] leading-snug';

  const subtitleClass = isFullPage
    ? 'text-sm sm:text-lg text-[#525C58] leading-relaxed'
    : 'text-xs sm:text-sm text-[#525C58] leading-relaxed';

  if (variant === 'hypoglycemia') {
    return (
      <div className={`${outerClass} bg-[#FAF8F4] text-[#161B19]`}>
        <div className={innerClass}>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2 min-w-0 max-w-3xl">
              <p className="text-xs sm:text-sm font-semibold text-[#991B1B] tracking-wide">
                {categoryLabel} · 血糖低於 70 mg/dL 必看
              </p>
              <h2 className={headingClass}>{title}</h2>
              <p className={subtitleClass}>{subtitle}</p>
            </div>
            {actionLabel && onAction && (
              <button
                type="button"
                onClick={onAction}
                className="min-h-[46px] inline-flex items-center gap-1.5 px-4 py-2.5 text-xs sm:text-sm font-semibold bg-[#14533C] text-white rounded-lg hover:bg-[#0F3F2D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>{actionLabel}</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
            )}
          </div>

          <div
            className={`grid grid-cols-1 sm:grid-cols-3 border-t border-[#E6E4DE] ${
              isFullPage ? 'gap-5 sm:gap-7 pt-6 sm:pt-8' : 'gap-3 sm:gap-4 pt-2'
            }`}
          >
            <div className="flex items-start gap-3.5">
              <span
                className={`${
                  isFullPage ? 'w-12 h-12' : 'w-10 h-10'
                } rounded-xl bg-[#FEF2F2] text-[#991B1B] flex items-center justify-center shrink-0`}
              >
                <Droplet className={isFullPage ? 'w-6 h-6' : 'w-5 h-5'} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="font-mono text-xs font-semibold tabular-nums text-[#991B1B]">
                  步驟 01
                </p>
                <p
                  className={`${
                    isFullPage ? 'text-lg sm:text-xl' : 'text-sm sm:text-base'
                  } font-semibold text-[#161B19]`}
                >
                  辨識警訊 &lt;70
                </p>
                <p
                  className={`${
                    isFullPage ? 'text-sm sm:text-base' : 'text-xs'
                  } text-[#525C58] mt-0.5`}
                >
                  手抖、冒冷汗、頭暈心悸
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <span
                className={`${
                  isFullPage ? 'w-12 h-12' : 'w-10 h-10'
                } rounded-xl bg-[#FEF9EC] text-[#92400E] flex items-center justify-center shrink-0`}
              >
                <ShieldAlert className={isFullPage ? 'w-6 h-6' : 'w-5 h-5'} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="font-mono text-xs font-semibold tabular-nums text-[#92400E]">
                  步驟 02
                </p>
                <p
                  className={`${
                    isFullPage ? 'text-lg sm:text-xl' : 'text-sm sm:text-base'
                  } font-semibold text-[#161B19]`}
                >
                  速補 15 克糖
                </p>
                <p
                  className={`${
                    isFullPage ? 'text-sm sm:text-base' : 'text-xs'
                  } text-[#525C58] mt-0.5`}
                >
                  3 顆方糖或半杯含糖果汁
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <span
                className={`${
                  isFullPage ? 'w-12 h-12' : 'w-10 h-10'
                } rounded-xl bg-[#EDF5F1] text-[#14533C] flex items-center justify-center shrink-0`}
              >
                <Timer className={isFullPage ? 'w-6 h-6' : 'w-5 h-5'} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="font-mono text-xs font-semibold tabular-nums text-[#14533C]">
                  步驟 03
                </p>
                <p
                  className={`${
                    isFullPage ? 'text-lg sm:text-xl' : 'text-sm sm:text-base'
                  } font-semibold text-[#161B19]`}
                >
                  靜待 15 分再測
                </p>
                <p
                  className={`${
                    isFullPage ? 'text-sm sm:text-base' : 'text-xs'
                  } text-[#525C58] mt-0.5`}
                >
                  未達 70 再重複一次步驟
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`${outerClass} bg-[#F3F8F5] text-[#161B19]`}>
      <div className={innerClass}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2 min-w-0 max-w-3xl">
            <p className="text-xs sm:text-sm font-semibold text-[#14533C] tracking-wide">
              {categoryLabel} · 居家安全保存速記
            </p>
            <h2 className={headingClass}>{title}</h2>
            <p className={subtitleClass}>{subtitle}</p>
          </div>
          {actionLabel && onAction && (
            <button
              type="button"
              onClick={onAction}
              className="min-h-[46px] inline-flex items-center gap-1.5 px-4 py-2.5 text-xs sm:text-sm font-semibold bg-[#14533C] text-white rounded-lg hover:bg-[#0F3F2D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{actionLabel}</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
          )}
        </div>

        <div
          className={`grid grid-cols-1 sm:grid-cols-3 border-t border-[#D7E6DD] ${
            isFullPage ? 'gap-5 sm:gap-7 pt-6 sm:pt-8' : 'gap-3 sm:gap-4 pt-2'
          }`}
        >
          <div className="flex items-start gap-3.5">
            <span
              className={`${
                isFullPage ? 'w-12 h-12' : 'w-10 h-10'
              } rounded-xl bg-white text-[#14533C] border border-[#D7E6DD] flex items-center justify-center shrink-0`}
            >
              <Snowflake className={isFullPage ? 'w-6 h-6' : 'w-5 h-5'} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p
                className={`${
                  isFullPage ? 'text-lg sm:text-xl' : 'text-sm sm:text-base'
                } font-semibold text-[#161B19] tabular-nums`}
              >
                冷藏 2–8°C
              </p>
              <p
                className={`${
                  isFullPage ? 'text-sm sm:text-base' : 'text-xs'
                } text-[#525C58] mt-0.5`}
              >
                未開封冷藏保存，嚴禁結凍
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <span
              className={`${
                isFullPage ? 'w-12 h-12' : 'w-10 h-10'
              } rounded-xl bg-white text-[#92400E] border border-[#E6DFC8] flex items-center justify-center shrink-0`}
            >
              <Sun className={isFullPage ? 'w-6 h-6' : 'w-5 h-5'} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p
                className={`${
                  isFullPage ? 'text-lg sm:text-xl' : 'text-sm sm:text-base'
                } font-semibold text-[#161B19]`}
              >
                原盒避光存放
              </p>
              <p
                className={`${
                  isFullPage ? 'text-sm sm:text-base' : 'text-xs'
                } text-[#525C58] mt-0.5`}
              >
                依各筆規定注意室溫天數上限
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <span
              className={`${
                isFullPage ? 'w-12 h-12' : 'w-10 h-10'
              } rounded-xl bg-white text-[#14533C] border border-[#D7E6DD] flex items-center justify-center shrink-0`}
            >
              <RotateCw className={isFullPage ? 'w-6 h-6' : 'w-5 h-5'} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p
                className={`${
                  isFullPage ? 'text-lg sm:text-xl' : 'text-sm sm:text-base'
                } font-semibold text-[#161B19] inline-flex items-center gap-1`}
              >
                <span>4 部位輪替</span>
                <Clock className="w-3.5 h-3.5 text-[#14533C] shrink-0" aria-hidden="true" />
              </p>
              <p
                className={`${
                  isFullPage ? 'text-sm sm:text-base' : 'text-xs'
                } text-[#525C58] mt-0.5`}
              >
                每次換新針頭、避開硬塊瘀青
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
