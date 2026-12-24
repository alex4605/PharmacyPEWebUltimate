import { useState } from 'react';
import {
  Menu,
  X,
  Clock,
  Bandage,
  ShieldCheck,
  Syringe,
  Play,
  Tablet,
  Type,
  HelpCircle,
  FolderPlus,
} from 'lucide-react';
import heroApothecaryImg from '../assets/images/hero-apothecary.webp';
import type { UseKioskSlideshowDataResult } from '../hooks/useKioskSlideshowData';
import { SafeImage } from './SafeImage';
import { FeaturedGameShowcase } from './FeaturedGameShowcase';
import { TimingFinderSection } from './TimingFinderSection';
import { WoundCareSection } from './WoundCareSection';
import { DosingAndHandoutsSection } from './DosingAndHandoutsSection';
import { HpvSdmSection } from './HpvSdmSection';
import { ArchiveHubSection } from './ArchiveHubSection';
import { KioskMediaManagerModal } from './kiosk/KioskMediaManagerModal';
import { QuickSectionNav } from './QuickSectionNav';
import { OfflineIndicator } from './OfflineIndicator';
import { PWAInstallButton } from './PWAInstallButton';
import { QuizModal } from './QuizModal';

const NAV_LINKS = [
  { href: '#timing', label: '用藥時間' },
  { href: '#wound-care', label: '傷口照護' },
  { href: '#safety', label: '劑量與單張' },
  { href: '#hpv-sdm', label: 'HPV 決策' },
  { href: '#archive-hub', label: '救護與作品' },
];

const QUICK_TOPICS = [
  {
    href: '#timing',
    index: '01',
    title: '用藥時間速查',
    detail: '14 類常見藥品早晚與餐前原則',
    icon: Clock,
  },
  {
    href: '#wound-care',
    index: '02',
    title: '傷口照護清單',
    detail: '8 項耗材檢核與 4 步驟圖解',
    icon: Bandage,
  },
  {
    href: '#safety',
    index: '03',
    title: '止痛藥與抗凝血',
    detail: '普拿疼劑量速算與 Warfarin 重點',
    icon: ShieldCheck,
  },
  {
    href: '#hpv-sdm',
    index: '04',
    title: 'HPV 疫苗決策',
    detail: '醫病共享決策（SDM）提問清單',
    icon: Syringe,
  },
];

interface HandbookViewProps {
  isLargeText: boolean;
  isQuizOpen: boolean;
  openEmsArticleId: string | null;
  slideshowData: UseKioskSlideshowDataResult;
  onToggleFontScale: () => void;
  onSetQuizOpen: (open: boolean) => void;
  onSelectEmsArticle: (id: string | null) => void;
  onOpenCounterView: () => void;
  onOpenGameView: () => void;
  onOpenDispatchView: () => void;
}

/**
 * 完整藥學衛教手札頁面（透過 React.lazy 延遲載入，讓櫃檯候藥平板首開更輕快）。
 */
export default function HandbookView({
  isLargeText,
  isQuizOpen,
  openEmsArticleId,
  slideshowData,
  onToggleFontScale,
  onSetQuizOpen,
  onSelectEmsArticle,
  onOpenCounterView,
  onOpenGameView,
  onOpenDispatchView,
}: HandbookViewProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isHandbookMediaManagerOpen, setIsHandbookMediaManagerOpen] = useState(false);

  return (
    <div className="min-h-[100dvh] bg-[#F8F7F4] text-[#161B19]">
      <OfflineIndicator />

      {/* Top Bar Contract: Exact 3 Zones balanced for iPad 7 portrait (810px) & landscape (1080px) */}
      <header className="sticky top-0 z-40 bg-[#F8F7F4]/95 backdrop-blur-xs border-b border-[#E6E4DE]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 min-h-16 py-2 flex items-center justify-between gap-4 lg:gap-8">
          <a
            href="#top"
            className="min-h-[44px] inline-flex items-center font-serif text-lg font-semibold tracking-tight text-[#161B19] whitespace-nowrap shrink-0"
          >
            藥學衛教手札
          </a>

          <nav
            aria-label="主導覽列"
            className="hidden md:flex items-center gap-4 lg:gap-7 text-sm font-medium text-[#525C58]"
          >
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="min-h-[44px] inline-flex items-center hover:text-[#161B19] hover:underline underline-offset-4 decoration-[#14533C] transition-colors whitespace-nowrap shrink-0"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={onOpenCounterView}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium bg-[#14533C] text-white rounded-lg hover:bg-[#0F3F2D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Tablet className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>櫃檯候藥模式</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? '關閉導覽選單' : '開啟導覽選單'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden min-h-[44px] min-w-[44px] flex items-center justify-center text-[#161B19] hover:bg-[#EBE9E3] rounded-lg transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav
            aria-label="行動版導覽選單"
            className="md:hidden border-t border-[#E6E4DE] bg-white px-5 py-3"
          >
            <div className="flex flex-col divide-y divide-[#E6E4DE]">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-3 text-sm font-medium text-[#161B19] hover:text-[#14533C]"
                >
                  {link.label}
                </a>
              ))}
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onToggleFontScale();
                }}
                className="py-3 text-left text-sm font-medium text-[#161B19] hover:text-[#14533C] cursor-pointer"
              >
                長輩友善大字模式（目前：{isLargeText ? '開' : '關'}）
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onSetQuizOpen(true);
                }}
                className="py-3 text-left text-sm font-medium text-[#14533C] cursor-pointer"
              >
                6 題用藥觀念小測驗
              </button>
            </div>
          </nav>
        )}
      </header>

      <main id="top">
        <section className="py-10 sm:py-12 lg:py-14 xl:py-16">
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 xl:gap-12 items-stretch">
              <div className="lg:col-span-6 flex flex-col justify-between py-1">
                <div>
                  <p className="text-xs font-medium tracking-wider text-[#14533C] mb-3.5">
                    藥局候藥櫃檯自助站 · 居家用藥速查與互動衛教
                  </p>
                  <h1 className="font-serif text-3xl sm:text-4xl xl:text-5xl font-semibold tracking-tight text-[#161B19] leading-[1.24] mb-4">
                    查清用藥，也玩懂藥局現場
                  </h1>
                  <p className="text-base leading-[1.85] text-[#525C58] max-w-xl mb-6">
                    專為社區藥局櫃檯平板與居家親友設計：快速查詢藥品早晚吃法、止痛藥安全劑量與居家傷口照護，還能在候藥時親手體驗社區藥局調劑與 119 線上派遣模擬。
                  </p>
                </div>

                <div className="space-y-4 pt-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={onOpenGameView}
                      className="min-h-[48px] inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold bg-[#14533C] text-white rounded-lg hover:bg-[#0F3F2D] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                      <span>玩《到你手上之前》藥局遊戲</span>
                    </button>
                    <button
                      type="button"
                      onClick={onOpenCounterView}
                      className="min-h-[48px] inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-[#14533C] bg-white border border-[#14533C]/35 rounded-lg hover:bg-[#EDF5F1] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Tablet className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>開啟純櫃檯平板模式</span>
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 pt-3 border-t border-[#E6E4DE]">
                    <button
                      type="button"
                      onClick={onToggleFontScale}
                      aria-pressed={isLargeText}
                      className={`min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                        isLargeText
                          ? 'bg-[#14533C] text-white border-[#14533C]'
                          : 'bg-white text-[#161B19] border-[#E6E4DE] hover:border-[#14533C]'
                      }`}
                    >
                      <Type className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{isLargeText ? '長輩大字模式：開' : '放大閱讀字體'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onSetQuizOpen(true)}
                      className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-[#161B19] bg-white border border-[#E6E4DE] rounded-lg hover:border-[#14533C] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <HelpCircle
                        className="w-4 h-4 text-[#14533C] shrink-0"
                        aria-hidden="true"
                      />
                      <span>1 分鐘用藥小測驗</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsHandbookMediaManagerOpen(true)}
                      className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-[#161B19] bg-white border border-[#E6E4DE] rounded-lg hover:border-[#14533C] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <FolderPlus
                        className="w-4 h-4 text-[#14533C] shrink-0"
                        aria-hidden="true"
                      />
                      <span>管理平板輪播媒體</span>
                    </button>

                    <PWAInstallButton />
                  </div>
                </div>
              </div>

              <div className="lg:col-span-6 overflow-hidden rounded-xl border border-[#E6E4DE] bg-[#EBE9E3] aspect-[16/10] lg:aspect-auto lg:min-h-[360px]">
                <SafeImage
                  src={heroApothecaryImg}
                  priority
                  alt="晨光照映在簡約藥瓶、溫開水與亞麻筆記本上的現代藥學靜物攝影"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-10 lg:mt-12 pt-8 lg:pt-10 border-t border-[#E6E4DE]">
              {QUICK_TOPICS.map((topic) => {
                const Icon = topic.icon;
                return (
                  <a
                    key={topic.href}
                    href={topic.href}
                    className="group p-5 bg-white border border-[#E6E4DE] rounded-xl hover:border-[#14533C]/50 transition-colors flex flex-col justify-between"
                  >
                    <div className="flex items-center justify-between text-xs text-[#525C58] mb-3">
                      <span className="font-mono tabular-nums">{topic.index}</span>
                      <Icon className="w-4 h-4 text-[#14533C]" aria-hidden="true" />
                    </div>
                    <div>
                      <h2 className="font-serif text-lg font-semibold text-[#161B19] group-hover:text-[#14533C] transition-colors">
                        {topic.title}
                      </h2>
                      <p className="text-xs text-[#525C58] mt-1 leading-relaxed">
                        {topic.detail}
                      </p>
                    </div>
                  </a>
                );
              })}
            </div>
          </div>
        </section>

        <FeaturedGameShowcase
          onLaunchGame={onOpenGameView}
          onLaunchDispatch={onOpenDispatchView}
        />

        <TimingFinderSection onOpenQuiz={() => onSetQuizOpen(true)} />
        <WoundCareSection />
        <DosingAndHandoutsSection
          onOpenEmsCase={() => onSelectEmsArticle('nsaid-gi-bleed')}
        />
        <HpvSdmSection />

        <ArchiveHubSection
          openEmsArticleId={openEmsArticleId}
          onSelectEmsArticle={onSelectEmsArticle}
          onLaunchDispatch={onOpenDispatchView}
        />
      </main>

      <footer className="border-t border-[#E6E4DE] bg-[#F8F7F4] py-12 pb-24 sm:pb-14">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 flex flex-col md:flex-row md:items-center justify-between gap-6 text-xs text-[#525C58]">
          <div className="space-y-1.5 max-w-xl leading-relaxed">
            <p className="font-serif text-sm font-semibold text-[#161B19]">
              藥學衛教手札
            </p>
            <p>
              本網站衛教資訊與互動模擬整理自實證文獻與藥學衛教教材，僅供一般民眾與親友健康教育參考，無法取代醫師診斷或藥師個別調劑建議。若有任何用藥疑慮或不適，請攜帶藥袋向醫療人員諮詢。
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenCounterView}
              className="min-h-[44px] inline-flex items-center px-1 hover:text-[#161B19] transition-colors cursor-pointer"
            >
              櫃檯候藥模式
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={onOpenGameView}
              className="min-h-[44px] inline-flex items-center px-1 hover:text-[#161B19] transition-colors cursor-pointer"
            >
              體驗藥局遊戲
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={onOpenDispatchView}
              className="min-h-[44px] inline-flex items-center px-1 hover:text-[#161B19] transition-colors cursor-pointer"
            >
              119 派遣模擬器
            </button>
            <span aria-hidden="true">·</span>
            <a
              href="#top"
              className="min-h-[44px] inline-flex items-center px-1 hover:text-[#161B19] transition-colors"
            >
              回到頂部
            </a>
          </div>
        </div>
      </footer>

      <QuickSectionNav
        isLargeText={isLargeText}
        onToggleFontScale={onToggleFontScale}
        onOpenCounterKiosk={onOpenCounterView}
      />

      <QuizModal isOpen={isQuizOpen} onClose={() => onSetQuizOpen(false)} />

      <KioskMediaManagerModal
        isOpen={isHandbookMediaManagerOpen}
        onClose={() => setIsHandbookMediaManagerOpen(false)}
        settings={slideshowData.settings}
        customSlides={slideshowData.customSlides}
        builtinSlides={slideshowData.builtinSlides}
        totalCustomBytes={slideshowData.totalCustomBytes}
        onUpdateSettings={slideshowData.updateSettings}
        onToggleBuiltinSlide={slideshowData.toggleBuiltinSlide}
      />
    </div>
  );
}
