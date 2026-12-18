import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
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
} from 'lucide-react';
import heroApothecaryImg from './assets/images/hero-apothecary.webp';
import { SafeImage } from './components/SafeImage';
import { FeaturedGameShowcase } from './components/FeaturedGameShowcase';
import { TimingFinderSection } from './components/TimingFinderSection';
import { WoundCareSection } from './components/WoundCareSection';
import { DosingAndHandoutsSection } from './components/DosingAndHandoutsSection';
import { HpvSdmSection } from './components/HpvSdmSection';
import { ArchiveHubSection } from './components/ArchiveHubSection';
import { CounterKioskView } from './components/CounterKioskView';
import { QuickSectionNav } from './components/QuickSectionNav';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { QuizModal } from './components/QuizModal';
import { useFontScale } from './hooks/useFontScale';
import { EMS_ARTICLES } from './data/emsArticles';

const PharmacyGameApp = lazy(() => import('./games/pharmacy/PharmacyGameApp'));
const DispatchGameView = lazy(() => import('./components/DispatchGameView'));

type ActiveView = 'handbook' | 'counter' | 'game' | 'dispatch';

const resolveViewFromHash = (hash: string): ActiveView => {
  if (hash === '#counter') return 'counter';
  if (hash === '#play-game') return 'game';
  if (hash === '#play-dispatch') return 'dispatch';
  return 'handbook';
};

const parseEmsHash = (hash: string): string | null => {
  if (!hash.startsWith('#ems=')) return null;
  try {
    const id = decodeURIComponent(hash.slice(5));
    return EMS_ARTICLES.some((article) => article.id === id) ? id : null;
  } catch {
    return null;
  }
};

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

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>(() =>
    resolveViewFromHash(window.location.hash)
  );
  const returnViewRef = useRef<'handbook' | 'counter'>(
    window.location.hash === '#counter' ? 'counter' : 'handbook'
  );
  const [isQuizOpen, setIsQuizOpen] = useState(false);
  const [openEmsArticleId, setOpenEmsArticleId] = useState<string | null>(() =>
    parseEmsHash(window.location.hash)
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { isLargeText, toggleFontScale } = useFontScale();

  const selectEmsArticle = useCallback((id: string | null) => {
    setOpenEmsArticleId(id);
    const baseUrl = `${window.location.pathname}${window.location.search}`;
    if (id) {
      const nextHash = `#ems=${encodeURIComponent(id)}`;
      if (window.location.hash !== nextHash) {
        if (window.location.hash.startsWith('#ems=')) {
          window.history.replaceState(null, '', nextHash);
        } else {
          window.history.pushState(null, '', nextHash);
        }
      }
    } else if (window.location.hash.startsWith('#ems=')) {
      window.history.replaceState(null, '', baseUrl);
    }
  }, []);

  const openCounterView = useCallback(() => {
    setMobileMenuOpen(false);
    setIsQuizOpen(false);
    setOpenEmsArticleId(null);
    returnViewRef.current = 'counter';
    setActiveView('counter');
    if (window.location.hash !== '#counter') {
      window.history.pushState(null, '', '#counter');
    }
    window.scrollTo(0, 0);
  }, []);

  const openHandbookView = useCallback(() => {
    setMobileMenuOpen(false);
    setIsQuizOpen(false);
    returnViewRef.current = 'handbook';
    setActiveView('handbook');
    if (
      window.location.hash === '#counter' ||
      window.location.hash === '#play-game' ||
      window.location.hash === '#play-dispatch'
    ) {
      window.history.replaceState(
        null,
        '',
        `${window.location.pathname}${window.location.search}`
      );
    }
    window.scrollTo(0, 0);
  }, []);

  const openGameView = useCallback((from: 'handbook' | 'counter' = 'handbook') => {
    returnViewRef.current = from;
    setMobileMenuOpen(false);
    setIsQuizOpen(false);
    setOpenEmsArticleId(null);
    setActiveView('game');
    if (window.location.hash !== '#play-game') {
      window.history.pushState(null, '', '#play-game');
    }
    window.scrollTo(0, 0);
  }, []);

  const openDispatchView = useCallback(
    (from: 'handbook' | 'counter' = 'handbook') => {
      returnViewRef.current = from;
      setMobileMenuOpen(false);
      setIsQuizOpen(false);
      setOpenEmsArticleId(null);
      setActiveView('dispatch');
      if (window.location.hash !== '#play-dispatch') {
        window.history.pushState(null, '', '#play-dispatch');
      }
      window.scrollTo(0, 0);
    },
    []
  );

  const exitGameSubView = useCallback(() => {
    const target = returnViewRef.current;
    setActiveView(target);
    if (target === 'counter') {
      window.history.replaceState(null, '', '#counter');
    } else if (
      window.location.hash === '#play-game' ||
      window.location.hash === '#play-dispatch'
    ) {
      window.history.replaceState(
        null,
        '',
        `${window.location.pathname}${window.location.search}`
      );
    }
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    const handleHashOrPop = () => {
      const hash = window.location.hash;
      const resolved = resolveViewFromHash(hash);
      if (resolved === 'counter' || resolved === 'handbook') {
        returnViewRef.current = resolved;
      }
      setActiveView(resolved);
      setOpenEmsArticleId(parseEmsHash(hash));
    };
    window.addEventListener('hashchange', handleHashOrPop);
    window.addEventListener('popstate', handleHashOrPop);
    return () => {
      window.removeEventListener('hashchange', handleHashOrPop);
      window.removeEventListener('popstate', handleHashOrPop);
    };
  }, []);

  if (activeView === 'game') {
    return (
      <>
        <OfflineIndicator />
        <Suspense
          fallback={
            <div className="min-h-[100dvh] bg-[#F8F7F4] text-[#161B19] flex flex-col items-center justify-center px-6 text-center">
              <p className="text-xs font-medium tracking-wider text-[#525C58] mb-2">
                載入互動體驗中
              </p>
              <p className="font-serif text-xl font-semibold text-[#14533C]">
                正在準備《到你手上之前》藥局櫃檯⋯⋯
              </p>
            </div>
          }
        >
          <PharmacyGameApp onExitToHandbook={exitGameSubView} />
        </Suspense>
      </>
    );
  }

  if (activeView === 'dispatch') {
    return (
      <>
        <OfflineIndicator />
        <Suspense
          fallback={
            <div className="min-h-[100dvh] bg-[#0c1320] text-[#e8eef9] flex flex-col items-center justify-center px-6 text-center">
              <p className="text-xs font-medium tracking-wider text-[#8fa0bd] mb-2">
                載入互動體驗中
              </p>
              <p className="font-serif text-xl font-semibold text-[#ffb020]">
                正在連線 119 值班派遣台⋯⋯
              </p>
            </div>
          }
        >
          <DispatchGameView onExitToHandbook={exitGameSubView} />
        </Suspense>
      </>
    );
  }

  if (activeView === 'counter') {
    return (
      <>
        <OfflineIndicator />
        <CounterKioskView
          isLargeText={isLargeText}
          onToggleFontScale={toggleFontScale}
          onLaunchPharmacyGame={() => openGameView('counter')}
          onLaunchDispatchGame={() => openDispatchView('counter')}
          onOpenQuiz={() => setIsQuizOpen(true)}
          onExitToHandbook={openHandbookView}
        />
        <QuizModal isOpen={isQuizOpen} onClose={() => setIsQuizOpen(false)} />
      </>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-[#F8F7F4] text-[#161B19]">
      <OfflineIndicator />

      {/* Top Bar Contract: Exact 3 Zones balanced for iPad 7 portrait (810px) & landscape (1080px) */}
      <header className="sticky top-0 z-40 bg-[#F8F7F4]/95 backdrop-blur-xs border-b border-[#E6E4DE]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4 lg:gap-8">
          {/* Zone 1: Single text wordmark */}
          <a
            href="#top"
            className="min-h-[44px] inline-flex items-center font-serif text-lg font-semibold tracking-tight text-[#161B19] whitespace-nowrap shrink-0"
          >
            藥學衛教手札
          </a>

          {/* Zone 2: 5 clean single-line navigation links */}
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

          {/* Zone 3: 1 primary CTA (plus compact mobile menu toggle on small viewports) */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={openCounterView}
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

        {/* Mobile Drawer */}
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
                  toggleFontScale();
                }}
                className="py-3 text-left text-sm font-medium text-[#161B19] hover:text-[#14533C] cursor-pointer"
              >
                長輩友善大字模式（目前：{isLargeText ? '開' : '關'}）
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setIsQuizOpen(true);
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
        {/* Waiting-Room Pharmacy Counter First Screen */}
        <section className="py-10 sm:py-12 lg:py-14 xl:py-16">
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 xl:gap-12 items-stretch">
              {/* Left Typographic Column */}
              <div className="lg:col-span-6 flex flex-col justify-between py-1">
                <div>
                  <p className="text-xs font-medium tracking-wider text-[#14533C] mb-3.5">
                    藥局候藥櫃檯自助站 · 居家用藥速查與互動衛教
                  </p>
                  <h1 className="font-serif text-4xl sm:text-[42px] xl:text-[46px] font-semibold tracking-tight text-[#161B19] leading-[1.2] mb-4">
                    領藥空檔，先查清楚怎麼吃藥，也能玩 3 分鐘藥局遊戲
                  </h1>
                  <p className="text-base leading-[1.85] text-[#525C58] max-w-xl mb-6">
                    專為社區藥局櫃檯平板與居家親友設計：快速查詢藥品早晚吃法、止痛藥安全劑量與無痛傷口照護，還能在候藥時親手體驗社區藥局調劑與 119 線上派遣模擬。
                  </p>
                </div>

                <div className="space-y-4 pt-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => openGameView('handbook')}
                      className="min-h-[48px] inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold bg-[#14533C] text-white rounded-lg hover:bg-[#0F3F2D] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Play
                        className="w-4 h-4 fill-current"
                        aria-hidden="true"
                      />
                      <span>玩《到你手上之前》藥局遊戲</span>
                    </button>
                    <button
                      type="button"
                      onClick={openCounterView}
                      className="min-h-[48px] inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-[#14533C] bg-white border border-[#14533C]/35 rounded-lg hover:bg-[#EDF5F1] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Tablet className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>開啟純櫃檯平板模式</span>
                    </button>
                  </div>

                  {/* Compact Counter & Accessibility Utility Strip */}
                  <div className="flex flex-wrap items-center gap-2.5 pt-3 border-t border-[#E6E4DE]">
                    <button
                      type="button"
                      onClick={toggleFontScale}
                      aria-pressed={isLargeText}
                      className={`min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                        isLargeText
                          ? 'bg-[#14533C] text-white border-[#14533C]'
                          : 'bg-white text-[#161B19] border-[#E6E4DE] hover:border-[#14533C]'
                      }`}
                    >
                      <Type className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>
                        {isLargeText ? '長輩大字模式：開' : '放大閱讀字體'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsQuizOpen(true)}
                      className="min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-[#161B19] bg-white border border-[#E6E4DE] rounded-lg hover:border-[#14533C] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <HelpCircle
                        className="w-4 h-4 text-[#14533C] shrink-0"
                        aria-hidden="true"
                      />
                      <span>1 分鐘用藥小測驗</span>
                    </button>

                    <PWAInstallButton />
                  </div>
                </div>
              </div>

              {/* Right Focal Visual Column */}
              <div className="lg:col-span-6 overflow-hidden rounded-xl border border-[#E6E4DE] bg-[#EBE9E3] aspect-[16/10] lg:aspect-auto lg:min-h-[360px]">
                <SafeImage
                  src={heroApothecaryImg}
                  alt="晨光照映在簡約藥瓶、溫開水與亞麻筆記本上的現代藥學靜物攝影"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* Full-Width 4-Column Quick Access Strip below Hero Split */}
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
                      <span className="font-mono tabular-nums">
                        {topic.index}
                      </span>
                      <Icon
                        className="w-4 h-4 text-[#14533C]"
                        aria-hidden="true"
                      />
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

        {/* Featured Interactive Game Showcase */}
        <FeaturedGameShowcase
          onLaunchGame={() => openGameView('handbook')}
          onLaunchDispatch={() => openDispatchView('handbook')}
        />

        {/* Main Clinical Sections */}
        <TimingFinderSection onOpenQuiz={() => setIsQuizOpen(true)} />
        <WoundCareSection />
        <DosingAndHandoutsSection
          onOpenEmsCase={() => selectEmsArticle('nsaid-gi-bleed')}
        />
        <HpvSdmSection />

        {/* Consolidated Tabbed Archive Hub (EMS Notes + Community Pharmacy + References & About) */}
        <ArchiveHubSection
          openEmsArticleId={openEmsArticleId}
          onSelectEmsArticle={selectEmsArticle}
          onLaunchDispatch={() => openDispatchView('handbook')}
        />
      </main>

      {/* Quiet Editorial Footer */}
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
              onClick={openCounterView}
              className="min-h-[44px] inline-flex items-center px-1 hover:text-[#161B19] transition-colors cursor-pointer"
            >
              櫃檯候藥模式
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => openGameView('handbook')}
              className="min-h-[44px] inline-flex items-center px-1 hover:text-[#161B19] transition-colors cursor-pointer"
            >
              體驗藥局遊戲
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => openDispatchView('handbook')}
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

      {/* Floating Quick Section Navigator & Accessibility Switch */}
      <QuickSectionNav
        isLargeText={isLargeText}
        onToggleFontScale={toggleFontScale}
        onOpenCounterKiosk={openCounterView}
      />

      {/* Interactive Quiz Modal */}
      <QuizModal isOpen={isQuizOpen} onClose={() => setIsQuizOpen(false)} />
    </div>
  );
}
