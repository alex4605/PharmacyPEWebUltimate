import { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Link2,
  Stethoscope,
  X,
} from 'lucide-react';
import { EMS_ARTICLES, type EmsArticle } from '../data/emsArticles';
import { useModalOverlay } from '../hooks/useModalOverlay';

interface EmsArticleModalProps {
  article: EmsArticle | null;
  onSelectArticle: (id: string | null) => void;
}

export function EmsArticleModal({
  article,
  onSelectArticle,
}: EmsArticleModalProps) {
  const [copiedArticleId, setCopiedArticleId] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useModalOverlay(Boolean(article), () => onSelectArticle(null));

  useEffect(() => {
    setCopiedArticleId(null);
  }, [article?.id]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  if (!article) return null;

  const activeIndex = EMS_ARTICLES.findIndex((a) => a.id === article.id);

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
        setCopiedArticleId((current) => (current === articleId ? null : current));
        copyTimerRef.current = null;
      }, 2000);
    } catch {
      setCopiedArticleId(null);
    }
  };

  return (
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
              {article.kindLabel}
            </span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{article.topicTag}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums shrink-0">
              難度 {article.difficultyText}
            </span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => handleCopyLink(article.id)}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#525C58] hover:text-[#14533C] hover:bg-[#F3F2EE] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              {copiedArticleId === article.id ? (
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
              {article.title}
            </h3>
            <p className="text-base text-[#525C58] leading-relaxed">
              {article.subtitle}
            </p>
          </header>

          {/* Structured Content Blocks */}
          <div className="space-y-7">
            {article.blocks.map((block) => (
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
                      <span>綠色：通氣較佳組（≥ 50% 暫停成功通氣）</span>
                      <span>灰色：通氣不佳組（&lt; 50% 暫停成功通氣）</span>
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
              {article.clinicalPearls.map((pearl, idx) => (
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
              {article.references.map((ref, idx) => (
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
  );
}
