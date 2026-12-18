import { useMemo, useState } from 'react';
import {
  Search,
  Sun,
  Moon,
  Utensils,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  ArrowUpRight,
} from 'lucide-react';
import {
  MEDICATION_TIMINGS,
  TIMING_FILTERS,
  type TimingWindow,
} from '../data/pharmacyContent';
import { SafeImage } from './SafeImage';
import chronotherapyImg from '../assets/images/chronotherapy-sunlight.webp';
import { publicPath } from '../utils/publicPath';

interface TimingFinderSectionProps {
  onOpenQuiz: () => void;
}

export function TimingFinderSection({ onOpenQuiz }: TimingFinderSectionProps) {
  const [activeFilter, setActiveFilter] = useState<'all' | TimingWindow>('all');
  const [query, setQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>('bisphosphonates');

  const filteredItems = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return MEDICATION_TIMINGS.filter((item) => {
      const matchesWindow =
        activeFilter === 'all' || item.window === activeFilter;
      if (!matchesWindow) return false;
      if (!normalized) return true;
      return (
        item.name.toLowerCase().includes(normalized) ||
        item.englishName.toLowerCase().includes(normalized) ||
        item.shortReason.toLowerCase().includes(normalized) ||
        item.mechanism.toLowerCase().includes(normalized) ||
        item.keywords.some((kw) => kw.toLowerCase().includes(normalized))
      );
    });
  }, [activeFilter, query]);

  const counts = useMemo(
    () => ({
      all: MEDICATION_TIMINGS.length,
      morning: MEDICATION_TIMINGS.filter((m) => m.window === 'morning').length,
      evening: MEDICATION_TIMINGS.filter((m) => m.window === 'evening').length,
      premeal: MEDICATION_TIMINGS.filter((m) => m.window === 'premeal').length,
    }),
    []
  );

  const renderWindowIcon = (window: TimingWindow) => {
    if (window === 'morning') {
      return <Sun className="w-4 h-4 text-[#854D0E]" aria-hidden="true" />;
    }
    if (window === 'evening') {
      return <Moon className="w-4 h-4 text-[#1E3A5F]" aria-hidden="true" />;
    }
    return <Utensils className="w-4 h-4 text-[#991B1B]" aria-hidden="true" />;
  };

  return (
    <section
      id="timing"
      className="py-16 md:py-20 lg:py-24 border-t border-[#E6E4DE]"
      aria-labelledby="timing-heading"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        {/* Section Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end mb-12">
          <div className="lg:col-span-7">
            <p className="text-xs font-medium tracking-wider text-[#525C58] mb-3">
              01 · 時間用藥指南 · Chronopharmacology
            </p>
            <h2
              id="timing-heading"
              className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#161B19] leading-[1.25]"
            >
              藥品為什麼要分早晚吃？
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-sm sm:text-base leading-[1.8] text-[#525C58]">
              藥品服藥時間並非隨意安排，背後結合了<strong className="font-semibold text-[#161B19]">人體生理時鐘</strong>與<strong className="font-semibold text-[#161B19]">生活作息避開副作用</strong>兩大原則。下方可直接搜尋家中常見藥品分類，快速確認服藥理由與注意事項。
            </p>
          </div>
        </div>

        {/* Editorial Physiology Context Split */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch mb-14">
          <div className="lg:col-span-7 overflow-hidden rounded-xl border border-[#E6E4DE] bg-[#EBE9E3]">
            <SafeImage
              src={chronotherapyImg}
              alt="清晨陽光灑在床頭茶几、手錶與一杯溫開水上，象徵人體生理時鐘與規律用藥"
              className="w-full h-64 sm:h-80 lg:h-full object-cover"
            />
          </div>

          <div className="lg:col-span-5 flex flex-col justify-between bg-white border border-[#E6E4DE] rounded-xl p-6 sm:p-8">
            <div className="space-y-6">
              <div>
                <h3 className="font-serif text-lg font-semibold text-[#161B19] mb-2">
                  原則一：順應生理時鐘
                </h3>
                <p className="text-sm leading-[1.8] text-[#525C58]">
                  早晨交感神經活化、血壓與心跳上升，是心絞痛與心肌梗塞的好發時段；夜間則是人體膽固醇主要合成與氣喘常發作的時候。對準時段用藥，能讓藥效發揮在身體最需要保護的窗口。
                </p>
              </div>
              <div className="pt-5 border-t border-[#E6E4DE]">
                <h3 className="font-serif text-lg font-semibold text-[#161B19] mb-2">
                  原則二：把副作用融入生活
                </h3>
                <p className="text-sm leading-[1.8] text-[#525C58]">
                  第一代抗組織胺容易嗜睡，放晚上吃就能避開白天昏沉；骨鬆雙磷酸鹽容易刺激食道，放早上空腹吃並保持直立，才能避免吞完立刻躺床造成傷害。
                </p>
              </div>
            </div>

            <div className="pt-6 mt-6 border-t border-[#E6E4DE] flex flex-wrap items-center justify-between gap-4">
              <span className="text-xs text-[#525C58]">
                不確定觀念對不對？先玩 1 分鐘隨堂測驗
              </span>
              <button
                type="button"
                onClick={onOpenQuiz}
                className="min-h-[44px] inline-flex items-center gap-1.5 text-sm font-medium text-[#14533C] hover:text-[#0F3F2D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>做 6 題用藥小測驗</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Interactive Medication Timing Finder */}
        <div className="bg-white border border-[#E6E4DE] rounded-xl p-5 sm:p-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-6 border-b border-[#E6E4DE]">
            <div>
              <h3 className="font-serif text-xl font-semibold text-[#161B19]">
                常見藥品服藥時間速查表
              </h3>
              <p className="text-xs text-[#525C58] mt-1">
                整理自衛教單張〈你的藥品服用時間正確嗎？〉· 共{' '}
                <span className="font-mono tabular-nums">
                  {MEDICATION_TIMINGS.length}
                </span>{' '}
                類常見藥品 · 點擊卡片可展開詳細機轉
              </p>
            </div>

            <div className="relative w-full lg:w-80">
              <Search
                className="w-4 h-4 text-[#525C58] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="搜尋藥品或症狀（如：胃藥、過敏、骨鬆）"
                aria-label="搜尋藥品或症狀"
                className="w-full min-h-[44px] pl-10 pr-4 py-2.5 text-base lg:text-sm bg-[#F8F7F4] border border-[#E6E4DE] rounded-lg text-[#161B19] placeholder:text-[#78827E] focus:bg-white focus:border-[#14533C] focus:outline-none transition-colors"
              />
            </div>
          </div>

          {/* Interactive Filter Tabs */}
          <div
            className="flex flex-wrap items-center gap-2 py-5"
            role="tablist"
            aria-label="依服藥時段篩選"
          >
            {TIMING_FILTERS.map((tab) => {
              const isActive = activeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveFilter(tab.id)}
                  className={`min-h-[44px] px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#14533C] text-white'
                      : 'bg-[#F3F2EE] text-[#3F4845] hover:bg-[#E8E6DF] hover:text-[#161B19]'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`ml-1.5 font-mono text-xs tabular-nums ${
                      isActive ? 'text-white/80' : 'text-[#6B7571]'
                    }`}
                  >
                    {counts[tab.id]}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Results Grid */}
          {filteredItems.length === 0 ? (
            <div className="py-14 text-center border-t border-[#E6E4DE]">
              <p className="text-base font-medium text-[#161B19]">
                找不到符合「{query}」的藥品分類
              </p>
              <p className="text-sm text-[#525C58] mt-1.5">
                可以嘗試輸入「血壓」、「血脂」、「過敏」、「血糖」或重設篩選條件。
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setActiveFilter('all');
                }}
                className="mt-5 inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-[#14533C] border border-[#14533C]/30 rounded-lg hover:bg-[#14533C]/5 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>顯示全部藥品</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
              {filteredItems.map((item) => {
                const isExpanded = expandedId === item.id;
                return (
                  <article
                    key={item.id}
                    className={`border rounded-lg transition-colors ${
                      isExpanded
                        ? 'border-[#14533C]/40 bg-[#FAF9F6]'
                        : 'border-[#E6E4DE] bg-white hover:border-[#C8C5BC]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedId(isExpanded ? null : item.id)
                      }
                      aria-expanded={isExpanded}
                      className="w-full text-left p-5 cursor-pointer"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 text-xs text-[#525C58] mb-2">
                            {renderWindowIcon(item.window)}
                            <span className="font-medium text-[#161B19]">
                              {item.windowLabel}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums">
                              {item.timeRange}
                            </span>
                          </div>
                          <h4 className="font-serif text-lg font-semibold text-[#161B19]">
                            {item.name}
                          </h4>
                          <p className="text-sm text-[#525C58] mt-1 leading-relaxed">
                            {item.shortReason}
                          </p>
                        </div>

                        <span className="mt-1 p-1.5 text-[#525C58] shrink-0">
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4" aria-hidden="true" />
                          ) : (
                            <ChevronDown
                              className="w-4 h-4"
                              aria-hidden="true"
                            />
                          )}
                        </span>
                      </div>
                    </button>

                    {isExpanded && (
                      <div className="px-5 pb-5 pt-3 border-t border-[#E6E4DE] space-y-3 text-sm leading-[1.75]">
                        <div>
                          <span className="text-xs font-semibold text-[#525C58] block mb-0.5">
                            為什麼這樣安排
                          </span>
                          <p className="text-[#2D3532]">{item.mechanism}</p>
                        </div>
                        <div>
                          <span className="text-xs font-semibold text-[#14533C] block mb-0.5">
                            藥師提醒
                          </span>
                          <p className="text-[#161B19]">{item.practicalTip}</p>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}

          {/* Clinical Disclaimer Footer inside Finder */}
          <div className="mt-6 pt-5 border-t border-[#E6E4DE] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#525C58]">
            <p>
              提醒：同類藥品可能因劑型（長效／短效）或個人病情而有不同醫囑，調整服藥時間前請務必諮詢您的醫師或藥師。
            </p>
            <a
              href={publicPath('handouts/medication-timing.pdf')}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] inline-flex items-center gap-1 font-medium text-[#14533C] hover:underline whitespace-nowrap shrink-0"
            >
              <span>開啟原始圖表 PDF</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
