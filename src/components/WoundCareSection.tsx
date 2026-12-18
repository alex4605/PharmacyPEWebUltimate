import { useEffect, useState } from 'react';
import {
  Check,
  Droplets,
  RotateCcw,
  ZoomIn,
  X,
  XCircle,
  AlertTriangle,
} from 'lucide-react';
import { WOUND_SUPPLIES, WOUND_STEPS } from '../data/pharmacyContent';
import { SafeImage } from './SafeImage';

export function WoundCareSection() {
  const [checkedIds, setCheckedIds] = useState<string[]>([]);
  const [lightboxImage, setLightboxImage] = useState<{
    src: string;
    alt: string;
    caption: string;
  } | null>(null);

  useEffect(() => {
    if (!lightboxImage) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxImage(null);
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [lightboxImage]);

  const toggleSupply = (id: string) => {
    setCheckedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const allChecked = checkedIds.length === WOUND_SUPPLIES.length;

  return (
    <section
      id="wound-care"
      className="py-16 md:py-20 lg:py-24 border-t border-[#E6E4DE]"
      aria-labelledby="wound-heading"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        {/* Section Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end mb-12">
          <div className="lg:col-span-7">
            <p className="text-xs font-medium tracking-wider text-[#525C58] mb-3">
              02 · 居家傷口照護指南 · Wound Care
            </p>
            <h2
              id="wound-heading"
              className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#161B19] leading-[1.25]"
            >
              小傷口不一定要擦優碘
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-sm sm:text-base leading-[1.8] text-[#525C58]">
              一般小擦傷不必急著倒消毒水；掌握「充分沖洗、單向清潔、保濕不沾黏」更有助組織修復。
            </p>
          </div>
        </div>

        {/* Myth Buster Band with Visual Status Icons */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 py-7 border-y border-[#E6E4DE] mb-12">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#92400E]">
              <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>迷思 · 優碘藥水</span>
            </div>
            <h3 className="font-serif text-lg font-semibold text-[#161B19]">
              容易刺激新生組織
            </h3>
            <p className="text-sm leading-relaxed text-[#525C58]">
              對修復中的細胞具刺激性且易染色，一般乾淨小擦傷不建議常規反覆塗抹。
            </p>
          </div>

          <div className="md:border-l md:border-[#E6E4DE] md:pl-6 space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#92400E]">
              <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>迷思 · 白藥水</span>
            </div>
            <h3 className="font-serif text-lg font-semibold text-[#161B19]">
              收縮血管不利癒合
            </h3>
            <p className="text-sm leading-relaxed text-[#525C58]">
              含血管收縮與界面殺菌成分，雖短暫止痛但會影響修復，勿大面積反覆使用。
            </p>
          </div>

          <div className="md:border-l md:border-[#E6E4DE] md:pl-6 space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#14533C]">
              <Droplets className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>實證主力 · 沖洗＋保濕</span>
            </div>
            <h3 className="font-serif text-lg font-semibold text-[#161B19]">
              沖洗髒污＋濕潤癒合
            </h3>
            <p className="text-sm leading-relaxed text-[#525C58]">
              以生理食鹽水或乾淨飲用水充分沖洗，薄擦純凡士林再以不沾黏敷料保護（糖尿病足或深傷口請就醫）。
            </p>
          </div>
        </div>

        {/* Interactive Supply Checklist */}
        <div className="bg-white border border-[#E6E4DE] rounded-xl p-6 sm:p-8 mb-14">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E6E4DE]">
            <div>
              <h3 className="font-serif text-xl font-semibold text-[#161B19]">
                換藥前耗材清單
              </h3>
              <p className="text-xs text-[#525C58] mt-1">
                換藥前先一次備齊，避免手套碰觸外物污染傷口
              </p>
            </div>
            <div className="flex items-center gap-4 shrink-0">
              <span className="text-sm font-medium text-[#161B19] font-mono tabular-nums">
                已備齊 {checkedIds.length} / {WOUND_SUPPLIES.length}
              </span>
              {checkedIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => setCheckedIds([])}
                  className="min-h-[40px] px-2.5 inline-flex items-center gap-1.5 text-xs font-medium text-[#525C58] hover:text-[#161B19] hover:bg-[#F3F2EE] rounded-lg transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>重設</span>
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-6">
            {WOUND_SUPPLIES.map((supply) => {
              const isChecked = checkedIds.includes(supply.id);
              return (
                <button
                  key={supply.id}
                  type="button"
                  role="checkbox"
                  aria-checked={isChecked}
                  onClick={() => toggleSupply(supply.id)}
                  className={`text-left p-4 border rounded-lg transition-colors cursor-pointer ${
                    isChecked
                      ? 'bg-[#EDF5F1] border-[#14533C]/40'
                      : 'bg-[#FAF9F6] border-[#E6E4DE] hover:border-[#C8C5BC]'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <span
                      className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center shrink-0 transition-colors ${
                        isChecked
                          ? 'bg-[#14533C] border-[#14533C] text-white'
                          : 'bg-white border-[#C8C5BC]'
                      }`}
                    >
                      {isChecked && (
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                    </span>
                    <div>
                      <span
                        className={`block text-sm font-semibold ${
                          isChecked
                            ? 'text-[#14533C] line-through'
                            : 'text-[#161B19]'
                        }`}
                      >
                        {supply.name}
                      </span>
                      <span className="block text-xs text-[#525C58] mt-1 leading-relaxed">
                        {supply.purpose}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {allChecked && (
            <p className="mt-5 pt-4 border-t border-[#E6E4DE] text-sm font-medium text-[#14533C]">
              8 項耗材全數就位！洗淨雙手、戴上口罩與手套後，即可依下方 4 步驟開始照護。
            </p>
          )}
        </div>

        {/* 4-Step Visual Walkthrough with Original Clinical Photos */}
        <div className="space-y-8">
          <div className="flex items-baseline justify-between gap-4">
            <h3 className="font-serif text-2xl font-semibold text-[#161B19]">
              4 步驟清潔與包紮
            </h3>
            <span className="text-xs text-[#525C58]">
              點擊圖片可放大檢視細節
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {WOUND_STEPS.map((step) => (
              <article
                key={step.stepNumber}
                className="bg-white border border-[#E6E4DE] rounded-xl overflow-hidden flex flex-col"
              >
                <button
                  type="button"
                  onClick={() =>
                    setLightboxImage({
                      src: step.imageSrc,
                      alt: step.imageAlt,
                      caption: step.imageCaption,
                    })
                  }
                  className="group relative block w-full h-60 bg-[#F3F2EE] overflow-hidden text-left cursor-pointer"
                  aria-label={`放大檢視步驟 ${step.stepNumber}：${step.title}`}
                >
                  <SafeImage
                    src={step.imageSrc}
                    alt={step.imageAlt}
                    className="w-full h-full object-contain p-3 group-hover:scale-[1.02] transition-transform duration-200"
                  />
                  <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium bg-[#161B19]/75 text-white rounded-md">
                    <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>放大</span>
                  </span>
                </button>

                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#525C58] mb-2">
                      <span className="font-mono font-medium tabular-nums text-[#14533C]">
                        STEP {step.stepNumber}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>實作步驟</span>
                    </div>
                    <h4 className="font-serif text-xl font-semibold text-[#161B19] mb-2">
                      {step.title}
                    </h4>
                    <p className="text-sm font-medium text-[#2D3532] mb-2 leading-relaxed">
                      {step.summary}
                    </p>
                    <p className="text-sm text-[#525C58] leading-[1.8]">
                      {step.detail}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-[#E6E4DE] flex items-start gap-2.5 text-xs leading-relaxed text-[#7C2D12]">
                    <AlertTriangle
                      className="w-4 h-4 shrink-0 mt-0.5 text-[#92400E]"
                      aria-hidden="true"
                    />
                    <p>
                      <strong className="font-semibold">關鍵注意：</strong>
                      {step.caution}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>

      {/* Lightbox Modal for Wound Photos */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 bg-[#161B19]/80 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label="圖片放大檢視"
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightboxImage(null);
          }}
        >
          <div className="relative w-full max-w-3xl bg-white rounded-xl overflow-hidden border border-[#E6E4DE]">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E6E4DE]">
              <p className="text-xs text-[#525C58] truncate pr-4">
                {lightboxImage.caption}
              </p>
              <button
                type="button"
                onClick={() => setLightboxImage(null)}
                aria-label="關閉圖片檢視"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#525C58] hover:text-[#161B19] hover:bg-[#F3F2EE] rounded-lg transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <div className="bg-[#F8F7F4] p-4 sm:p-6 flex items-center justify-center max-h-[80dvh]">
              <SafeImage
                src={lightboxImage.src}
                alt={lightboxImage.alt}
                className="max-h-[72dvh] w-auto object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
