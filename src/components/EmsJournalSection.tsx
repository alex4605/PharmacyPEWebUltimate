import { useMemo, useState } from 'react';
import { ArrowUpRight, Stethoscope } from 'lucide-react';
import {
  EMS_ARTICLES,
  type EmsArticle,
  type EmsArticleKind,
} from '../data/emsArticles';
import { EmsArticleModal } from './EmsArticleModal';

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

  const filteredArticles = useMemo(() => {
    if (filter === 'all') return EMS_ARTICLES;
    return EMS_ARTICLES.filter((article) => article.kind === filter);
  }, [filter]);

  const activeArticle: EmsArticle | null = useMemo(
    () => EMS_ARTICLES.find((a) => a.id === openArticleId) ?? null,
    [openArticleId]
  );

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

  const readerModal = (
    <EmsArticleModal
      article={activeArticle}
      onSelectArticle={onSelectArticle}
    />
  );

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
