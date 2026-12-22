import { useState } from 'react';
import {
  Ban,
  Clock,
  Ruler,
  Snowflake,
  SunMedium,
  ThermometerSun,
  Timer,
  Trash2,
} from 'lucide-react';
import {
  INJECTION_PEN_GUIDE_IMAGE,
  INJECTION_PEN_STORAGE_SPECS,
  INJECTION_SITES,
  INSULIN_ROTATION_RULES,
  type InjectionSiteId,
} from '../../data/endocrinologyContent';
import { ZoomableGuideCard } from '../ZoomableGuideCard';
import { InjectionRotationDiagram } from './InjectionRotationDiagram';

export function InsulinPenTab() {
  const [selectedPenId, setSelectedPenId] = useState<string>(
    INJECTION_PEN_STORAGE_SPECS[0].id
  );
  const [selectedSite, setSelectedSite] = useState<InjectionSiteId>('abdomen');

  const selectedPen =
    INJECTION_PEN_STORAGE_SPECS.find((pen) => pen.id === selectedPenId) ??
    INJECTION_PEN_STORAGE_SPECS[0];

  const selectedSiteInfo =
    INJECTION_SITES.find((site) => site.id === selectedSite) ??
    INJECTION_SITES[0];

  return (
    <div className="space-y-7 sm:space-y-8">
      <ZoomableGuideCard
        src={INJECTION_PEN_GUIDE_IMAGE.src}
        alt={INJECTION_PEN_GUIDE_IMAGE.alt}
        caption={INJECTION_PEN_GUIDE_IMAGE.caption}
      />

      {/* Per-Product Pen Storage Selector */}
      <div className="bg-white border border-[#E6E4DE] rounded-xl p-5 sm:p-7 space-y-6">
        <div className="space-y-3">
          <div className="space-y-1">
            <p className="text-xs sm:text-sm font-semibold text-[#14533C]">
              依仿單分品項查詢 · 點選您正在使用的注射筆
            </p>
            <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#161B19]">
              注射筆保存期限與條件
            </h3>
          </div>

          {/* Visual 3-Icon Universal Rules Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs sm:text-sm">
            <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-lg bg-[#FEF2F2] border border-[#991B1B]/20 text-[#991B1B] font-medium">
              <Ban className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>所有筆針絕不可冷凍</span>
            </div>
            <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-lg bg-[#FAF9F6] border border-[#E6E4DE] text-[#161B19] font-medium">
              <Snowflake className="w-4 h-4 text-[#14533C] shrink-0" aria-hidden="true" />
              <span>未開封 2°C–8°C 冷藏</span>
            </div>
            <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-lg bg-[#FEF9EC] border border-[#92400E]/20 text-[#7C2D12] font-medium">
              <SunMedium className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>套筆蓋／原盒避光隔熱</span>
            </div>
          </div>
        </div>

        {/* 7-Pen Touch Selector (2-col mobile, 3-col iPad portrait, 4-col landscape) */}
        <div
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5"
          role="tablist"
          aria-label="選擇注射筆品項"
        >
          {INJECTION_PEN_STORAGE_SPECS.map((pen) => {
            const isSelected = pen.id === selectedPen.id;
            return (
              <button
                key={pen.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedPenId(pen.id)}
                className={`min-h-[76px] text-left px-3.5 py-3 rounded-xl border transition-colors flex flex-col justify-between cursor-pointer ${
                  isSelected
                    ? 'bg-[#14533C] text-white border-[#14533C]'
                    : 'bg-[#FAF9F6] text-[#161B19] border-[#E6E4DE] hover:border-[#14533C]'
                }`}
              >
                <div>
                  <span className="block font-serif text-base sm:text-lg font-semibold leading-snug">
                    {pen.brandZh}
                  </span>
                  <span
                    className={`block font-mono text-xs mt-0.5 ${
                      isSelected ? 'text-white/80' : 'text-[#525C58]'
                    }`}
                  >
                    {pen.brandEn}
                  </span>
                </div>
                <span
                  className={`inline-flex items-center gap-1 font-mono text-xs font-semibold mt-2 ${
                    isSelected
                      ? 'text-white'
                      : pen.canRefrigerateAfterOpen
                        ? 'text-[#14533C]'
                        : 'text-[#991B1B]'
                  }`}
                >
                  {pen.canRefrigerateAfterOpen ? (
                    <Snowflake className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  ) : (
                    <ThermometerSun className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  )}
                  <span>{pen.openedDurationShort}</span>
                </span>
              </button>
            );
          })}
        </div>

        {/* Selected Pen Detail Panel */}
        <div className="pt-5 border-t border-[#E6E4DE] space-y-5">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
            <div>
              <p className="text-xs sm:text-sm font-medium text-[#525C58]">
                {selectedPen.drugClass} · {selectedPen.deviceName}
              </p>
              <h4 className="font-serif text-xl sm:text-2xl font-semibold text-[#161B19] mt-0.5">
                {selectedPen.brandZh}（{selectedPen.brandEn}）
              </h4>
            </div>
            <div
              className={`inline-flex items-center gap-2 text-sm sm:text-base font-semibold ${
                selectedPen.canRefrigerateAfterOpen
                  ? 'text-[#14533C]'
                  : 'text-[#991B1B]'
              }`}
            >
              <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{selectedPen.openedDurationDetail}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="p-5 rounded-xl bg-[#FAF9F6] border border-[#E6E4DE] space-y-2">
              <div className="flex items-center gap-2 text-[#14533C] font-semibold text-sm sm:text-base">
                <Snowflake className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>未開封（初次使用前）</span>
              </div>
              <p className="text-sm sm:text-base text-[#2D3532] leading-[1.8]">
                {selectedPen.unopenedRule}
              </p>
            </div>

            <div
              className={`p-5 rounded-xl border space-y-2 ${
                selectedPen.canRefrigerateAfterOpen
                  ? 'bg-[#FAF9F6] border-[#E6E4DE]'
                  : 'bg-[#FEF2F2] border-[#991B1B]/30'
              }`}
            >
              <div
                className={`flex items-center gap-2 font-semibold text-sm sm:text-base ${
                  selectedPen.canRefrigerateAfterOpen
                    ? 'text-[#92400E]'
                    : 'text-[#991B1B]'
                }`}
              >
                <ThermometerSun className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>已開封（使用中）· {selectedPen.openedStorageHeadline}</span>
              </div>
              <p className="text-sm sm:text-base text-[#2D3532] leading-[1.8]">
                {selectedPen.openedRule}
              </p>
            </div>
          </div>

          <div className="p-4 rounded-lg bg-[#FEF9EC] border border-[#92400E]/25 text-sm sm:text-base text-[#7C2D12] leading-relaxed">
            <strong>使用與避光提醒：</strong>
            {selectedPen.careNote}
          </div>
        </div>

        {/* Compact 7-Pen Quick Reference Comparison */}
        <div className="pt-5 border-t border-[#E6E4DE]">
          <p className="text-xs sm:text-sm font-semibold text-[#525C58] mb-3">
            7 品項保存條件一覽表（點擊可切換詳情）
          </p>
          <div className="divide-y divide-[#E6E4DE] border border-[#E6E4DE] rounded-xl overflow-hidden">
            {INJECTION_PEN_STORAGE_SPECS.map((pen) => {
              const isSelected = pen.id === selectedPen.id;
              return (
                <button
                  key={pen.id}
                  type="button"
                  onClick={() => setSelectedPenId(pen.id)}
                  className={`w-full min-h-[48px] text-left px-4 py-3 grid grid-cols-1 md:grid-cols-12 gap-1 md:gap-3 items-center transition-colors cursor-pointer ${
                    isSelected ? 'bg-[#EDF5F1]' : 'bg-white hover:bg-[#FAF9F6]'
                  }`}
                >
                  <div className="md:col-span-4 flex items-baseline gap-2 flex-wrap">
                    <span className="font-semibold text-sm sm:text-base text-[#161B19]">
                      {pen.brandZh}
                    </span>
                    <span className="font-mono text-xs text-[#525C58]">
                      {pen.brandEn}
                    </span>
                  </div>
                  <div className="md:col-span-3 font-mono text-sm font-semibold text-[#14533C]">
                    {pen.openedDurationShort}
                  </div>
                  <div
                    className={`md:col-span-5 inline-flex items-center gap-1.5 text-xs sm:text-sm ${
                      pen.canRefrigerateAfterOpen
                        ? 'text-[#525C58]'
                        : 'font-semibold text-[#991B1B]'
                    }`}
                  >
                    {pen.canRefrigerateAfterOpen ? (
                      <Snowflake className="w-3.5 h-3.5 text-[#14533C] shrink-0" aria-hidden="true" />
                    ) : (
                      <Ban className="w-3.5 h-3.5 text-[#991B1B] shrink-0" aria-hidden="true" />
                    )}
                    <span>{pen.openedStorageHeadline}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Interactive Injection Site Rotation Diagram + Details */}
      <div className="bg-white border border-[#E6E4DE] rounded-xl p-5 sm:p-7 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-[#E6E4DE]">
          <div>
            <p className="text-xs sm:text-sm font-semibold text-[#14533C] mb-1">
              FITTER 注射技術實證指引
            </p>
            <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#161B19]">
              4 大注射部位輪替圖解
            </h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {INJECTION_SITES.map((site) => (
              <button
                key={site.id}
                type="button"
                onClick={() => setSelectedSite(site.id)}
                className={`min-h-[46px] px-3.5 py-2 text-sm font-medium rounded-lg border transition-colors cursor-pointer ${
                  selectedSite === site.id
                    ? 'bg-[#14533C] text-white border-[#14533C]'
                    : 'bg-[#FAF9F6] text-[#161B19] border-[#E6E4DE] hover:border-[#14533C]'
                }`}
              >
                {site.name.split('（')[0]}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-6">
            <InjectionRotationDiagram
              selectedSite={selectedSite}
              onSelectSite={setSelectedSite}
            />
          </div>

          <div className="lg:col-span-6 space-y-4">
            <div>
              <p className="text-xs sm:text-sm font-semibold text-[#14533C] mb-1">
                {selectedSiteInfo.absorptionRate}
              </p>
              <h4 className="font-serif text-xl font-semibold text-[#161B19]">
                {selectedSiteInfo.name}
              </h4>
            </div>

            <div className="space-y-3 text-sm sm:text-base text-[#2D3532] leading-[1.8]">
              <p>
                <strong className="text-[#161B19]">適用時機：</strong>
                {selectedSiteInfo.bestFor}
              </p>
              <p>
                <strong className="text-[#161B19]">定位要訣：</strong>
                {selectedSiteInfo.landmarkGuide}
              </p>
            </div>

            <div className="p-4 rounded-lg bg-[#FEF9EC] border border-[#92400E]/25 text-sm sm:text-base text-[#7C2D12] leading-relaxed">
              <strong>臨床提醒：</strong>
              {selectedSiteInfo.caution}
            </div>
          </div>
        </div>

        {/* 3 Golden Rotation & Needle Rules with Visual Icons */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 pt-6 border-t border-[#E6E4DE]">
          {INSULIN_ROTATION_RULES.map((rule, idx) => {
            const RuleIcon = [Ruler, Trash2, Timer][idx % 3];
            return (
              <div
                key={rule.title}
                className="p-4 rounded-xl bg-[#FAF9F6] border border-[#E6E4DE] space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="w-9 h-9 rounded-lg bg-[#EDF5F1] text-[#14533C] flex items-center justify-center">
                    <RuleIcon className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <span className="font-mono text-xs font-semibold text-[#14533C]">
                    0{idx + 1}
                  </span>
                </div>
                <h4 className="font-serif text-base sm:text-lg font-semibold text-[#161B19]">
                  {rule.title}
                </h4>
                <p className="text-xs sm:text-sm text-[#525C58] leading-relaxed">
                  {rule.detail}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
