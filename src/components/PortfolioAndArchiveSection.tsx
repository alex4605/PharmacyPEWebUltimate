import { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  MapPin,
  BookOpen,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import {
  COMMUNITY_PHARMACY_GALLERY,
  REFERENCES,
} from '../data/pharmacyContent';
import { SafeImage } from './SafeImage';

export function PortfolioAndArchiveSection() {
  const [slideIndex, setSlideIndex] = useState(0);
  const [showMap, setShowMap] = useState(false);
  const [showAllRefs, setShowAllRefs] = useState(false);

  const currentSlide = COMMUNITY_PHARMACY_GALLERY[slideIndex];
  const visibleRefs = showAllRefs ? REFERENCES : REFERENCES.slice(0, 5);

  const handlePrev = () => {
    setSlideIndex((prev) =>
      prev === 0 ? COMMUNITY_PHARMACY_GALLERY.length - 1 : prev - 1
    );
  };

  const handleNext = () => {
    setSlideIndex((prev) =>
      prev === COMMUNITY_PHARMACY_GALLERY.length - 1 ? 0 : prev + 1
    );
  };

  return (
    <>
      {/* Section 06: Community Pharmacy Project & Peer-Reviewed References */}
      <section
        id="archive"
        className="py-16 md:py-20 lg:py-24 border-t border-[#E6E4DE]"
        aria-labelledby="archive-heading"
      >
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end mb-12">
            <div className="lg:col-span-7">
              <p className="text-xs font-medium tracking-wider text-[#525C58] mb-3">
                06 · 作品集企劃與實證文獻 · Portfolio Archive
              </p>
              <h2
                id="archive-heading"
                className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#161B19] leading-[1.25]"
              >
                果貿社區模擬藥局企劃與實證文獻索引
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="text-[15px] leading-[1.8] text-[#525C58]">
                除了居家用藥與傷口衛教，這裡也完整收錄學生時期於暑期實習共同規劃的「果貿社區長照藥局」模擬提案，以及全站衛教內容依據的 13 篇實證文獻。
              </p>
            </div>
          </div>

          {/* Community Pharmacy Showcase */}
          <div className="bg-white border border-[#E6E4DE] rounded-xl overflow-hidden mb-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
              {/* Interactive Photo Viewer */}
              <div className="lg:col-span-7 flex flex-col bg-[#F3F2EE]">
                <div className="relative h-72 sm:h-96 lg:flex-1 overflow-hidden">
                  <SafeImage
                    src={currentSlide.src}
                    alt={currentSlide.alt}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/35 to-transparent p-5 text-white flex items-end justify-between gap-4">
                    <div>
                      <p className="text-xs text-white/80 mb-1">
                        {currentSlide.area} ·{' '}
                        <span className="font-mono tabular-nums">
                          {String(slideIndex + 1).padStart(2, '0')} /{' '}
                          {String(COMMUNITY_PHARMACY_GALLERY.length).padStart(
                            2,
                            '0'
                          )}
                        </span>
                      </p>
                      <p className="text-sm sm:text-base font-medium">
                        {currentSlide.caption}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={handlePrev}
                        aria-label="上一張實景照片"
                        className="w-11 h-11 flex items-center justify-center rounded-lg bg-white/15 hover:bg-white/25 text-white backdrop-blur-xs transition-colors cursor-pointer"
                      >
                        <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={handleNext}
                        aria-label="下一張實景照片"
                        className="w-11 h-11 flex items-center justify-center rounded-lg bg-white/15 hover:bg-white/25 text-white backdrop-blur-xs transition-colors cursor-pointer"
                      >
                        <ChevronRight className="w-5 h-5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Thumbnail Strip */}
                <div className="grid grid-cols-6 gap-1.5 p-2 bg-white border-t border-[#E6E4DE]">
                  {COMMUNITY_PHARMACY_GALLERY.map((slide, idx) => (
                    <button
                      key={slide.src}
                      type="button"
                      onClick={() => setSlideIndex(idx)}
                      aria-label={`檢視第 ${idx + 1} 張：${slide.area}`}
                      className={`h-14 rounded overflow-hidden border transition-opacity cursor-pointer ${
                        idx === slideIndex
                          ? 'border-[#14533C] opacity-100 ring-1 ring-[#14533C]'
                          : 'border-transparent opacity-60 hover:opacity-90'
                      }`}
                    >
                      <SafeImage
                        src={slide.src}
                        alt={slide.alt}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Project Monograph Details */}
              <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between">
                <div>
                  <p className="text-xs text-[#525C58] mb-2">
                    暑期線上實習專案 · 社區藥局服務設計提案
                  </p>
                  <h3 className="font-serif text-2xl font-semibold text-[#161B19] mb-4">
                    果貿社區模擬藥局與二樓茶室構想
                  </h3>
                  <p className="text-sm leading-[1.85] text-[#525C58] mb-5">
                    企劃設定於高雄市左營區果貿社區，希望把藥局從單純領藥櫃檯延伸為長輩安心互動的生活據點：一樓提供在地專業藥事照護，減輕居民奔波醫學中心的負擔；二樓則規劃具眷村特色的茶室與衛教教室，讓長輩在泡茶交流之餘定期追蹤血壓與用藥安全。
                  </p>

                  <dl className="divide-y divide-[#E6E4DE] border-y border-[#E6E4DE] text-sm">
                    <div className="py-3 flex justify-between gap-4">
                      <dt className="text-[#525C58]">空間構想</dt>
                      <dd className="font-medium text-[#161B19] text-right">
                        1F 調劑藥局 · 2F 眷村茶室與教室
                      </dd>
                    </div>
                    <div className="py-3 flex justify-between gap-4">
                      <dt className="text-[#525C58]">長照定位</dt>
                      <dd className="font-medium text-[#161B19] text-right">
                        C 級巷弄長照站合作模式
                      </dd>
                    </div>
                    <div className="py-3 flex justify-between gap-4">
                      <dt className="text-[#525C58]">作品性質</dt>
                      <dd className="font-medium text-[#525C58] text-right">
                        學生實習模擬企劃（非真實營業據點）
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="mt-6">
                  <button
                    type="button"
                    onClick={() => setShowMap((prev) => !prev)}
                    className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#14533C] border border-[#14533C]/30 rounded-lg hover:bg-[#14533C]/5 transition-colors cursor-pointer"
                  >
                    <MapPin className="w-4 h-4" aria-hidden="true" />
                    <span>
                      {showMap
                        ? '收合果貿社區位置地圖'
                        : '檢視果貿社區企劃區位地圖'}
                    </span>
                  </button>
                </div>
              </div>
            </div>

            {showMap && (
              <div className="border-t border-[#E6E4DE] bg-[#F8F7F4] p-4 sm:p-6">
                <p className="text-xs text-[#525C58] mb-3">
                  高雄市左營區果峰街周邊（模擬企劃參考區位）
                </p>
                <iframe
                  title="果貿社區企劃參考位置地圖"
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d280.7260759440648!2d120.28764210760426!3d22.67256183541795!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x346e05a5624f9811%3A0x3549d1c10ea47945!2zODEz6auY6ZuE5biC5bem54ef5Y2A57-g5bOw6Lev!5e1!3m2!1szh-TW!2stw!4v1629643596600!5m2!1szh-TW!2stw"
                  className="w-full h-72 sm:h-96 rounded-lg border border-[#E6E4DE]"
                  referrerPolicy="no-referrer-when-downgrade"
                  loading="lazy"
                />
              </div>
            )}
          </div>

          {/* Evidence-Based References */}
          <div className="bg-white border border-[#E6E4DE] rounded-xl p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E6E4DE]">
              <div className="flex items-center gap-2.5">
                <BookOpen
                  className="w-5 h-5 text-[#14533C] shrink-0"
                  aria-hidden="true"
                />
                <div>
                  <h3 className="font-serif text-xl font-semibold text-[#161B19]">
                    實證參考文獻（References）
                  </h3>
                  <p className="text-xs text-[#525C58] mt-0.5">
                    共收錄{' '}
                    <span className="font-mono tabular-nums">
                      {REFERENCES.length}
                    </span>{' '}
                    篇國際臨床研究與台灣藥事參考書目
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowAllRefs((prev) => !prev)}
                className="min-h-[44px] inline-flex items-center gap-1.5 text-sm font-medium text-[#14533C] hover:text-[#0F3F2D] transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-center"
              >
                <span>
                  {showAllRefs
                    ? '收合部分文獻'
                    : `展開全部 ${REFERENCES.length} 篇文獻`}
                </span>
                {showAllRefs ? (
                  <ChevronUp className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <ChevronDown className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
            </div>

            <ol className="divide-y divide-[#E6E4DE] pt-2">
              {visibleRefs.map((citation, idx) => (
                <li
                  key={citation}
                  className="py-3.5 flex items-baseline gap-4 text-sm leading-relaxed text-[#2D3532]"
                >
                  <span className="font-mono text-xs tabular-nums text-[#78827E] shrink-0 w-6">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <cite className="not-italic">{citation}</cite>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Section 07: About the Site (Anonymized Monograph Bio) */}
      <section
        id="about"
        className="py-20 lg:py-24 border-t border-[#E6E4DE] bg-[#F2F0EA]/60"
        aria-labelledby="about-heading"
      >
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-medium tracking-wider text-[#525C58] mb-3">
                07 · 關於本站與作品演進 · About
              </p>
              <h2
                id="about-heading"
                className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#161B19] leading-[1.25] mb-4"
              >
                藥學衛教手札
              </h2>
              <p className="text-sm font-medium text-[#14533C]">
                居家用藥知識整理 · 個人衛教與救護筆記歸檔
              </p>
            </div>

            <div className="lg:col-span-7 space-y-6">
              <p className="text-base leading-[1.9] text-[#2D3532]">
                這個網站串起了從 2020 年實習時期的靜態 HPV 共享決策與單張教材，一路演進到社區藥局模擬提案、傷口照護圖解、2025 年救護協勤臨床筆記，以及近期陸續完成的兩款互動衛教體驗：《到你手上之前》藥局遊戲與《119 派遣模擬器》。
              </p>
              <p className="text-base leading-[1.9] text-[#2D3532]">
                希望保留一開始寫給一般民眾看的初心——沒有艱澀難懂的藥理術語，讓家人朋友在「想確認某顆藥要早上還是晚上吃」、「剛擦傷不知道要不要買優碘」、「怕止痛藥吃過量」，或是在藥局等領藥的空檔，都能透過手機快速查到安心且有實證根據的答案。
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-6 border-t border-[#E6E4DE]">
                <div>
                  <span className="font-mono text-xs text-[#525C58] block mb-1">
                    2020 · 醫院實習
                  </span>
                  <p className="text-sm font-semibold text-[#161B19]">
                    HPV 疫苗醫病共享決策（SDM）
                  </p>
                </div>
                <div>
                  <span className="font-mono text-xs text-[#525C58] block mb-1">
                    2021 · 社區實習
                  </span>
                  <p className="text-sm font-semibold text-[#161B19]">
                    社區模擬藥局與時間用藥專題
                  </p>
                </div>
                <div>
                  <span className="font-mono text-xs text-[#525C58] block mb-1">
                    2022 · 臨床實習
                  </span>
                  <p className="text-sm font-semibold text-[#161B19]">
                    居家傷口照護與敷料包紮衛教
                  </p>
                </div>
                <div>
                  <span className="font-mono text-xs text-[#525C58] block mb-1">
                    2025 · 救護協勤
                  </span>
                  <p className="text-sm font-semibold text-[#161B19]">
                    到院前救護現場案例與期刊筆記
                  </p>
                </div>
                <div>
                  <span className="font-mono text-xs text-[#14533C] font-medium block mb-1">
                    今年新作 · 藥局衛教遊戲
                  </span>
                  <p className="text-sm font-semibold text-[#161B19]">
                    《到你手上之前》藥局候藥遊戲
                  </p>
                </div>
                <div>
                  <span className="font-mono text-xs text-[#14533C] font-medium block mb-1">
                    今年新作 · 急救衛教模擬
                  </span>
                  <p className="text-sm font-semibold text-[#161B19]">
                    《119 派遣模擬器》報案互動體驗
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
