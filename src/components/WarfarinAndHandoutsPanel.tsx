import { useState } from 'react';
import { ArrowUpRight, FileText } from 'lucide-react';
import { HANDOUT_ARCHIVE, WARFARIN_GUIDE } from '../data/pharmacyContent';

interface WarfarinAndHandoutsPanelProps {
  hideAnticoagulant: boolean;
}

export function WarfarinAndHandoutsPanel({
  hideAnticoagulant,
}: WarfarinAndHandoutsPanelProps) {
  const [warfarinTab, setWarfarinTab] = useState<'diet' | 'missed'>('diet');
  const visibleHandouts = hideAnticoagulant
    ? HANDOUT_ARCHIVE.filter((doc) => doc.id !== 'anticoag')
    : HANDOUT_ARCHIVE;

  return (
    <>
      {/* Part B: Warfarin (COFARIN) Mobile-Friendly Guide */}
      {!hideAnticoagulant && (
        <div className="bg-white border border-[#E6E4DE] rounded-xl p-6 sm:p-8 mb-14">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[#E6E4DE]">
            <div>
              <p className="text-xs text-[#525C58] mb-1.5">
                高警訊藥品衛教精選 · 整理自〈抗凝血藥注意事項〉
              </p>
              <h3 className="font-serif text-2xl font-semibold text-[#161B19]">
                {WARFARIN_GUIDE.brandName} 用藥重點速查
              </h3>
              <p className="text-sm text-[#525C58] mt-1">
                {WARFARIN_GUIDE.appearance} · {WARFARIN_GUIDE.indication}
              </p>
            </div>

            <div
              className="flex items-center gap-1 p-1 bg-[#F3F2EE] rounded-lg self-start lg:self-center shrink-0"
              role="tablist"
              aria-label="抗凝血劑衛教分頁"
            >
              <button
                type="button"
                role="tab"
                aria-selected={warfarinTab === 'diet'}
                onClick={() => setWarfarinTab('diet')}
                className={`min-h-[44px] px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  warfarinTab === 'diet'
                    ? 'bg-white text-[#161B19] shadow-xs'
                    : 'text-[#525C58] hover:text-[#161B19]'
                }`}
              >
                飲食交互作用
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={warfarinTab === 'missed'}
                onClick={() => setWarfarinTab('missed')}
                className={`min-h-[44px] px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  warfarinTab === 'missed'
                    ? 'bg-white text-[#161B19] shadow-xs'
                    : 'text-[#525C58] hover:text-[#161B19]'
                }`}
              >
                漏服規則與警訊
              </button>
            </div>
          </div>

          {warfarinTab === 'diet' ? (
            <div className="pt-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-5 bg-[#FAF9F6] border border-[#E6E4DE] rounded-lg">
                  <p className="text-xs font-semibold text-[#92400E] mb-2">
                    可能抵銷藥效（降低抗凝血效果）
                  </p>
                  <ul className="space-y-2 text-sm text-[#2D3532] leading-relaxed">
                    {WARFARIN_GUIDE.reduceEffectFoods.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span className="text-[#92400E] mt-0.5" aria-hidden="true">
                          •
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-5 bg-[#FEF2F2]/60 border border-[#991B1B]/20 rounded-lg">
                  <p className="text-xs font-semibold text-[#991B1B] mb-2">
                    可能加重藥效（增加出血風險）
                  </p>
                  <ul className="space-y-2 text-sm text-[#2D3532] leading-relaxed">
                    {WARFARIN_GUIDE.increaseEffectFoods.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span className="text-[#991B1B] mt-0.5" aria-hidden="true">
                          •
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-[#E6E4DE] text-xs text-[#525C58]">
                <p>
                  <strong className="font-semibold text-[#161B19]">
                    核心原則：不要突然大幅改變飲食組成。
                  </strong>{' '}
                  {WARFARIN_GUIDE.dosingNote}　{WARFARIN_GUIDE.pregnancyNote}
                </p>
              </div>
            </div>
          ) : (
            <div className="pt-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-6">
                <h4 className="font-serif text-lg font-semibold text-[#161B19] mb-4">
                  忘記服藥（12 小時原則）
                </h4>
                <dl className="divide-y divide-[#E6E4DE] border-y border-[#E6E4DE]">
                  {WARFARIN_GUIDE.missedDoseRules.map((rule) => (
                    <div
                      key={rule.window}
                      className="py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 text-sm"
                    >
                      <dt className="sm:col-span-5 font-semibold text-[#14533C]">
                        {rule.window}
                      </dt>
                      <dd className="sm:col-span-7 text-[#2D3532] leading-relaxed">
                        {rule.action}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="lg:col-span-6 space-y-5">
                <div className="p-5 bg-[#FEF2F2]/70 border border-[#991B1B]/25 rounded-lg">
                  <h4 className="text-xs font-semibold text-[#991B1B] mb-2">
                    緊急警訊 · 出現以下症狀請儘速就醫
                  </h4>
                  <ul className="space-y-1.5 text-sm text-[#2D3532] leading-relaxed">
                    {WARFARIN_GUIDE.emergencyRedFlags.map((flag) => (
                      <li key={flag} className="flex items-start gap-2">
                        <span className="text-[#991B1B]" aria-hidden="true">
                          •
                        </span>
                        <span>{flag}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="text-xs font-semibold text-[#525C58] mb-2">
                    一般副作用 · 請於回診時告知醫師
                  </h4>
                  <p className="text-sm text-[#525C58] leading-relaxed">
                    {WARFARIN_GUIDE.routineReportSymptoms.join('、')}。
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Part C: Printable PDF Handout Library */}
      <div>
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-6">
          <h3 className="font-serif text-2xl font-semibold text-[#161B19]">
            原始衛教單張檔案（PDF）
          </h3>
          <span className="text-xs text-[#525C58]">
            適合印出給長輩貼在藥盒旁，或點擊直接開啟閱覽
          </span>
        </div>

        <div className="divide-y divide-[#E6E4DE] border-y border-[#E6E4DE] bg-white rounded-xl overflow-hidden border-x">
          {visibleHandouts.map((doc) => (
            <div
              key={doc.id}
              className="p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-[#FAF9F6] transition-colors"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#525C58] mb-1.5">
                  <span>{doc.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{doc.author}</span>
                </div>
                <h4 className="font-serif text-lg font-semibold text-[#161B19]">
                  {doc.title}
                </h4>
                <p className="text-sm text-[#525C58] mt-1">{doc.subtitle}</p>
              </div>

              <a
                href={doc.pdfPath}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#14533C] border border-[#14533C]/30 rounded-lg hover:bg-[#14533C] hover:text-white transition-colors whitespace-nowrap shrink-0 self-start md:self-center"
              >
                <FileText className="w-4 h-4" aria-hidden="true" />
                <span>開啟 PDF</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
