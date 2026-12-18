import { useState } from 'react';
import {
  Baby,
  Ban,
  Clock,
  Minus,
  Pill,
  Plus,
  ArrowUpRight,
  AlertOctagon,
  ShieldAlert,
  CheckCircle2,
} from 'lucide-react';
import { SafeImage } from './SafeImage';
import { WarfarinAndHandoutsPanel } from './WarfarinAndHandoutsPanel';
import safetyStillLifeImg from '../assets/images/clinical-safety.webp';

interface DosingAndHandoutsSectionProps {
  onOpenEmsCase?: () => void;
  hideAnticoagulant?: boolean;
}

export function DosingAndHandoutsSection({
  onOpenEmsCase,
  hideAnticoagulant = false,
}: DosingAndHandoutsSectionProps) {
  const [tabletCount, setTabletCount] = useState(4);

  const totalMg = tabletCount * 500;
  const maxAdultMg = 4000;
  const percentage = Math.min((totalMg / maxAdultMg) * 100, 100);

  const getDoseStatus = () => {
    if (totalMg === 0) {
      return {
        level: 'neutral',
        label: '尚未計入劑量',
        description: '請以「＋／－」輸入成人 24 小時內預計或已服用的 500 mg 乙醯胺酚（普拿疼）錠數。',
      };
    }
    if (totalMg <= 3000) {
      return {
        level: 'safe',
        label: '一般健康成人安全範圍內',
        description:
          '單次建議 500–1,000 mg（1–2 錠）、每次間隔 4–6 小時，並確認未重複吃到含乙醯胺酚的複方感冒藥；若有肝病、規律飲酒或體重低於 50 公斤，上限須更低並請醫師評估。',
      };
    }
    if (totalMg <= 4000) {
      return {
        level: 'caution',
        label: '偏高劑量，已接近單日上限',
        description:
          '雖未超過健康成人 4,000 mg（8 錠）紅線，但日常自我照護多建議保守控制在 3,000 mg（6 錠）以內。若有飲酒習慣、肝臟疾病、體重低於 50 公斤或併用綜合感冒藥，請勿再補服並諮詢醫師或藥師。',
      };
    }
    return {
      level: 'danger',
      label: '超出每日安全上限，有急性肝損傷風險',
      description:
        '已超過成人單日 4,000 mg（8 錠）上限！切勿再服藥；乙醯胺酚過量前 24 小時可能毫無症狀，即使目前感覺正常，也請立即攜帶藥品包裝並記錄服藥時間與總量，儘速前往急診評估。',
    };
  };

  const doseStatus = getDoseStatus();

  return (
    <section
      id="safety"
      className="py-16 md:py-20 lg:py-24 border-t border-[#E6E4DE]"
      aria-labelledby="safety-heading"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        {/* Section Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end mb-12">
          <div className="lg:col-span-7">
            <p className="text-xs font-medium tracking-wider text-[#525C58] mb-3">
              {hideAnticoagulant
                ? '止痛藥安全劑量與衛教單張 · Dosing & Handouts'
                : '03 · 安全劑量與高警訊藥品單張 · Dosing & Handouts'}
            </p>
            <h2
              id="safety-heading"
              className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#161B19] leading-[1.25]"
            >
              {hideAnticoagulant
                ? '止痛藥安全劑量速查'
                : '止痛藥上限與抗凝血劑'}
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-sm sm:text-base leading-[1.8] text-[#525C58]">
              藥品上市前都經過嚴謹臨床試驗找出安全且有效的治療窗。若症狀壓不下來，自行加倍吞藥往往換不到更好療效，反而可能造成器官毒性。
            </p>
          </div>
        </div>

        {/* Part A: Acetaminophen Safety + Interactive Calculator */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch mb-16">
          <div className="lg:col-span-7 bg-white border border-[#E6E4DE] rounded-xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium text-[#525C58] mb-2">
                Acetaminophen（乙醯胺酚／市售普拿疼常見 500 mg／錠）
              </p>
              <h3 className="font-serif text-2xl font-semibold text-[#161B19] mb-4">
                成人單日安全上限速算器
              </h3>

              {/* 3 Visual Micro-Rules Replacing Long Paragraph */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-5 text-xs sm:text-sm">
                <div className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-[#FAF9F6] border border-[#E6E4DE] text-[#161B19] font-medium">
                  <Pill className="w-4 h-4 text-[#14533C] shrink-0" aria-hidden="true" />
                  <span>單次 1–2 錠 · 隔 4–6h</span>
                </div>
                <div className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-[#FAF9F6] border border-[#E6E4DE] text-[#161B19] font-medium">
                  <Clock className="w-4 h-4 text-[#14533C] shrink-0" aria-hidden="true" />
                  <span>24h 上限 4,000 mg（8 錠）</span>
                </div>
                <div className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-[#FEF2F2] border border-[#991B1B]/20 text-[#991B1B] font-medium">
                  <Ban className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>勿飲酒 · 留意複方感冒藥</span>
                </div>
              </div>

              {/* Interactive Tablet Stepper */}
              <div className="p-5 bg-[#F8F7F4] border border-[#E6E4DE] rounded-lg">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                  <div>
                    <span className="text-xs text-[#525C58] block mb-1">
                      24 小時累計錠數（500 mg／錠）
                    </span>
                    <div className="flex items-baseline gap-2.5">
                      <span className="font-mono text-3xl font-medium tabular-nums text-[#161B19]">
                        {tabletCount} 錠
                      </span>
                      <span className="font-mono text-sm tabular-nums text-[#525C58]">
                        = {totalMg.toLocaleString()} mg / 4,000 mg
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setTabletCount((prev) => Math.max(0, prev - 1))
                      }
                      disabled={tabletCount === 0}
                      aria-label="減少一錠"
                      className="w-11 h-11 flex items-center justify-center bg-white border border-[#E6E4DE] rounded-lg text-[#161B19] hover:border-[#14533C] disabled:opacity-40 transition-colors cursor-pointer"
                    >
                      <Minus className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setTabletCount((prev) => Math.min(12, prev + 1))
                      }
                      disabled={tabletCount === 12}
                      aria-label="增加一錠"
                      className="w-11 h-11 flex items-center justify-center bg-white border border-[#E6E4DE] rounded-lg text-[#161B19] hover:border-[#14533C] disabled:opacity-40 transition-colors cursor-pointer"
                    >
                      <Plus className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* Progress Gauge */}
                <div className="w-full h-2 bg-[#E6E4DE] rounded-full overflow-hidden mb-4">
                  <div
                    className={`h-full transition-all duration-200 ${
                      doseStatus.level === 'danger'
                        ? 'bg-[#991B1B]'
                        : doseStatus.level === 'caution'
                          ? 'bg-[#B45309]'
                          : 'bg-[#14533C]'
                    }`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>

                {/* Explicit Text + Icon State Feedback */}
                <div
                  className={`flex items-start gap-2.5 text-sm leading-relaxed ${
                    doseStatus.level === 'danger'
                      ? 'text-[#991B1B]'
                      : doseStatus.level === 'caution'
                        ? 'text-[#92400E]'
                        : 'text-[#14533C]'
                  }`}
                >
                  {doseStatus.level === 'danger' ? (
                    <AlertOctagon
                      className="w-4 h-4 shrink-0 mt-1"
                      aria-hidden="true"
                    />
                  ) : doseStatus.level === 'caution' ? (
                    <ShieldAlert
                      className="w-4 h-4 shrink-0 mt-1"
                      aria-hidden="true"
                    />
                  ) : (
                    <CheckCircle2
                      className="w-4 h-4 shrink-0 mt-1"
                      aria-hidden="true"
                    />
                  )}
                  <div>
                    <strong className="font-semibold block">
                      {doseStatus.label}
                    </strong>
                    <p className="text-xs text-[#2D3532] mt-1 leading-relaxed">
                      {doseStatus.description}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Emergency & Pediatric Footnote with Icons */}
            <div className="mt-6 pt-5 border-t border-[#E6E4DE] grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm leading-relaxed text-[#525C58]">
              <div className="p-3.5 rounded-lg bg-[#FAF9F6] border border-[#E6E4DE] space-y-1">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#161B19]">
                  <Baby className="w-4 h-4 text-[#14533C] shrink-0" aria-hidden="true" />
                  <span>孩童依體重計量</span>
                </span>
                <p>
                  單次 10–15 mg/kg、隔 4–6h（單日 ≤ 5 次且 ≤ 75 mg/kg），勿自行分切成人錠。
                </p>
              </div>
              <div className="p-3.5 rounded-lg bg-[#FEF2F2] border border-[#991B1B]/20 space-y-1">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#991B1B]">
                  <AlertOctagon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>過量立刻做 3 件事</span>
                </span>
                <p className="text-[#2D3532]">
                  1. 帶原包裝　2. 記時間與總量　3. 立刻赴急診（初期常無症狀）。
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col justify-between gap-6">
            <div className="overflow-hidden rounded-xl border border-[#E6E4DE] bg-[#EBE9E3] h-56 lg:h-64">
              <SafeImage
                src={safetyStillLifeImg}
                alt="臨床藥學參考書籍與衛教資料夾靜物攝影"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="bg-white border border-[#E6E4DE] rounded-xl p-6 flex-1 flex flex-col justify-between">
              <div>
                <p className="text-xs font-medium text-[#525C58] mb-2">
                  臨床問答摘錄
                </p>
                <blockquote className="font-serif text-lg leading-[1.6] text-[#161B19] mb-4">
                  「藥師，我吃了一顆止痛藥還是不舒服，可以再多吞三顆嗎？」
                </blockquote>
                <p className="text-sm leading-[1.8] text-[#525C58]">
                  千萬不要。如果照建議劑量服用仍然無效，代表症狀可能已超出非處方指示藥能控制的範圍，或是個人對該成分反應不佳，這時需要的是醫師或藥師評估換藥，而不是加倍劑量。
                </p>
              </div>
              <div className="mt-5 pt-5 border-t border-[#E6E4DE]">
                <p className="text-xs font-semibold text-[#92400E] mb-1.5">
                  救護現場常見風險 · 消炎止痛藥（NSAIDs）
                </p>
                <p className="text-xs leading-[1.8] text-[#525C58] mb-3">
                  切勿隨意服用他人給予、成分不明的感冒或消炎止痛藥。NSAIDs 除了傷胃與影響血小板凝集、增加腸胃道出血風險，也會影響腎臟血流（糖尿病、腎病或併用降血壓／利尿劑者須特別小心）；若出現黑便或咖啡色嘔吐物應立即就醫。此外，平時服用乙型阻斷劑（減慢心跳藥）者，休克或低血糖早期未必會心跳加速，更須提高警覺。
                </p>
                {onOpenEmsCase && (
                  <button
                    type="button"
                    onClick={onOpenEmsCase}
                    className="min-h-[44px] inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-[#14533C] hover:underline underline-offset-4 cursor-pointer"
                  >
                    <span>閱讀去識別化救護現場案例解析</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        <WarfarinAndHandoutsPanel hideAnticoagulant={hideAnticoagulant} />
      </div>
    </section>
  );
}
