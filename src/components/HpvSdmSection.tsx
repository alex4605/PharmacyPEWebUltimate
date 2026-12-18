import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Play,
  RotateCcw,
  Shield,
  ClipboardList,
} from 'lucide-react';

type AgeGroupId = 'youth' | 'young_adult' | 'adult_27_45' | 'family';

interface ConcernOption {
  id: string;
  label: string;
  question: string;
  note: string;
}

const AGE_GROUPS: {
  id: AgeGroupId;
  label: string;
  scheduleHint: string;
  summary: string;
}[] = [
  {
    id: 'youth',
    label: '9–14 歲青少年',
    scheduleHint: '多數評估 2 劑時程（間隔 6–12 個月，實際依疫苗仿單與醫囑）',
    summary: '未曾暴露病毒前接種可產生較高抗體反應，建議同步確認是否符合公費補助資格。',
  },
  {
    id: 'young_adult',
    label: '15–26 歲青年男女',
    scheduleHint: '一般為 3 劑時程（0、2、6 個月，視劑型與年齡規定調整）',
    summary: '無論性別皆可與醫師討論施打九價疫苗，提早涵蓋常見高風險致癌與菜花型別。',
  },
  {
    id: 'adult_27_45',
    label: '27–45 歲成人',
    scheduleHint: '採「醫病共享決策（SDM）」個別評估，多為 3 劑自費時程',
    summary: '雖可能曾接觸過部分型別，但對尚未感染的其他高風險型別仍具保護效益，適合看診時討論風險與預算。',
  },
  {
    id: 'family',
    label: '幫伴侶或家中孩子查詢',
    scheduleHint: '建議依接種者實際年齡確認 2 劑或 3 劑與公費資格',
    summary: '男女雙方共同防護可降低交互傳染機會；看診前可先確認過敏史與可配合的回診時間。',
  },
];

const SDM_CONCERNS: ConcernOption[] = [
  {
    id: 'coverage',
    label: '想了解九價疫苗能保護哪些型別與癌症',
    question: '依我的年齡與需求，選擇九價 HPV 疫苗涵蓋 6、11、16、18、31、33、45、52、58 型的保護效益有多高？',
    note: '九價疫苗同時涵蓋造成約九成菜花的 6、11 型，以及與子宮頸癌、肛門癌、口咽癌、陰莖癌相關的高風險型別。',
  },
  {
    id: 'exposure',
    label: '已有性經驗或曾感染過，現在打還有用嗎？',
    question: '我已有性經驗（或曾有過異常抹片），接種 HPV 疫苗對尚未感染的其他高風險型別是否仍具保護力？',
    note: 'HPV 亞型超過 40 種，極少有人同時感染所有型別；疫苗雖不能治療既有感染，仍可預防未感染到的其他型別。',
  },
  {
    id: 'budget',
    label: '想確認整體自費預算與公費補助資格',
    question: '我目前的年齡與戶籍條件是否符合公費補助？若為自費，完整接種兩劑或三劑的總費用大約是多少？',
    note: '各縣市公費補助對象會隨年度政策更新，就診前先向衛生所或診所確認最準確。',
  },
  {
    id: 'schedule',
    label: '工作／課業忙碌，若延遲補打怎麼辦？',
    question: '如果第二劑或第三劑不小心超過預定日期，需要全部重打嗎？還是補完剩餘劑次即可？',
    note: '一般情況下若延遲施打不必從頭重新計算，但應儘快回診依醫師指示接續完成剩餘劑次。',
  },
  {
    id: 'safety',
    label: '在意接種副作用、暈針或備孕／懷孕注意事項',
    question: '我近期有備孕／懷孕計畫或特殊過敏史（如對酵母菌過敏），目前是否適合接種？接種後須留意什麼？',
    note: '常見反應為注射部位痠痛紅腫，接種後建議留觀 15–30 分鐘；懷孕期間一般建議暫緩施打，待產後補齊剩餘劑次。',
  },
];

const HPV_FAQS = [
  {
    q: '男生也需要打 HPV 疫苗嗎？',
    a: '需要考慮。HPV 並不只與子宮頸癌有關，高風險型（如 16、18、58 型）亦與陰莖癌、肛門癌及口咽癌密切相關，低風險 6、11 型則會導致菜花（生殖器疣）；男性接種也能同時保護自己與伴侶。',
  },
  {
    q: '打完 HPV 疫苗就不用再做子宮頸抹片了嗎？',
    a: '仍須定期做抹片檢查。現有疫苗雖涵蓋最主要的高風險致癌亞型，但無法涵蓋全部 40 多種 HPV 亞型，疫苗與定期抹片篩檢雙管齊下才是最完整的保護。',
  },
  {
    q: '為什麼大多數感染者沒有感覺？',
    a: 'HPV 感染生殖道或黏膜後，多數沒有明顯初期症狀，且大部分感染者不會察覺；這也是為什麼提前預防與定期篩檢比出現病灶再處理更重要。',
  },
];

export function HpvSdmSection() {
  const [activeTab, setActiveTab] = useState<'overview' | 'sdm'>('overview');
  const [showVideo, setShowVideo] = useState(false);
  const [selectedAge, setSelectedAge] = useState<AgeGroupId>('young_adult');
  const [selectedConcerns, setSelectedConcerns] = useState<string[]>([
    'coverage',
    'budget',
  ]);
  const [copiedChecklist, setCopiedChecklist] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const toggleConcern = (id: string) => {
    setSelectedConcerns((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const activeAgeMeta = useMemo(
    () => AGE_GROUPS.find((g) => g.id === selectedAge) ?? AGE_GROUPS[1],
    [selectedAge]
  );

  const activeConcernItems = useMemo(
    () => SDM_CONCERNS.filter((item) => selectedConcerns.includes(item.id)),
    [selectedConcerns]
  );

  const handleCopyQuestions = async () => {
    const lines = [
      '【HPV 疫苗醫病共享決策（SDM）看診提問清單】',
      `評估族群：${activeAgeMeta.label}`,
      `時程備忘：${activeAgeMeta.scheduleHint}`,
      '',
      '本次想向醫師／藥師確認的問題：',
      ...(activeConcernItems.length > 0
        ? activeConcernItems.map((item, idx) => `${idx + 1}. ${item.question}`)
        : ['1. 依我的年齡與健康狀況，目前接種 HPV 疫苗的建議與劑次為何？']),
    ];

    const payload = lines.join('\n');
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(payload);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = payload;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopiedChecklist(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => {
        setCopiedChecklist(false);
        copyTimerRef.current = null;
      }, 2000);
    } catch {
      setCopiedChecklist(false);
    }
  };

  return (
    <section
      id="hpv-sdm"
      className="py-16 md:py-20 lg:py-24 border-t border-[#E6E4DE]"
      aria-labelledby="hpv-heading"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        {/* Section Header */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end mb-10">
          <div className="lg:col-span-7">
            <p className="text-xs font-medium tracking-wider text-[#525C58] mb-3">
              04 · 疫苗預防與醫病共享決策 · 2020 實習衛教改版補完
            </p>
            <h2
              id="hpv-heading"
              className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight text-[#161B19] leading-[1.25]"
            >
              認識 HPV 與疫苗決策輔助
            </h2>
          </div>
          <div className="lg:col-span-5">
            <p className="text-sm sm:text-base leading-[1.8] text-[#525C58]">
              延續 2020 年醫院實習製作的 HPV 醫病共享決策專案，保留原始衛教簡介與影片，並補上「看診前自我評估與提問清單」，協助你在接種前與醫師、藥師有效討論。
            </p>
          </div>
        </div>

        {/* Interactive Mode Switcher */}
        <div
          className="inline-flex items-center gap-1 p-1 bg-[#ECEAE4] rounded-lg mb-8 max-w-full overflow-x-auto"
          role="tablist"
          aria-label="HPV 衛教內容切換"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'overview'}
            onClick={() => setActiveTab('overview')}
            className={`min-h-[44px] px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'overview'
                ? 'bg-white text-[#161B19] shadow-xs'
                : 'text-[#525C58] hover:text-[#161B19]'
            }`}
          >
            認識 HPV 與衛教影片
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'sdm'}
            onClick={() => setActiveTab('sdm')}
            className={`min-h-[44px] px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === 'sdm'
                ? 'bg-white text-[#161B19] shadow-xs'
                : 'text-[#525C58] hover:text-[#161B19]'
            }`}
          >
            SDM 看診前自我評估
          </button>
        </div>

        {activeTab === 'overview' ? (
          <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              {/* Left: Original HPV Explanation + Subtype Comparison */}
              <div className="lg:col-span-6 bg-white border border-[#E6E4DE] rounded-xl p-6 sm:p-8 flex flex-col justify-between">
                <div>
                  <h3 className="font-serif text-2xl font-semibold text-[#161B19] mb-4">
                    什麼是人類乳突病毒（HPV）？
                  </h3>
                  <p className="text-sm sm:text-base leading-[1.85] text-[#2D3532] mb-6">
                    人類乳突病毒（HPV）是一種廣泛存在的性傳染病毒。即便 HPV 感染生殖器的狀況十分常見，大多數的感染沒有明顯症狀，且大部分感染者不會意識到自己已經被感染；更須注意的是，在超過 40 種亞型的 HPV 中，有數種可能導致菜花以及多種癌症。
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-5 border-t border-[#E6E4DE]">
                    <div className="p-4 bg-[#FAF9F6] border border-[#E6E4DE] rounded-lg">
                      <p className="text-xs font-semibold text-[#92400E] mb-1.5">
                        低風險亞型 · HPV 6、11 型
                      </p>
                      <p className="text-sm text-[#2D3532] leading-relaxed">
                        主要會導致<strong className="font-semibold text-[#161B19]">菜花（生殖器疣）</strong>，具傳染性且容易反覆發作。
                      </p>
                    </div>
                    <div className="p-4 bg-[#FEF2F2]/60 border border-[#991B1B]/20 rounded-lg">
                      <p className="text-xs font-semibold text-[#991B1B] mb-1.5">
                        高風險亞型 · HPV 16、18、58 型等
                      </p>
                      <p className="text-sm text-[#2D3532] leading-relaxed">
                        與<strong className="font-semibold text-[#161B19]">子宮頸癌、陰莖癌、肛門癌與口咽／口腔癌</strong>有密切關係。
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-5 border-t border-[#E6E4DE] flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-[#525C58]">
                    猶豫自己需不需要施打？
                  </span>
                  <button
                    type="button"
                    onClick={() => setActiveTab('sdm')}
                    className="min-h-[44px] inline-flex items-center gap-1.5 text-sm font-medium text-[#14533C] hover:underline underline-offset-4 cursor-pointer"
                  >
                    <ClipboardList className="w-4 h-4" aria-hidden="true" />
                    <span>填寫 1 分鐘 SDM 自我評估</span>
                  </button>
                </div>
              </div>

              {/* Right: Embedded 2020 YouTube Intro Video */}
              <div className="lg:col-span-6 bg-white border border-[#E6E4DE] rounded-xl p-6 sm:p-8 flex flex-col justify-between">
                <div>
                  <p className="text-xs text-[#525C58] mb-2">
                    衛教簡介影片 · 保留自 2020 HPV 醫病共享決策專案
                  </p>
                  <h3 className="font-serif text-xl font-semibold text-[#161B19] mb-4">
                    快速看懂 HPV 感染途徑與疫苗保護力
                  </h3>

                  {showVideo ? (
                    <div className="aspect-video w-full rounded-lg overflow-hidden border border-[#E6E4DE] bg-[#161B19]">
                      <iframe
                        title="HPV 疫苗簡介影片"
                        src="https://www.youtube-nocookie.com/embed/0Nem75F1M_o?autoplay=1"
                        className="w-full h-full"
                        referrerPolicy="strict-origin-when-cross-origin"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowVideo(true)}
                      className="group relative aspect-video w-full rounded-lg overflow-hidden border border-[#E6E4DE] bg-[#212B27] text-left p-6 flex flex-col justify-between cursor-pointer"
                    >
                      <div className="flex items-center justify-between text-xs text-white/75">
                        <span>YouTube 衛教影音</span>
                        <span className="font-mono">16:9</span>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="w-12 h-12 rounded-full bg-[#14533C] group-hover:bg-[#1B6E59] text-white flex items-center justify-center shrink-0 transition-colors">
                          <Play
                            className="w-5 h-5 fill-current ml-0.5"
                            aria-hidden="true"
                          />
                        </span>
                        <div>
                          <p className="font-serif text-lg font-semibold text-white">
                            點擊載入並播放 HPV 衛教簡介影片
                          </p>
                          <p className="text-xs text-white/75 mt-1">
                            點擊後才載入影片，不影響平常瀏覽速度
                          </p>
                        </div>
                      </div>
                    </button>
                  )}
                </div>

                <p className="text-xs text-[#525C58] mt-5 pt-4 border-t border-[#E6E4DE] leading-relaxed">
                  目前台灣臨床常見之<strong className="font-semibold text-[#161B19]">九價 HPV 疫苗</strong>涵蓋第 6、11、16、18、31、33、45、52、58 型（其中 52、58 型在台灣族群具相當盛行率）。
                </p>
              </div>
            </div>

            {/* 3 Common Questions Strip */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8 border-t border-[#E6E4DE]">
              {HPV_FAQS.map((faq) => (
                <article key={faq.q}>
                  <h4 className="font-serif text-lg font-semibold text-[#161B19] mb-2">
                    {faq.q}
                  </h4>
                  <p className="text-sm leading-[1.8] text-[#525C58]">
                    {faq.a}
                  </p>
                </article>
              ))}
            </div>
          </div>
        ) : (
          /* Tab 2: Interactive SDM Self-Assessment & Consultation Prep */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Selection Controls */}
            <div className="lg:col-span-7 bg-white border border-[#E6E4DE] rounded-xl p-6 sm:p-8 space-y-8">
              <div>
                <p className="text-xs font-semibold text-[#14533C] mb-1.5">
                  步驟 01 · 選擇目前最接近的評估對象
                </p>
                <h3 className="font-serif text-xl font-semibold text-[#161B19] mb-4">
                  這次想為哪個年齡層評估接種？
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {AGE_GROUPS.map((group) => {
                    const isSelected = selectedAge === group.id;
                    return (
                      <button
                        key={group.id}
                        type="button"
                        onClick={() => setSelectedAge(group.id)}
                        className={`text-left p-4 border rounded-lg transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#EDF5F1] border-[#14533C] text-[#14533C]'
                            : 'bg-[#FAF9F6] border-[#E6E4DE] text-[#161B19] hover:border-[#C8C5BC]'
                        }`}
                      >
                        <span className="block text-sm font-semibold">
                          {group.label}
                        </span>
                        <span className="block text-xs text-[#525C58] mt-1 leading-relaxed">
                          {group.scheduleHint}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-6 border-t border-[#E6E4DE]">
                <div className="flex items-center justify-between gap-4 mb-4">
                  <div>
                    <p className="text-xs font-semibold text-[#14533C] mb-1">
                      步驟 02 · 勾選你最在意的決策考量（可複選）
                    </p>
                    <h3 className="font-serif text-xl font-semibold text-[#161B19]">
                      看診前最想先釐清哪些問題？
                    </h3>
                  </div>
                  {selectedConcerns.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setSelectedConcerns([])}
                      className="min-h-[40px] px-2.5 inline-flex items-center gap-1 text-xs text-[#525C58] hover:text-[#161B19] hover:bg-[#F3F2EE] rounded-lg cursor-pointer shrink-0"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>清空</span>
                    </button>
                  )}
                </div>

                <div className="space-y-2.5">
                  {SDM_CONCERNS.map((concern) => {
                    const isChecked = selectedConcerns.includes(concern.id);
                    return (
                      <button
                        key={concern.id}
                        type="button"
                        role="checkbox"
                        aria-checked={isChecked}
                        onClick={() => toggleConcern(concern.id)}
                        className={`w-full text-left p-4 border rounded-lg transition-colors flex items-start gap-3 cursor-pointer ${
                          isChecked
                            ? 'bg-[#EDF5F1] border-[#14533C]/40'
                            : 'bg-[#FAF9F6] border-[#E6E4DE] hover:border-[#C8C5BC]'
                        }`}
                      >
                        <span
                          className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center shrink-0 ${
                            isChecked
                              ? 'bg-[#14533C] border-[#14533C] text-white'
                              : 'bg-white border-[#C8C5BC]'
                          }`}
                        >
                          {isChecked && (
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                        </span>
                        <div>
                          <span className="block text-sm font-semibold text-[#161B19]">
                            {concern.label}
                          </span>
                          <span className="block text-xs text-[#525C58] mt-1 leading-relaxed">
                            {concern.note}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right: Live Generated SDM Consultation Sheet */}
            <div className="lg:col-span-5 bg-white border border-[#E6E4DE] rounded-xl p-6 sm:p-8 lg:sticky lg:top-24">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#14533C] mb-2">
                <Shield className="w-4 h-4" aria-hidden="true" />
                <span>即時整理 · 看診溝通備忘單</span>
              </div>
              <h3 className="font-serif text-2xl font-semibold text-[#161B19] mb-3">
                你的 HPV 疫苗諮詢清單
              </h3>
              <p className="text-sm leading-[1.75] text-[#525C58] mb-5">
                {activeAgeMeta.summary}
              </p>

              <div className="py-4 border-y border-[#E6E4DE] text-xs space-y-1.5 mb-5">
                <div className="flex justify-between gap-4">
                  <span className="text-[#525C58]">評估族群</span>
                  <span className="font-semibold text-[#161B19]">
                    {activeAgeMeta.label}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-[#525C58]">參考劑次</span>
                  <span className="font-medium text-[#161B19] text-right">
                    {activeAgeMeta.scheduleHint}
                  </span>
                </div>
              </div>

              <div className="mb-6">
                <p className="text-xs font-semibold text-[#525C58] mb-3">
                  建議帶去門診／藥局詢問的問題（
                  <span className="font-mono tabular-nums">
                    {activeConcernItems.length || 1}
                  </span>{' '}
                  項）
                </p>
                <ol className="space-y-3 text-sm leading-relaxed text-[#2D3532]">
                  {activeConcernItems.length > 0 ? (
                    activeConcernItems.map((item, idx) => (
                      <li key={item.id} className="flex items-start gap-2.5">
                        <span className="font-mono text-xs tabular-nums text-[#14533C] font-semibold mt-0.5 shrink-0">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span>{item.question}</span>
                      </li>
                    ))
                  ) : (
                    <li className="flex items-start gap-2.5">
                      <span className="font-mono text-xs tabular-nums text-[#14533C] font-semibold mt-0.5 shrink-0">
                        01
                      </span>
                      <span>
                        依我的年齡與健康狀況，目前接種 HPV 疫苗的建議與劑次為何？
                      </span>
                    </li>
                  )}
                </ol>
              </div>

              <button
                type="button"
                onClick={handleCopyQuestions}
                className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium bg-[#14533C] text-white rounded-lg hover:bg-[#0F3F2D] transition-colors whitespace-nowrap cursor-pointer"
              >
                {copiedChecklist ? (
                  <>
                    <Check className="w-4 h-4" aria-hidden="true" />
                    <span>已複製提問清單（可直接貼到備忘錄）</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" aria-hidden="true" />
                    <span>複製這份看診提問清單</span>
                  </>
                )}
              </button>

              <p className="text-xs text-[#525C58] mt-4 leading-relaxed">
                ※ 本表單不收集任何個人資料，僅供就醫前整理想法使用；實際疫苗種類、公費資格與施打禁忌仍須由醫師現場評估。
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
