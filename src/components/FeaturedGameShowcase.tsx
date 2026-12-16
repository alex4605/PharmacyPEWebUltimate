import { useMemo, useState } from 'react';
import { Play, ArrowRight, ShieldCheck } from 'lucide-react';
import menuShot from '../game/assets/screenshots/menu.webp';
import dispenseShot from '../game/assets/screenshots/dispense.webp';
import consultShot from '../game/assets/screenshots/consult.webp';
import { ENDING_ORDER } from '../game/data/storyScript';
import { loadAlmanac } from '../game/utils/pharmacy';
import { SafeImage } from './SafeImage';

interface FeaturedGameShowcaseProps {
  onLaunchGame: () => void;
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

export function FeaturedGameShowcase({
  onLaunchGame,
}: FeaturedGameShowcaseProps) {
  const [previewIdx, setPreviewIdx] = useState(0);

  const almanacSummary = useMemo(() => {
    const saved = loadAlmanac();
    const unlockedCount = ENDING_ORDER.filter((id) => saved.endings[id]).length;
    return {
      unlockedCount,
      total: ENDING_ORDER.length,
      hardUnlocked: saved.completedModes.normal,
    };
  }, []);

  const currentPreview = GAME_PREVIEWS[previewIdx];

  return (
    <section
      id="pharmacy-game"
      className="py-16 lg:py-24 border-t border-[#E6E4DE]"
      aria-labelledby="featured-game-heading"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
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
                className="flex items-center gap-1.5 mt-4 pt-4 border-t border-[#E6E4DE]"
                role="tablist"
                aria-label="切換遊戲畫面預覽"
              >
                {GAME_PREVIEWS.map((shot, idx) => (
                  <button
                    key={shot.id}
                    type="button"
                    role="tab"
                    aria-selected={previewIdx === idx}
                    onClick={() => setPreviewIdx(idx)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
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
                    主打互動衛教遊戲
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>約 3 分鐘</span>
                  <span aria-hidden="true">·</span>
                  <span>全程靜音，候藥隨時可暫停</span>
                </div>

                <h2
                  id="featured-game-heading"
                  className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#161B19] leading-[1.2] mb-4"
                >
                  到你手上之前｜社區藥局生存戰
                </h2>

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
                      領藥時與藥師<strong className="font-semibold text-[#161B19]">當面核對藥名、劑量與排數</strong>，減少給錯與少藥誤會。
                    </dd>
                  </div>
                  <div className="flex items-start gap-3">
                    <dt className="font-mono text-xs tabular-nums text-[#14533C] font-semibold mt-0.5 shrink-0">
                      02
                    </dt>
                    <dd className="text-[#2D3532] leading-relaxed">
                      主動告知平常吃的<strong className="font-semibold text-[#161B19]">保健食品、中藥與其他西藥</strong>（如鈣片與甲狀腺素須間隔 4 小時）。
                    </dd>
                  </div>
                  <div className="flex items-start gap-3">
                    <dt className="font-mono text-xs tabular-nums text-[#14533C] font-semibold mt-0.5 shrink-0">
                      03
                    </dt>
                    <dd className="text-[#2D3532] leading-relaxed">
                      回家發現藥品顏色或形狀與平常不同，<strong className="font-semibold text-[#161B19]">先別急著吃</strong>，致電藥局確認最安心。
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
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-sm font-semibold bg-[#14533C] text-white rounded-lg hover:bg-[#0F3F2D] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                  <span>直接進入遊戲體驗</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
