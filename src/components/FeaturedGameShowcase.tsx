import { useMemo, useState } from 'react';
import {
  Play,
  ArrowRight,
  ShieldCheck,
  PhoneCall,
  Radio,
  HeartPulse,
} from 'lucide-react';
import menuShot from '../games/pharmacy/assets/screenshots/menu.webp';
import dispenseShot from '../games/pharmacy/assets/screenshots/dispense.webp';
import consultShot from '../games/pharmacy/assets/screenshots/consult.webp';
import { loadAlmanac } from '../games/pharmacy/utils/pharmacy';
import { SafeImage } from './SafeImage';

interface FeaturedGameShowcaseProps {
  onLaunchGame: () => void;
  onLaunchDispatch: () => void;
}

const GAME_PREVIEWS = [
  {
    id: 'menu',
    label: '櫃檯視角',
    src: menuShot,
    alt: '《到你手上之前》遊戲標題畫面預覽',
    caption: '站進台灣社區藥局調劑台後方，體驗普通模式與藥局幕後困難篇。',
  },
  {
    id: 'dispense',
    label: '數藥與剪藥排',
    src: dispenseShot,
    alt: '在藥排抽屜中數藥並裁剪零散顆數的遊戲畫面',
    caption: '在倒數計時內分辨相似藥盒，並從每排 10、14、15 顆中一顆不差配齊。',
  },
  {
    id: 'consult',
    label: '交互作用把關',
    src: consultShot,
    alt: '藥師提醒鈣片會影響甲狀腺藥吸收的衛教對話畫面',
    caption: '多問一句日常保健食品與中藥習慣，及時替鄰居攔下交互作用風險。',
  },
] as const;

const DISPATCH_SCENARIOS = [
  {
    id: 'c1',
    label: '01 電梯受困',
    caseNo: '第 1 通｜救助・急病複合案',
    callerText: '「我們卡在電梯三、四樓中間了，裡面有一位阿姨氣喘發作很喘…」',
    dispatcherText: '「先不要自己扳門！請按緊急求救鈴通知管理員，大門從 86 巷進對嗎？」',
    units: '派遣單：救助－受困 · 安和71 + 安和91',
    caption: '受困案件常藏著真正急需送醫的傷病患；多問一句出入口與管理員，能省下繞路時間。',
  },
  {
    id: 'c2',
    label: '02 路口車禍',
    caseNo: '第 2 通｜創傷定位案',
    callerText: '「我外地來的不知道路名…旁邊路燈牌子寫三民 28417，機車壓到女生腳了！」',
    dispatcherText: '「安全帽不要急著脫，請先讓沒受傷的人退到路邊，系統已同步通報 110。」',
    units: '派遣單：救護－車禍／創傷 · 安和91 + 安和16',
    caption: '報案人緊張記不得地址時，引導看路牌、路燈編號或變電箱座標，比乾等定位更快。',
  },
  {
    id: 'c3',
    label: '03 內科 OHCA',
    caseNo: '第 3 通｜線上指導 CPR',
    callerText: '「我爸叫不醒、像打呼那樣很久才吸一口氣！剛壓胸聽到喀一聲我要停嗎？」',
    dispatcherText: '「那是瀕死呼吸！請開擴音跟著 110 BPM 節拍繼續壓胸不要停，已派志願者與 ALS！」',
    units: '派遣單：救護－急病 (ALS) · 安和91 + 急救先鋒',
    caption: '別自己掛斷 119：在救護車到達前的線上壓胸指導與先下去開門，往往決定存活率。',
  },
] as const;

export function FeaturedGameShowcase({
  onLaunchGame,
  onLaunchDispatch,
}: FeaturedGameShowcaseProps) {
  const [activeShowcase, setActiveShowcase] = useState<'pharmacy' | 'dispatch'>(
    'pharmacy'
  );
  const [previewIdx, setPreviewIdx] = useState(0);
  const [dispatchIdx, setDispatchIdx] = useState(0);

  const almanacSummary = useMemo(() => {
    const saved = loadAlmanac();
    const endingValues = Object.values(saved.endings);
    const unlockedCount = endingValues.filter(Boolean).length;
    return {
      unlockedCount,
      total: endingValues.length,
      hardUnlocked: saved.completedModes.normal,
    };
  }, []);

  const currentPreview = GAME_PREVIEWS[previewIdx];
  const currentScenario = DISPATCH_SCENARIOS[dispatchIdx];

  return (
    <section
      id="pharmacy-game"
      className="py-16 lg:py-24 border-t border-[#E6E4DE]"
      aria-labelledby="featured-game-heading"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        {/* Dual Game Module Switcher Bar */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-medium tracking-wider text-[#525C58] mb-1.5">
              互動衛教體驗 · Interactive Simulations
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold tracking-tight text-[#161B19]">
              兩款衛教互動模擬，用角色體驗代替背誦
            </h2>
          </div>

          <div
            className="inline-flex items-center gap-1 p-1 bg-[#ECEAE4] rounded-lg self-start lg:self-auto max-w-full overflow-x-auto"
            role="tablist"
            aria-label="選擇互動衛教遊戲"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeShowcase === 'pharmacy'}
              onClick={() => setActiveShowcase('pharmacy')}
              className={`min-h-[44px] px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeShowcase === 'pharmacy'
                  ? 'bg-white text-[#161B19] shadow-xs'
                  : 'text-[#525C58] hover:text-[#161B19]'
              }`}
            >
              到你手上之前｜藥局遊戲
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeShowcase === 'dispatch'}
              onClick={() => setActiveShowcase('dispatch')}
              className={`min-h-[44px] px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeShowcase === 'dispatch'
                  ? 'bg-white text-[#161B19] shadow-xs'
                  : 'text-[#525C58] hover:text-[#161B19]'
              }`}
            >
              119 派遣模擬器｜報案體驗
            </button>
          </div>
        </div>

        {activeShowcase === 'pharmacy' ? (
          <div className="bg-white border border-[#E6E4DE] rounded-xl overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
              {/* Left: Interactive Screenshot Showcase */}
              <div className="lg:col-span-6 bg-[#F3F2EE] flex flex-col justify-between p-5 sm:p-7 border-b lg:border-b-0 lg:border-r border-[#E6E4DE]">
                <div className="flex items-center justify-between gap-2 text-xs text-[#525C58] mb-4">
                  <span>實機畫面預覽</span>
                  <span className="font-mono tabular-nums">
                    {String(previewIdx + 1).padStart(2, '0')} /{' '}
                    {String(GAME_PREVIEWS.length).padStart(2, '0')}
                  </span>
                </div>

                <div className="relative rounded-lg overflow-hidden border border-[#E6E4DE] bg-[#F9F6F0] aspect-[16/10] flex items-center justify-center">
                  <SafeImage
                    src={currentPreview.src}
                    alt={currentPreview.alt}
                    className="w-full h-full object-contain"
                  />
                </div>

                <p className="text-xs text-[#525C58] mt-3 leading-relaxed">
                  {currentPreview.caption}
                </p>

                <div
                  className="flex items-center gap-1.5 mt-4 pt-4 border-t border-[#E6E4DE] overflow-x-auto"
                  role="tablist"
                  aria-label="切換藥局遊戲畫面預覽"
                >
                  {GAME_PREVIEWS.map((shot, idx) => (
                    <button
                      key={shot.id}
                      type="button"
                      role="tab"
                      aria-selected={previewIdx === idx}
                      onClick={() => setPreviewIdx(idx)}
                      className={`min-h-[40px] px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        previewIdx === idx
                          ? 'bg-[#161B19] text-white'
                          : 'bg-white text-[#525C58] border border-[#E6E4DE] hover:text-[#161B19]'
                      }`}
                    >
                      {shot.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Right: Game Editorial Pitch & Direct Launch */}
              <div className="lg:col-span-6 p-6 sm:p-9 flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#525C58] mb-3">
                    <span className="font-semibold text-[#14533C]">
                      社區藥局衛教遊戲
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>約 3 分鐘</span>
                    <span aria-hidden="true">·</span>
                    <span>全程靜音，候藥隨時可暫停</span>
                  </div>

                  <h3
                    id="featured-game-heading"
                    className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#161B19] leading-[1.2] mb-4"
                  >
                    到你手上之前｜社區藥局生存戰
                  </h3>

                  <p className="text-[15px] leading-[1.85] text-[#525C58] mb-6">
                    站在社區藥局櫃檯後面，親手體驗一袋藥交到你手上前，藥師都在忙什麼。在倒數計時中叫貨、剪藥排、決定要不要當面核對，並從 6 種結局中學會領藥時怎麼保護自己。
                  </p>

                  {/* 3 Core Takeaways */}
                  <dl className="space-y-3 py-5 border-y border-[#E6E4DE] text-sm">
                    <div className="flex items-start gap-3">
                      <dt className="font-mono text-xs tabular-nums text-[#14533C] font-semibold mt-0.5 shrink-0">
                        01
                      </dt>
                      <dd className="text-[#2D3532] leading-relaxed">
                        領藥時與藥師
                        <strong className="font-semibold text-[#161B19]">
                          當面核對藥名、劑量與排數
                        </strong>
                        ，減少給錯與少藥誤會。
                      </dd>
                    </div>
                    <div className="flex items-start gap-3">
                      <dt className="font-mono text-xs tabular-nums text-[#14533C] font-semibold mt-0.5 shrink-0">
                        02
                      </dt>
                      <dd className="text-[#2D3532] leading-relaxed">
                        主動告知平常吃的
                        <strong className="font-semibold text-[#161B19]">
                          保健食品、中藥與其他西藥
                        </strong>
                        （如鈣片與甲狀腺素須間隔 4 小時）。
                      </dd>
                    </div>
                    <div className="flex items-start gap-3">
                      <dt className="font-mono text-xs tabular-nums text-[#14533C] font-semibold mt-0.5 shrink-0">
                        03
                      </dt>
                      <dd className="text-[#2D3532] leading-relaxed">
                        回家發現藥品顏色或形狀與平常不同，
                        <strong className="font-semibold text-[#161B19]">
                          先別急著吃
                        </strong>
                        ，致電藥局確認最安心。
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="pt-6 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#525C58]">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#161B19]">
                      <ShieldCheck
                        className="w-4 h-4 text-[#14533C]"
                        aria-hidden="true"
                      />
                      <span>
                        本機結局圖鑑進度：
                        <span className="font-mono tabular-nums">
                          {almanacSummary.unlockedCount} / {almanacSummary.total}
                        </span>
                      </span>
                    </span>
                    <span>
                      {almanacSummary.hardUnlocked
                        ? '已解鎖藥局幕後篇（困難版）'
                        : '普通模式過關即解鎖困難版'}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={onLaunchGame}
                    className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-sm font-semibold bg-[#14533C] text-white rounded-lg hover:bg-[#0F3F2D] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                    <span>直接進入藥局遊戲</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-white border border-[#E6E4DE] rounded-xl overflow-hidden">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
              {/* Left: Interactive Dispatch Console Scenario Preview */}
              <div className="lg:col-span-6 bg-[#F3F2EE] flex flex-col justify-between p-5 sm:p-7 border-b lg:border-b-0 lg:border-r border-[#E6E4DE]">
                <div className="flex items-center justify-between gap-2 text-xs text-[#525C58] mb-4">
                  <span>派遣台實機對話預覽</span>
                  <span className="font-mono tabular-nums">
                    {String(dispatchIdx + 1).padStart(2, '0')} /{' '}
                    {String(DISPATCH_SCENARIOS.length).padStart(2, '0')}
                  </span>
                </div>

                {/* Crisp Terminal Frame mirroring the Dispatch Console UI */}
                <div className="rounded-lg overflow-hidden border border-[#2a3854] bg-[#0c1320] text-[#e8eef9] min-h-[260px] flex flex-col justify-between">
                  <div className="px-4 py-2.5 bg-[#0a101b] border-b border-[#2a3854] flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="px-1.5 py-0.5 rounded bg-[#ff4d4f] text-white font-mono font-bold tracking-wider">
                        119
                      </span>
                      <span className="font-semibold text-[#e8eef9] truncate">
                        安和分隊 派遣台 · {currentScenario.caseNo}
                      </span>
                    </div>
                    <span className="font-mono text-[#ffb020] tabular-nums shrink-0">
                      00:42
                    </span>
                  </div>

                  <div className="p-4 space-y-2.5 text-xs sm:text-[13px] leading-relaxed flex-1 flex flex-col justify-center">
                    <div className="max-w-[90%] rounded-xl rounded-bl-xs bg-[#243149] px-3.5 py-2.5 text-[#e8eef9]">
                      <span className="block text-[11px] text-[#8fa0bd] mb-0.5">
                        報案人進線
                      </span>
                      {currentScenario.callerText}
                    </div>
                    <div className="self-end max-w-[90%] rounded-xl rounded-br-xs bg-[#1f4f8f] px-3.5 py-2.5 text-[#e8eef9]">
                      <span className="block text-[11px] text-[#cfe2ff] mb-0.5">
                        派遣員（你）
                      </span>
                      {currentScenario.dispatcherText}
                    </div>
                  </div>

                  <div className="px-4 py-2 bg-[#141d2e] border-t border-[#2a3854] flex items-center justify-between gap-2 text-[11px] text-[#8fa0bd]">
                    <span className="inline-flex items-center gap-1.5 text-[#35c98a] font-mono truncate">
                      <Radio className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span className="truncate">{currentScenario.units}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#ffb020] shrink-0">
                      <HeartPulse className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>110 BPM 工具組</span>
                    </span>
                  </div>
                </div>

                <p className="text-xs text-[#525C58] mt-3 leading-relaxed">
                  {currentScenario.caption}
                </p>

                <div
                  className="flex items-center gap-1.5 mt-4 pt-4 border-t border-[#E6E4DE] overflow-x-auto"
                  role="tablist"
                  aria-label="切換 119 派遣模擬器案例預覽"
                >
                  {DISPATCH_SCENARIOS.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={dispatchIdx === idx}
                      onClick={() => setDispatchIdx(idx)}
                      className={`min-h-[40px] px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        dispatchIdx === idx
                          ? 'bg-[#161B19] text-white'
                          : 'bg-white text-[#525C58] border border-[#E6E4DE] hover:text-[#161B19]'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Right: Dispatch Simulator Pitch & Direct Launch */}
              <div className="lg:col-span-6 p-6 sm:p-9 flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#525C58] mb-3">
                    <span className="font-semibold text-[#14533C]">
                      緊急報案互動模擬
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>3 關情境約 6 分鐘</span>
                    <span aria-hidden="true">·</span>
                    <span>自由打字對話，內建靜音開關</span>
                  </div>

                  <h3
                    id="featured-game-heading"
                    className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#161B19] leading-[1.2] mb-4"
                  >
                    119 派遣模擬器｜站在電話另一端
                  </h3>

                  <p className="text-[15px] leading-[1.85] text-[#525C58] mb-6">
                    這不是派遣員考試，而是讓你體會接電話的人需要什麼、為什麼一直追問地址。下次真的在現場撥出 119 時，就知道怎麼第一時間幫上忙。
                  </p>

                  {/* 3 Core Takeaways */}
                  <dl className="space-y-3 py-5 border-y border-[#E6E4DE] text-sm">
                    <div className="flex items-start gap-3">
                      <dt className="font-mono text-xs tabular-nums text-[#14533C] font-semibold mt-0.5 shrink-0">
                        01
                      </dt>
                      <dd className="text-[#2D3532] leading-relaxed">
                        打 119 最先給
                        <strong className="font-semibold text-[#161B19]">
                          確切地點（門牌、路牌、路燈編號或變電箱座標）
                        </strong>
                        ，有地址車隊就能立刻出門。
                      </dd>
                    </div>
                    <div className="flex items-start gap-3">
                      <dt className="font-mono text-xs tabular-nums text-[#14533C] font-semibold mt-0.5 shrink-0">
                        02
                      </dt>
                      <dd className="text-[#2D3532] leading-relaxed">
                        接電話的人繼續提問時車子多半已在路上，
                        <strong className="font-semibold text-[#161B19]">
                          千萬不要自己先掛電話
                        </strong>
                        ，尤其疑似 OHCA 須開擴音配合壓胸。
                      </dd>
                    </div>
                    <div className="flex items-start gap-3">
                      <dt className="font-mono text-xs tabular-nums text-[#14533C] font-semibold mt-0.5 shrink-0">
                        03
                      </dt>
                      <dd className="text-[#2D3532] leading-relaxed">
                        現場開門、派員接應或啟動
                        <strong className="font-semibold text-[#161B19]">
                          CPR 志願者與 AED
                        </strong>
                        ，都能搶回最關鍵的黃金幾分鐘。
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="pt-6 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#525C58]">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#161B19]">
                      <PhoneCall
                        className="w-4 h-4 text-[#14533C]"
                        aria-hidden="true"
                      />
                      <span>含手機定位、110 節拍器與隱藏彩蛋結算卡</span>
                    </span>
                    <span>可隨時點擊上方按鈕返回手札</span>
                  </div>

                  <button
                    type="button"
                    onClick={onLaunchDispatch}
                    className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-sm font-semibold bg-[#14533C] text-white rounded-lg hover:bg-[#0F3F2D] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                    <span>進入 119 派遣台值班</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
