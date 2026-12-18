import { useState } from 'react';
import { BookOpen, Building2, Stethoscope } from 'lucide-react';
import { EMS_ARTICLES } from '../data/emsArticles';
import { REFERENCES } from '../data/pharmacyContent';
import { EmsJournalSection } from './EmsJournalSection';
import { PortfolioAndArchiveSection } from './PortfolioAndArchiveSection';

type ArchiveTab = 'ems' | 'pharmacy' | 'references-about';

interface ArchiveHubSectionProps {
  openEmsArticleId: string | null;
  onSelectEmsArticle: (id: string | null) => void;
  onLaunchDispatch: () => void;
}

export function ArchiveHubSection({
  openEmsArticleId,
  onSelectEmsArticle,
  onLaunchDispatch,
}: ArchiveHubSectionProps) {
  const [activeTab, setActiveTab] = useState<ArchiveTab>('ems');

  return (
    <section
      id="archive-hub"
      className="py-16 md:py-20 lg:py-24 border-t border-[#E6E4DE] bg-[#F2F0EA]/45"
      aria-labelledby="archive-hub-heading"
    >
      {/* Anchor compatibility for existing #ems-notes & #about links */}
      <div id="ems-notes" className="scroll-mt-20" />
      <div id="about" className="scroll-mt-20" />

      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-end mb-8">
          <div className="lg:col-span-7">
            <p className="text-xs font-medium tracking-wider text-[#525C58] mb-3">
              05 · 進階閱讀與作品歸檔 · Field Notes & Archive
            </p>
            <h2
              id="archive-hub-heading"
              className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#161B19] leading-[1.25]"
            >
              救護筆記、藥局企劃與文獻
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-sm sm:text-base leading-[1.8] text-[#525C58]">
              將進階救護現場筆記、學生時期社區藥局企劃與全站實證參考文獻收斂於此分頁，保持主頁衛教動線俐落好讀，需要深讀時隨時切換查閱。
            </p>
          </div>
        </div>

        {/* Consolidated Tab Strip */}
        <div
          className="inline-flex flex-wrap items-center gap-1.5 p-1.5 bg-[#E9E6DF] rounded-xl mb-8"
          role="tablist"
          aria-label="進階閱讀與作品集分頁"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'ems'}
            onClick={() => setActiveTab('ems')}
            className={`min-h-[44px] inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'ems'
                ? 'bg-white text-[#161B19] shadow-xs'
                : 'text-[#525C58] hover:text-[#161B19]'
            }`}
          >
            <Stethoscope className="w-4 h-4 text-[#14533C]" aria-hidden="true" />
            <span>救護臨床筆記</span>
            <span className="font-mono text-xs tabular-nums text-[#6B7571]">
              {EMS_ARTICLES.length}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'pharmacy'}
            onClick={() => setActiveTab('pharmacy')}
            className={`min-h-[44px] inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'pharmacy'
                ? 'bg-white text-[#161B19] shadow-xs'
                : 'text-[#525C58] hover:text-[#161B19]'
            }`}
          >
            <Building2 className="w-4 h-4 text-[#14533C]" aria-hidden="true" />
            <span>果貿模擬藥局企劃</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'references-about'}
            onClick={() => setActiveTab('references-about')}
            className={`min-h-[44px] inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'references-about'
                ? 'bg-white text-[#161B19] shadow-xs'
                : 'text-[#525C58] hover:text-[#161B19]'
            }`}
          >
            <BookOpen className="w-4 h-4 text-[#14533C]" aria-hidden="true" />
            <span>實證文獻與關於本站</span>
            <span className="font-mono text-xs tabular-nums text-[#6B7571]">
              {REFERENCES.length}
            </span>
          </button>
        </div>

        {/* Active Tab Body */}
        {activeTab === 'ems' ? (
          <EmsJournalSection
            openArticleId={openEmsArticleId}
            onSelectArticle={onSelectEmsArticle}
            onLaunchDispatch={onLaunchDispatch}
            embedded
          />
        ) : (
          <>
            <PortfolioAndArchiveSection embeddedTab={activeTab} />
            {/* Keep #ems=<id> reader modal active even when browsing other archive tabs */}
            <EmsJournalSection
              openArticleId={openEmsArticleId}
              onSelectArticle={onSelectEmsArticle}
              onLaunchDispatch={onLaunchDispatch}
              onlyModal
            />
          </>
        )}
      </div>
    </section>
  );
}
