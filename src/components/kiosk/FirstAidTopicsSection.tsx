import { ArrowRight, Cross, Radio, ShieldAlert } from 'lucide-react';
import type { ResolvedKioskSlide } from '../../types/kioskMedia';

interface FirstAidTopicsSectionProps {
  slides: ResolvedKioskSlide[];
  activeSpotlightId: string | null;
  onSelectTopic: (slide: ResolvedKioskSlide) => void;
}

/**
 * 候藥主畫面專屬「急救專題」區塊：
 * 藥學主題常駐頂部輪播，急救專題則收整於此供民眾隨時點開大圖查看，並每輪自動輪流穿插 1 則至看板。
 */
export function FirstAidTopicsSection({
  slides,
  activeSpotlightId,
  onSelectTopic,
}: FirstAidTopicsSectionProps) {
  if (slides.length === 0) return null;

  return (
    <section aria-labelledby="first-aid-topics-heading" className="space-y-3.5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="flex items-center gap-2">
          <Cross className="w-4 h-4 text-[#991B1B] shrink-0" aria-hidden="true" />
          <h2
            id="first-aid-topics-heading"
            className="text-xs sm:text-sm font-semibold tracking-wider text-[#991B1B]"
          >
            急救專題 · 點圖放大檢視
          </h2>
        </div>
        <p className="text-xs text-[#525C58]">
          看板以藥品衛教常駐為主，急救專題每輪輪流穿插 1 則
        </p>
      </div>

      <div
        className={`grid grid-cols-1 sm:grid-cols-2 gap-4 ${
          slides.length >= 4
            ? 'lg:grid-cols-4'
            : slides.length === 3
              ? 'lg:grid-cols-3'
              : ''
        }`}
      >
        {slides.map((slide) => {
          const isSpotlight = slide.id === activeSpotlightId;
          return (
            <button
              key={slide.id}
              type="button"
              onClick={() => onSelectTopic(slide)}
              className={`group text-left rounded-2xl bg-white border transition-colors overflow-hidden flex flex-col cursor-pointer ${
                isSpotlight
                  ? 'border-[#991B1B]/45 hover:border-[#991B1B]'
                  : 'border-[#E6E4DE] hover:border-[#14533C]'
              }`}
            >
              {/* Clean Poster Preview Thumbnail (Zero Text Overlaid on Image) */}
              <div className="w-full aspect-[4/3] bg-[#FAF9F6] border-b border-[#EFECE6] overflow-hidden p-1.5 flex items-center justify-center">
                {slide.mediaSrc ? (
                  <img
                    src={slide.mediaSrc}
                    alt={slide.mediaAlt || slide.title}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain group-hover:scale-[1.02] transition-transform duration-200"
                  />
                ) : (
                  <ShieldAlert className="w-8 h-8 text-[#991B1B]/40" aria-hidden="true" />
                )}
              </div>

              {/* Clean Below-Image Info */}
              <div className="p-3.5 sm:p-4 flex-1 flex flex-col justify-between gap-2.5">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
                    {isSpotlight ? (
                      <span className="inline-flex items-center gap-1 text-[#991B1B]">
                        <Radio className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>本輪看板輪播中</span>
                      </span>
                    ) : (
                      <span className="text-[#707A75]">急救專題 · 下輪接棒</span>
                    )}
                    <ArrowRight
                      className="w-3.5 h-3.5 text-[#707A75] group-hover:text-[#14533C] group-hover:translate-x-0.5 transition-all shrink-0"
                      aria-hidden="true"
                    />
                  </div>
                  <h3 className="font-serif text-base sm:text-lg font-semibold text-[#161B19] group-hover:text-[#14533C] transition-colors leading-snug">
                    {slide.title}
                  </h3>
                </div>

                {slide.shortCues && (
                  <div className="pt-2 border-t border-[#E6E4DE]/70 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#525C58]">
                    <span>{slide.shortCues[0]}</span>
                    <span aria-hidden="true" className="text-[#C8C5BC]">
                      ·
                    </span>
                    <span>{slide.shortCues[1]}</span>
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
