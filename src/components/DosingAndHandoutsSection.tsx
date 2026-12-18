import { useState } from 'react';
import {
  Baby,
  Ban,
  Clock,
  Minus,
  Pill,
  Plus,
  FileText,
  ArrowUpRight,
  AlertOctagon,
  ShieldAlert,
  CheckCircle2,
} from 'lucide-react';
import { HANDOUT_ARCHIVE, WARFARIN_GUIDE } from '../data/pharmacyContent';
import { SafeImage } from './SafeImage';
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
  const [warfarinTab, setWarfarinTab] = useState<'diet' | 'missed'>('diet');
  const visibleHandouts = hideAnticoagulant
    ? HANDOUT_ARCHIVE.filter((doc) => doc.id !== 'anticoag')
    : HANDOUT_ARCHIVE;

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

        {/* Part B: Warfarin (COFARIN) Mobile-Friendly Guide */}
        {!hideAnticoagulant && (
        <div className="bg-white border border-[#E6E4DE] rounded-xl p-6 sm:p-8 mb-14">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[#E6E4DE]">
            <div>
              <p className="text-xs text-[#525C58] mb-1.5">
                高警訊藥品衛教精選 · 整理自〈抗凝血藥注意事項〉
              </p>
              <h3 className="font-serif text-2xl font-semibold text-[#161B19]">
                {WARFARIN_GUIDE.brandName} 用藥重點速查
              </h3>
              <p className="text-sm text-[#525C58] mt-1">
                {WARFARIN_GUIDE.appearance} · {WARFARIN_GUIDE.indication}
              </p>
            </div>

            <div
              className="flex items-center gap-1 p-1 bg-[#F3F2EE] rounded-lg self-start lg:self-center shrink-0"
              role="tablist"
              aria-label="抗凝血劑衛教分頁"
            >
              <button
                type="button"
                role="tab"
                aria-selected={warfarinTab === 'diet'}
                onClick={() => setWarfarinTab('diet')}
                className={`min-h-[44px] px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  warfarinTab === 'diet'
                    ? 'bg-white text-[#161B19] shadow-xs'
                    : 'text-[#525C58] hover:text-[#161B19]'
                }`}
              >
                飲食交互作用
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={warfarinTab === 'missed'}
                onClick={() => setWarfarinTab('missed')}
                className={`min-h-[44px] px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  warfarinTab === 'missed'
                    ? 'bg-white text-[#161B19] shadow-xs'
                    : 'text-[#525C58] hover:text-[#161B19]'
                }`}
              >
                漏服規則與警訊
              </button>
            </div>
          </div>

          {warfarinTab === 'diet' ? (
            <div className="pt-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-5 bg-[#FAF9F6] border border-[#E6E4DE] rounded-lg">
                  <p className="text-xs font-semibold text-[#92400E] mb-2">
                    可能抵銷藥效（降低抗凝血效果）
                  </p>
                  <ul className="space-y-2 text-sm text-[#2D3532] leading-relaxed">
                    {WARFARIN_GUIDE.reduceEffectFoods.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span className="text-[#92400E] mt-0.5" aria-hidden="true">
                          •
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-5 bg-[#FEF2F2]/60 border border-[#991B1B]/20 rounded-lg">
                  <p className="text-xs font-semibold text-[#991B1B] mb-2">
                    可能加重藥效（增加出血風險）
                  </p>
                  <ul className="space-y-2 text-sm text-[#2D3532] leading-relaxed">
                    {WARFARIN_GUIDE.increaseEffectFoods.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span className="text-[#991B1B] mt-0.5" aria-hidden="true">
                          •
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-[#E6E4DE] text-xs text-[#525C58]">
                <p>
                  <strong className="font-semibold text-[#161B19]">
                    核心原則：不要突然大幅改變飲食組成。
                  </strong>{' '}
                  {WARFARIN_GUIDE.dosingNote}　{WARFARIN_GUIDE.pregnancyNote}
                </p>
              </div>
            </div>
          ) : (
            <div className="pt-6 grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-6">
                <h4 className="font-serif text-lg font-semibold text-[#161B19] mb-4">
                  忘記服藥（12 小時原則）
                </h4>
                <dl className="divide-y divide-[#E6E4DE] border-y border-[#E6E4DE]">
                  {WARFARIN_GUIDE.missedDoseRules.map((rule) => (
                    <div
                      key={rule.window}
                      className="py-3.5 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 text-sm"
                    >
                      <dt className="sm:col-span-5 font-semibold text-[#14533C]">
                        {rule.window}
                      </dt>
                      <dd className="sm:col-span-7 text-[#2D3532] leading-relaxed">
                        {rule.action}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="lg:col-span-6 space-y-5">
                <div className="p-5 bg-[#FEF2F2]/70 border border-[#991B1B]/25 rounded-lg">
                  <h4 className="text-xs font-semibold text-[#991B1B] mb-2">
                    緊急警訊 · 出現以下症狀請儘速就醫
                  </h4>
                  <ul className="space-y-1.5 text-sm text-[#2D3532] leading-relaxed">
                    {WARFARIN_GUIDE.emergencyRedFlags.map((flag) => (
                      <li key={flag} className="flex items-start gap-2">
                        <span className="text-[#991B1B]" aria-hidden="true">
                          •
                        </span>
                        <span>{flag}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h4 className="text-xs font-semibold text-[#525C58] mb-2">
                    一般副作用 · 請於回診時告知醫師
                  </h4>
                  <p className="text-sm text-[#525C58] leading-relaxed">
                    {WARFARIN_GUIDE.routineReportSymptoms.join('、')}。
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
        )}

        {/* Part C: Printable PDF Handout Library */}
        <div>
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-6">
            <h3 className="font-serif text-2xl font-semibold text-[#161B19]">
              原始衛教單張檔案（PDF）
            </h3>
            <span className="text-xs text-[#525C58]">
              適合印出給長輩貼在藥盒旁，或點擊直接開啟閱覽
            </span>
          </div>

          <div className="divide-y divide-[#E6E4DE] border-y border-[#E6E4DE] bg-white rounded-xl overflow-hidden border-x">
            {visibleHandouts.map((doc) => (
              <div
                key={doc.id}
                className="p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-[#FAF9F6] transition-colors"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#525C58] mb-1.5">
                    <span>{doc.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{doc.author}</span>
                  </div>
                  <h4 className="font-serif text-lg font-semibold text-[#161B19]">
                    {doc.title}
                  </h4>
                  <p className="text-sm text-[#525C58] mt-1">{doc.subtitle}</p>
                </div>

                <a
                  href={doc.pdfPath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#14533C] border border-[#14533C]/30 rounded-lg hover:bg-[#14533C] hover:text-white transition-colors whitespace-nowrap shrink-0 self-start md:self-center"
                >
                  <FileText className="w-4 h-4" aria-hidden="true" />
                  <span>開啟 PDF</span>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
