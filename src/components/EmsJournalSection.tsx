import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  X,
  Stethoscope,
  BookOpen,
  Link2,
  Check,
} from 'lucide-react';
import {
  EMS_ARTICLES,
  type EmsArticle,
  type EmsArticleKind,
} from '../data/emsArticles';

interface EmsJournalSectionProps {
  openArticleId: string | null;
  onSelectArticle: (id: string | null) => void;
  onLaunchDispatch: () => void;
  embedded?: boolean;
  onlyModal?: boolean;
}

export function EmsJournalSection({
  openArticleId,
  onSelectArticle,
  onLaunchDispatch,
  embedded = false,
  onlyModal = false,
}: EmsJournalSectionProps) {
  const [filter, setFilter] = useState<'all' | EmsArticleKind>('all');
  const [copiedArticleId, setCopiedArticleId] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const filteredArticles = useMemo(() => {
    if (filter === 'all') return EMS_ARTICLES;
    return EMS_ARTICLES.filter((article) => article.kind === filter);
  }, [filter]);

  const activeArticle: EmsArticle | null = useMemo(
    () => EMS_ARTICLES.find((a) => a.id === openArticleId) ?? null,
    [openArticleId]
  );

  const activeIndex = activeArticle
    ? EMS_ARTICLES.findIndex((a) => a.id === activeArticle.id)
    : -1;

  useEffect(() => {
    setCopiedArticleId(null);
  }, [openArticleId]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const handleCopyLink = async (articleId: string) => {
    const shareUrl = `${window.location.origin}${window.location.pathname}${window.location.search}#ems=${encodeURIComponent(articleId)}`;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        const tempInput = document.createElement('input');
        tempInput.value = shareUrl;
        tempInput.style.position = 'fixed';
        tempInput.style.opacity = '0';
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand('copy');
        document.body.removeChild(tempInput);
      }
      setCopiedArticleId(articleId);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedArticleId((current) =>
          current === articleId ? null : current
        );
        copyTimerRef.current = null;
      }, 2000);
    } catch {
      setCopiedArticleId(null);
    }
  };

  useEffect(() => {
    if (!activeArticle) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onSelectArticle(null);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeArticle, onSelectArticle]);

  const counts = useMemo(
    () => ({
      all: EMS_ARTICLES.length,
      case: EMS_ARTICLES.filter((a) => a.kind === 'case').length,
      review: EMS_ARTICLES.filter((a) => a.kind === 'review').length,
    }),
    []
  );

  const listContent = (
    <>
      {/* Filter Controls */}
      <div
        className="inline-flex items-center gap-1 p-1 bg-[#ECEAE4] rounded-lg mb-7"
        role="tablist"
        aria-label="篩選救護專欄類型"
      >
          {(
            [
              { id: 'all', label: '全部專欄' },
              { id: 'case', label: '現場案例' },
              { id: 'review', label: '期刊導讀' },
            ] as const
          ).map((tab) => {
            const isActive = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setFilter(tab.id)}
                className={`min-h-[44px] px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'bg-white text-[#161B19] shadow-xs'
                    : 'text-[#525C58] hover:text-[#161B19]'
                }`}
              >
                <span>{tab.label}</span>
                <span className="ml-1.5 font-mono text-xs tabular-nums text-[#6B7571]">
                  {counts[tab.id]}
                </span>
              </button>
            );
          })}
        </div>

        {/* 2-Column Editorial Card Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredArticles.map((article, idx) => (
            <article
              key={article.id}
              className="bg-white border border-[#E6E4DE] rounded-xl p-6 sm:p-7 flex flex-col justify-between hover:border-[#14533C]/45 transition-colors"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#525C58] mb-3">
                  <span className="font-semibold text-[#14533C]">
                    {article.kindLabel}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{article.topicTag}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    難度 {article.difficultyText}
                  </span>
                </div>

                <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#161B19] leading-[1.35] mb-2.5">
                  {article.title}
                </h3>
                <p className="text-sm leading-[1.8] text-[#525C58] mb-5">
                  {article.summary}
                </p>
              </div>

              <div className="pt-4 border-t border-[#E6E4DE] flex items-center justify-between gap-4">
                <span className="text-xs text-[#78827E] truncate">
                  {article.difficultyNote}
                </span>
                <button
                  type="button"
                  onClick={() => onSelectArticle(article.id)}
                  className="min-h-[44px] inline-flex items-center gap-1.5 text-sm font-medium text-[#14533C] hover:text-[#0F3F2D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  aria-label={`閱讀專欄第 ${idx + 1} 篇：${article.title}`}
                >
                  <span>閱讀全文</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>

        {/* Cross-link to Interactive 119 Dispatch Simulator */}
        <div className="mt-8 bg-white border border-[#E6E4DE] rounded-xl p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wider text-[#14533C] mb-1.5">
              延伸閱讀體驗 · 從救護現場換位思考 119 派遣端
            </p>
            <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#161B19] mb-2">
              想體會 119 報案電話另一端怎麼分秒必爭嗎？
            </h3>
            <p className="text-sm leading-[1.8] text-[#525C58]">
              在《119 派遣模擬器》親手接聽電梯受困、機車車禍與內科 OHCA 三通報案電話，體會為什麼 119 總先追問地點與呼吸狀態，並實際操作手機定位、110 BPM 節拍器與急救先鋒調度。
            </p>
          </div>
          <button
            type="button"
            onClick={onLaunchDispatch}
            className="min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold bg-[#14533C] text-white rounded-lg hover:bg-[#0F3F2D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Stethoscope className="w-4 h-4" aria-hidden="true" />
            <span>啟動《119 派遣模擬器》</span>
          </button>
        </div>
    </>
  );

  const readerModal = activeArticle ? (
    <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#161B19]/65 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ems-reader-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) onSelectArticle(null);
          }}
        >
          <div className="w-full max-w-3xl max-h-[90dvh] bg-[#F8F7F4] border border-[#E6E4DE] rounded-xl overflow-hidden shadow-2xl flex flex-col">
            {/* Reader Sticky Header */}
            <div className="flex items-center justify-between gap-4 px-5 sm:px-7 py-3 bg-white border-b border-[#E6E4DE] shrink-0">
              <div className="flex items-center gap-2 text-xs text-[#525C58] min-w-0 truncate">
                <Stethoscope
                  className="w-4 h-4 text-[#14533C] shrink-0"
                  aria-hidden="true"
                />
                <span className="font-semibold text-[#14533C] shrink-0">
                  {activeArticle.kindLabel}
                </span>
                <span aria-hidden="true">·</span>
                <span className="truncate">{activeArticle.topicTag}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums shrink-0">
                  難度 {activeArticle.difficultyText}
                </span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleCopyLink(activeArticle.id)}
                  className="min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#525C58] hover:text-[#14533C] hover:bg-[#F3F2EE] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                >
                  {copiedArticleId === activeArticle.id ? (
                    <>
                      <Check
                        className="w-3.5 h-3.5 text-[#14533C]"
                        aria-hidden="true"
                      />
                      <span className="text-[#14533C]">已複製連結</span>
                    </>
                  ) : (
                    <>
                      <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>複製連結</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => onSelectArticle(null)}
                  aria-label="關閉專欄閱讀器"
                  className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#525C58] hover:text-[#161B19] hover:bg-[#F3F2EE] rounded-lg transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Reader Scrollable Body */}
            <article className="overflow-y-auto px-5 sm:px-8 py-6 sm:py-8 space-y-8">
              <header className="pb-6 border-b border-[#E6E4DE]">
                <p className="text-xs text-[#525C58] mb-2">
                  2025 救護協勤臨床筆記 · 案件均經去識別化處理
                </p>
                <h3
                  id="ems-reader-title"
                  className="font-serif text-2xl sm:text-3xl font-semibold text-[#161B19] leading-[1.3] mb-3"
                >
                  {activeArticle.title}
                </h3>
                <p className="text-base text-[#525C58] leading-relaxed">
                  {activeArticle.subtitle}
                </p>
              </header>

              {/* Structured Content Blocks */}
              <div className="space-y-7">
                {activeArticle.blocks.map((block) => (
                  <section key={block.heading} className="space-y-3">
                    <h4 className="font-serif text-lg font-semibold text-[#161B19]">
                      {block.heading}
                    </h4>

                    {block.paragraphs?.map((p) => (
                      <p
                        key={p}
                        className="text-sm sm:text-base leading-[1.9] text-[#2D3532]"
                      >
                        {p}
                      </p>
                    ))}

                    {block.bullets && (
                      <ul className="space-y-2.5 text-sm sm:text-base leading-[1.85] text-[#2D3532]">
                        {block.bullets.map((bullet) => (
                          <li key={bullet} className="flex items-start gap-2.5">
                            <span
                              className="text-[#14533C] font-semibold mt-0.5 shrink-0"
                              aria-hidden="true"
                            >
                              •
                            </span>
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {block.vitalRows && (
                      <dl className="bg-white border border-[#E6E4DE] rounded-lg divide-y divide-[#E6E4DE] text-sm">
                        {block.vitalRows.map((row) => (
                          <div
                            key={row.label}
                            className="p-4 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4"
                          >
                            <dt className="sm:col-span-4 font-semibold text-[#525C58]">
                              {row.label}
                            </dt>
                            <dd className="sm:col-span-8 text-[#161B19] leading-relaxed font-mono text-xs sm:text-sm tabular-nums">
                              {row.value}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    )}

                    {block.metricsComparison && (
                      <div className="bg-white border border-[#E6E4DE] rounded-lg p-5 space-y-5">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#525C58] pb-3 border-b border-[#E6E4DE]">
                          <span>
                            綠色：通氣較佳組（≥ 50% 暫停成功通氣）
                          </span>
                          <span>
                            灰色：通氣不佳組（&lt; 50% 暫停成功通氣）
                          </span>
                        </div>
                        {block.metricsComparison.map((metric) => (
                          <div key={metric.label} className="space-y-2">
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <span className="text-sm font-semibold text-[#161B19]">
                                {metric.label}
                              </span>
                              <span className="text-xs text-[#525C58]">
                                {metric.note}
                              </span>
                            </div>
                            <div className="space-y-1.5">
                              <div className="flex items-center gap-3">
                                <div className="flex-1 h-2.5 bg-[#EFECE6] rounded-full overflow-hidden">
                                  <div
                                    className="h-full bg-[#14533C] rounded-full"
                                    style={{
                                      width: `${Math.min(metric.betterValue * 2, 100)}%`,
                                    }}
                                  />
                                </div>
                                <span className="w-14 text-right font-mono text-xs font-semibold tabular-nums text-[#14533C]">
                                  {metric.betterValue}
                                  {metric.unit}
                                </span>
                              </div>
                              <div className="flex items-center gap-3">
                                <div className="flex-1 h-2.5 bg-[#EFECE6] rounded-full overflow-hidden">
                                  <div
                                    className="h-full bg-[#9CA3AF] rounded-full"
                                    style={{
                                      width: `${Math.min(metric.worseValue * 2, 100)}%`,
                                    }}
                                  />
                                </div>
                                <span className="w-14 text-right font-mono text-xs tabular-nums text-[#525C58]">
                                  {metric.worseValue}
                                  {metric.unit}
                                </span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>
                ))}
              </div>

              {/* Clinical Pearls Box */}
              <section className="bg-white border border-[#14533C]/30 rounded-xl p-5 sm:p-6">
                <p className="text-xs font-semibold text-[#14533C] mb-3">
                  臨床錦囊 · 核心重點整理
                </p>
                <ul className="space-y-2.5 text-sm leading-[1.8] text-[#161B19]">
                  {activeArticle.clinicalPearls.map((pearl, idx) => (
                    <li key={pearl} className="flex items-start gap-2.5">
                      <span className="font-mono text-xs font-semibold tabular-nums text-[#14533C] mt-0.5 shrink-0">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span>{pearl}</span>
                    </li>
                  ))}
                </ul>
              </section>

              {/* References */}
              <footer className="pt-5 border-t border-[#E6E4DE]">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#525C58] mb-2.5">
                  <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>參考文獻與指引</span>
                </div>
                <ol className="space-y-1.5 text-xs leading-relaxed text-[#525C58]">
                  {activeArticle.references.map((ref, idx) => (
                    <li key={ref} className="flex items-baseline gap-2">
                      <span className="font-mono tabular-nums shrink-0">
                        {idx + 1}.
                      </span>
                      <cite className="not-italic">{ref}</cite>
                    </li>
                  ))}
                </ol>
              </footer>
            </article>

            {/* Reader Footer Prev/Next Navigation */}
            <div className="px-5 sm:px-7 py-2.5 bg-white border-t border-[#E6E4DE] flex items-center justify-between gap-4 shrink-0 text-xs sm:text-sm">
              <button
                type="button"
                disabled={activeIndex <= 0}
                onClick={() => {
                  if (activeIndex > 0) {
                    onSelectArticle(EMS_ARTICLES[activeIndex - 1].id);
                  }
                }}
                className="min-h-[44px] px-2 inline-flex items-center gap-1 font-medium text-[#161B19] hover:text-[#14533C] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                <span>上一篇</span>
              </button>

              <span className="font-mono text-xs tabular-nums text-[#525C58]">
                {String(activeIndex + 1).padStart(2, '0')} /{' '}
                {String(EMS_ARTICLES.length).padStart(2, '0')}
              </span>

              <button
                type="button"
                disabled={activeIndex >= EMS_ARTICLES.length - 1}
                onClick={() => {
                  if (activeIndex < EMS_ARTICLES.length - 1) {
                    onSelectArticle(EMS_ARTICLES[activeIndex + 1].id);
                  }
                }}
                className="min-h-[44px] px-2 inline-flex items-center gap-1 font-medium text-[#161B19] hover:text-[#14533C] disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <span>下一篇</span>
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
  ) : null;

  if (onlyModal) {
    return readerModal;
  }

  if (embedded) {
    return (
      <div>
        {listContent}
        {readerModal}
      </div>
    );
  }

  return (
    <section
      id="ems-notes"
      className="py-16 md:py-20 lg:py-24 border-t border-[#E6E4DE]"
      aria-labelledby="ems-heading"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end mb-10">
          <div className="lg:col-span-7">
            <p className="text-xs font-medium tracking-wider text-[#525C58] mb-3">
              05 · 進階閱讀 · 2025 救護協勤臨床筆記 · EMS Field Notes
            </p>
            <h2
              id="ems-heading"
              className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#161B19] leading-[1.25]"
            >
              走入救護現場與期刊導讀
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-sm sm:text-base leading-[1.8] text-[#525C58]">
              收錄於消防救護協勤期間整理之去識別化案例回顧與國際論文導讀。本區內容偏進階臨床推理，適合醫療與救護夥伴深讀，一般民眾亦可點開第一篇了解止痛藥與心臟用藥的隱藏警訊。
            </p>
          </div>
        </div>
        {listContent}
      </div>
      {readerModal}
    </section>
  );
}
