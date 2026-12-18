import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import {
  Menu,
  X,
  ArrowRight,
  Clock,
  Bandage,
  ShieldCheck,
  Syringe,
  Play,
} from 'lucide-react';
import heroApothecaryImg from './assets/images/hero-apothecary.webp';
import { SafeImage } from './components/SafeImage';
import { FeaturedGameShowcase } from './components/FeaturedGameShowcase';
import { TimingFinderSection } from './components/TimingFinderSection';
import { WoundCareSection } from './components/WoundCareSection';
import { DosingAndHandoutsSection } from './components/DosingAndHandoutsSection';
import { HpvSdmSection } from './components/HpvSdmSection';
import { EmsJournalSection } from './components/EmsJournalSection';
import { PortfolioAndArchiveSection } from './components/PortfolioAndArchiveSection';
import { QuizModal } from './components/QuizModal';
import { EMS_ARTICLES } from './data/emsArticles';

const PharmacyGameApp = lazy(() => import('./games/pharmacy/PharmacyGameApp'));
const DispatchGameView = lazy(() => import('./components/DispatchGameView'));

const resolveViewFromHash = (hash: string): 'handbook' | 'game' | 'dispatch' => {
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
  { href: '#ems-notes', label: '救護與作品' },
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
  const [activeView, setActiveView] = useState<'handbook' | 'game' | 'dispatch'>(
    () => resolveViewFromHash(window.location.hash)
  );
  const [isQuizOpen, setIsQuizOpen] = useState(false);
  const [openEmsArticleId, setOpenEmsArticleId] = useState<string | null>(() =>
    parseEmsHash(window.location.hash)
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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

  const openGameView = useCallback(() => {
    setMobileMenuOpen(false);
    setIsQuizOpen(false);
    setOpenEmsArticleId(null);
    setActiveView('game');
    if (window.location.hash !== '#play-game') {
      window.history.pushState(null, '', '#play-game');
    }
    window.scrollTo(0, 0);
  }, []);

  const openDispatchView = useCallback(() => {
    setMobileMenuOpen(false);
    setIsQuizOpen(false);
    setOpenEmsArticleId(null);
    setActiveView('dispatch');
    if (window.location.hash !== '#play-dispatch') {
      window.history.pushState(null, '', '#play-dispatch');
    }
    window.scrollTo(0, 0);
  }, []);

  const exitSubView = useCallback(() => {
    setActiveView('handbook');
    if (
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
      setActiveView(resolveViewFromHash(hash));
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
        <PharmacyGameApp onExitToHandbook={exitSubView} />
      </Suspense>
    );
  }

  if (activeView === 'dispatch') {
    return (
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
        <DispatchGameView onExitToHandbook={exitSubView} />
      </Suspense>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-[#F8F7F4] text-[#161B19]">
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
              onClick={openGameView}
              className="min-h-[44px] px-4 py-2 text-sm font-medium bg-[#14533C] text-white rounded-lg hover:bg-[#0F3F2D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              體驗藥局遊戲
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
        {/* Editorial Split-Screen Hero */}
        <section className="py-10 sm:py-12 lg:py-14 xl:py-20">
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 xl:gap-12 items-stretch">
              {/* Left Typographic Column */}
              <div className="lg:col-span-6 flex flex-col justify-between py-1">
                <div>
                  <p className="text-xs font-medium tracking-wider text-[#525C58] mb-4">
                    居家用藥與傷口照護 · 互動遊戲與實證衛教手札
                  </p>
                  <h1 className="font-serif text-4xl sm:text-[44px] xl:text-5xl font-semibold tracking-tight text-[#161B19] leading-[1.2] mb-5">
                    把複雜的藥學知識，整理成親友查得到的安心手札
                  </h1>
                  <p className="text-base leading-[1.85] text-[#525C58] max-w-xl mb-7">
                    收錄用藥早晚時間速查、無痛傷口照護清單、普拿疼與抗凝血劑重點、HPV 疫苗共享決策輔助，以及 3 分鐘社區藥局互動遊戲《到你手上之前》——無論居家查詢或候藥體驗都一次到位。
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3.5 pt-2">
                  <button
                    type="button"
                    onClick={openGameView}
                    className="min-h-[48px] inline-flex items-center gap-2 px-6 py-3 text-sm font-medium bg-[#14533C] text-white rounded-lg hover:bg-[#0F3F2D] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                    <span>玩《到你手上之前》藥局遊戲</span>
                  </button>
                  <a
                    href="#timing"
                    className="min-h-[48px] inline-flex items-center gap-1.5 px-5 py-3 text-sm font-medium text-[#161B19] bg-white border border-[#E6E4DE] rounded-lg hover:border-[#14533C] transition-colors whitespace-nowrap"
                  >
                    <span>直接查藥品服藥時間</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </a>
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
          onLaunchGame={openGameView}
          onLaunchDispatch={openDispatchView}
        />

        {/* Main Clinical Sections */}
        <TimingFinderSection onOpenQuiz={() => setIsQuizOpen(true)} />
        <WoundCareSection />
        <DosingAndHandoutsSection
          onOpenEmsCase={() => selectEmsArticle('nsaid-gi-bleed')}
        />
        <HpvSdmSection />
        <EmsJournalSection
          openArticleId={openEmsArticleId}
          onSelectArticle={selectEmsArticle}
          onLaunchDispatch={openDispatchView}
        />
        <PortfolioAndArchiveSection />
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-[#E6E4DE] bg-[#F8F7F4] py-12">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 flex flex-col md:flex-row md:items-center justify-between gap-6 text-xs text-[#525C58]">
          <div className="space-y-1.5 max-w-xl leading-relaxed">
            <p className="font-serif text-sm font-semibold text-[#161B19]">
              藥學衛教手札
            </p>
            <p>
              本網站衛教資訊與互動模擬遊戲整理自實證文獻與藥學衛教教材，僅供一般民眾與親友健康教育參考，無法取代醫師診斷或個別處方藥師之專業調劑建議。若有任何用藥疑慮或不適症狀，請攜帶藥袋諮詢醫療人員。
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={openGameView}
              className="min-h-[44px] inline-flex items-center px-1 hover:text-[#161B19] transition-colors cursor-pointer"
            >
              體驗藥局遊戲
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={openDispatchView}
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

      {/* Interactive Quiz Modal */}
      <QuizModal isOpen={isQuizOpen} onClose={() => setIsQuizOpen(false)} />
    </div>
  );
}
