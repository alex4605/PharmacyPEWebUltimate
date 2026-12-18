import { useEffect, useState } from 'react';
import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  Check,
  CheckCircle2,
  Clock,
  Footprints,
  Pill,
  RotateCcw,
  Snowflake,
  Syringe,
  ThermometerSun,
} from 'lucide-react';
import {
  DIABETIC_FOOT_CHECKLIST,
  DIABETIC_FOOT_RED_FLAGS,
  ENDOCRINOLOGY_TABS,
  FAST_CARB_ITEMS,
  HYPOGLYCEMIA_SYMPTOMS,
  INJECTION_SITES,
  INSULIN_ROTATION_RULES,
  THYROID_INTERACTIONS,
  type EndocrinologyTabId,
  type InjectionSiteId,
} from '../data/endocrinologyContent';

interface EndocrinologyCareSectionProps {
  initialTab?: EndocrinologyTabId;
}

const TAB_ICONS: Record<EndocrinologyTabId, typeof Activity> = {
  hypoglycemia: Activity,
  thyroid: Pill,
  insulin: Syringe,
  'diabetic-foot': Footprints,
};

function InjectionRotationDiagram({
  selectedSite,
  onSelectSite,
}: {
  selectedSite: InjectionSiteId;
  onSelectSite: (site: InjectionSiteId) => void;
}) {
  const zoneFill = (site: InjectionSiteId) =>
    selectedSite === site ? '#14533C' : '#D5E7DF';
  const zoneStroke = (site: InjectionSiteId) =>
    selectedSite === site ? '#0B3B29' : '#14533C';
  const zoneOpacity = (site: InjectionSiteId) =>
    selectedSite === site ? 0.88 : 0.65;

  return (
    <div className="grid grid-cols-2 gap-4 bg-[#FAF9F6] border border-[#E6E4DE] rounded-xl p-4 sm:p-5">
      {/* Front Silhouette: Abdomen + Outer Thighs */}
      <figure className="flex flex-col items-center">
        <figcaption className="text-xs font-semibold text-[#525C58] mb-2">
          正面（腹部、大腿前外側）
        </figcaption>
        <svg
          viewBox="0 0 180 280"
          className="w-full max-w-[170px] h-auto"
          role="img"
          aria-label="正面胰島素注射部位圖：腹部與大腿前外側"
        >
          {/* Head & Body Outline */}
          <circle cx="90" cy="28" r="17" fill="#EFECE6" stroke="#8C9691" strokeWidth="2" />
          <path
            d="M66 52 Q90 46 114 52 L134 64 L144 132 L130 135 L122 86 L118 148 L124 264 L102 264 L94 176 L86 176 L78 264 L56 264 L62 148 L58 86 L50 135 L36 132 L46 64 Z"
            fill="#EFECE6"
            stroke="#8C9691"
            strokeWidth="2"
            strokeLinejoin="round"
          />

          {/* Abdomen Clickable Zone (Left + Right avoiding navel) */}
          <g
            role="button"
            tabIndex={0}
            aria-label="選擇腹部注射區"
            className="cursor-pointer focus:outline-none"
            onClick={() => onSelectSite('abdomen')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectSite('abdomen');
              }
            }}
          >
            <ellipse
              cx="74"
              cy="120"
              rx="11"
              ry="18"
              fill={zoneFill('abdomen')}
              fillOpacity={zoneOpacity('abdomen')}
              stroke={zoneStroke('abdomen')}
              strokeWidth="2"
            />
            <ellipse
              cx="106"
              cy="120"
              rx="11"
              ry="18"
              fill={zoneFill('abdomen')}
              fillOpacity={zoneOpacity('abdomen')}
              stroke={zoneStroke('abdomen')}
              strokeWidth="2"
            />
            {/* Navel exclusion ring */}
            <circle
              cx="90"
              cy="120"
              r="7"
              fill="#FAF9F6"
              stroke="#991B1B"
              strokeWidth="1.5"
              strokeDasharray="2 2"
            />
            <circle cx="90" cy="120" r="1.5" fill="#991B1B" />
          </g>

          {/* Outer Thighs Clickable Zone */}
          <g
            role="button"
            tabIndex={0}
            aria-label="選擇大腿前外側注射區"
            className="cursor-pointer focus:outline-none"
            onClick={() => onSelectSite('thigh')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectSite('thigh');
              }
            }}
          >
            <rect
              x="60"
              y="174"
              width="13"
              height="44"
              rx="6"
              fill={zoneFill('thigh')}
              fillOpacity={zoneOpacity('thigh')}
              stroke={zoneStroke('thigh')}
              strokeWidth="2"
            />
            <rect
              x="107"
              y="174"
              width="13"
              height="44"
              rx="6"
              fill={zoneFill('thigh')}
              fillOpacity={zoneOpacity('thigh')}
              stroke={zoneStroke('thigh')}
              strokeWidth="2"
            />
          </g>
        </svg>
        <p className="text-xs text-[#991B1B] mt-1 text-center">
          紅圈為肚臍 5 公分避開區
        </p>
      </figure>

      {/* Back Silhouette: Upper Outer Arms + Upper Outer Buttocks */}
      <figure className="flex flex-col items-center">
        <figcaption className="text-xs font-semibold text-[#525C58] mb-2">
          背面（上臂後外側、臀部外上）
        </figcaption>
        <svg
          viewBox="0 0 180 280"
          className="w-full max-w-[170px] h-auto"
          role="img"
          aria-label="背面胰島素注射部位圖：上臂後外側與臀部外上側"
        >
          {/* Head & Back Outline */}
          <circle cx="90" cy="28" r="17" fill="#EFECE6" stroke="#8C9691" strokeWidth="2" />
          <path
            d="M66 52 Q90 46 114 52 L134 64 L144 132 L130 135 L122 86 L118 148 L124 264 L102 264 L94 176 L86 176 L78 264 L56 264 L62 148 L58 86 L50 135 L36 132 L46 64 Z"
            fill="#EFECE6"
            stroke="#8C9691"
            strokeWidth="2"
            strokeLinejoin="round"
          />

          {/* Upper Outer Arms Clickable Zone */}
          <g
            role="button"
            tabIndex={0}
            aria-label="選擇上臂後外側注射區"
            className="cursor-pointer focus:outline-none"
            onClick={() => onSelectSite('arm')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectSite('arm');
              }
            }}
          >
            <rect
              x="42"
              y="74"
              width="11"
              height="32"
              rx="5"
              transform="rotate(8 47 90)"
              fill={zoneFill('arm')}
              fillOpacity={zoneOpacity('arm')}
              stroke={zoneStroke('arm')}
              strokeWidth="2"
            />
            <rect
              x="127"
              y="74"
              width="11"
              height="32"
              rx="5"
              transform="rotate(-8 132 90)"
              fill={zoneFill('arm')}
              fillOpacity={zoneOpacity('arm')}
              stroke={zoneStroke('arm')}
              strokeWidth="2"
            />
          </g>

          {/* Upper Outer Buttocks Clickable Zone */}
          <g
            role="button"
            tabIndex={0}
            aria-label="選擇臀部外上側注射區"
            className="cursor-pointer focus:outline-none"
            onClick={() => onSelectSite('buttock')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectSite('buttock');
              }
            }}
          >
            <ellipse
              cx="73"
              cy="148"
              rx="12"
              ry="13"
              fill={zoneFill('buttock')}
              fillOpacity={zoneOpacity('buttock')}
              stroke={zoneStroke('buttock')}
              strokeWidth="2"
            />
            <ellipse
              cx="107"
              cy="148"
              rx="12"
              ry="13"
              fill={zoneFill('buttock')}
              fillOpacity={zoneOpacity('buttock')}
              stroke={zoneStroke('buttock')}
              strokeWidth="2"
            />
          </g>
        </svg>
        <p className="text-xs text-[#525C58] mt-1 text-center">
          點擊任一綠色區域查看說明
        </p>
      </figure>
    </div>
  );
}

export function EndocrinologyCareSection({
  initialTab = 'hypoglycemia',
}: EndocrinologyCareSectionProps) {
  const [activeTab, setActiveTab] = useState<EndocrinologyTabId>(initialTab);
  const [selectedInteractionId, setSelectedInteractionId] = useState<string>(
    THYROID_INTERACTIONS[0].id
  );
  const [selectedSite, setSelectedSite] = useState<InjectionSiteId>('abdomen');
  const [checkedFootIds, setCheckedFootIds] = useState<string[]>([]);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const activeTabMeta =
    ENDOCRINOLOGY_TABS.find((tab) => tab.id === activeTab) ??
    ENDOCRINOLOGY_TABS[0];

  const selectedInteraction =
    THYROID_INTERACTIONS.find((item) => item.id === selectedInteractionId) ??
    THYROID_INTERACTIONS[0];

  const selectedSiteInfo =
    INJECTION_SITES.find((site) => site.id === selectedSite) ??
    INJECTION_SITES[0];

  const toggleFootCheck = (id: string) => {
    setCheckedFootIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const allFootChecked =
    checkedFootIds.length === DIABETIC_FOOT_CHECKLIST.length;

  return (
    <section
      id="endocrinology-care"
      className="py-10 sm:py-14"
      aria-labelledby="endocrinology-heading"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-8">
        {/* Section Header */}
        <div className="space-y-2">
          <p className="text-xs sm:text-sm font-medium tracking-wider text-[#14533C]">
            內分泌門診衛教專區 · 實證用藥與居家照護重點
          </p>
          <h2
            id="endocrinology-heading"
            className="font-serif text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-[#161B19] leading-[1.3]"
          >
            {activeTabMeta.title}
          </h2>
        </div>

        {/* 4-Topic Segmented Navigation Bar */}
        <div
          className="grid grid-cols-2 lg:grid-cols-4 gap-2 p-1.5 bg-[#EFECE6] rounded-xl"
          role="tablist"
          aria-label="內分泌衛教主題切換"
        >
          {ENDOCRINOLOGY_TABS.map((tab) => {
            const Icon = TAB_ICONS[tab.id];
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[48px] px-3.5 py-2.5 rounded-lg text-left transition-colors flex items-center gap-2.5 cursor-pointer ${
                  isActive
                    ? 'bg-white text-[#14533C] font-semibold shadow-xs'
                    : 'text-[#525C58] hover:text-[#161B19]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="text-sm sm:text-base leading-snug">
                  {tab.shortTitle}
                </span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: Hypoglycemia 15-15 Rule */}
        {activeTab === 'hypoglycemia' && (
          <div className="space-y-8">
            {/* Threshold + Symptoms Strip */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-white border border-[#E6E4DE] rounded-xl p-6 sm:p-7">
              <div className="lg:col-span-5 lg:border-r lg:border-[#E6E4DE] lg:pr-6 space-y-2">
                <p className="text-xs font-semibold text-[#991B1B]">
                  低血糖定義紅線（ADA 臨床指引）
                </p>
                <div className="flex items-baseline gap-2">
                  <span className="font-mono text-3xl sm:text-4xl font-semibold tabular-nums text-[#991B1B]">
                    ＜ 70
                  </span>
                  <span className="font-mono text-sm text-[#525C58]">mg/dL</span>
                </div>
                <p className="text-sm text-[#525C58] leading-[1.8]">
                  只要血糖低於 <strong className="text-[#161B19]">70 mg/dL</strong>（或雖高於 70 但出現明顯低血糖症狀），就應立即處理；低於 <strong className="text-[#991B1B]">54 mg/dL</strong> 屬於臨床顯著低血糖。
                </p>
              </div>

              <div className="lg:col-span-7 space-y-3">
                <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#161B19]">
                  常見早期警訊
                </h3>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm sm:text-base text-[#2D3532]">
                  {HYPOGLYCEMIA_SYMPTOMS.map((symptom) => (
                    <li key={symptom} className="flex items-start gap-2">
                      <span className="text-[#14533C] font-bold" aria-hidden="true">
                        ·
                      </span>
                      <span>{symptom}</span>
                    </li>
                  ))}
                </ul>
                <p className="text-xs sm:text-sm text-[#92400E] pt-1 leading-relaxed">
                  特別注意：長期糖尿病患或服用乙型阻斷劑（減慢心跳藥）者，低血糖時未必會心悸或發抖，建議規律量測血糖。
                </p>
              </div>
            </div>

            {/* 15-15 Rule 3 Steps */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="bg-white border border-[#E6E4DE] rounded-xl p-6 space-y-2">
                <p className="font-mono text-xs font-semibold text-[#14533C]">
                  STEP 01 · 立刻補 15 克
                </p>
                <h3 className="font-serif text-xl font-semibold text-[#161B19]">
                  補充 15 克速效糖分
                </h3>
                <p className="text-sm sm:text-base text-[#525C58] leading-[1.8]">
                  確認意識清楚、可安全吞嚥時，立即補充 15 克純糖或含糖飲料（如葡萄糖錠 3–4 顆或含糖果汁半杯）。
                </p>
              </div>

              <div className="bg-white border border-[#E6E4DE] rounded-xl p-6 space-y-2">
                <p className="font-mono text-xs font-semibold text-[#14533C]">
                  STEP 02 · 等待 15 分鐘
                </p>
                <h3 className="font-serif text-xl font-semibold text-[#161B19]">
                  靜坐休息後再測一次
                </h3>
                <p className="text-sm sm:text-base text-[#525C58] leading-[1.8]">
                  等待 <strong className="text-[#161B19]">15 分鐘</strong> 讓糖分進入血液後重測血糖；切勿因焦急一口氣狂吃甜點，以免後續反彈高血糖。
                </p>
              </div>

              <div className="bg-white border border-[#E6E4DE] rounded-xl p-6 space-y-2">
                <p className="font-mono text-xs font-semibold text-[#14533C]">
                  STEP 03 · 確認回穩
                </p>
                <h3 className="font-serif text-xl font-semibold text-[#161B19]">
                  仍低於 70 再補一次
                </h3>
                <p className="text-sm sm:text-base text-[#525C58] leading-[1.8]">
                  若仍低於 70 mg/dL，重複 15 克速效糖並再等 15 分鐘；回穩後若距下一正餐超過 1 小時，可補半片吐司或 2–3 片蘇打餅乾防再掉。
                </p>
              </div>
            </div>

            {/* 15g Carb Comparison List */}
            <div className="bg-white border border-[#E6E4DE] rounded-xl overflow-hidden">
              <div className="px-6 py-5 border-b border-[#E6E4DE]">
                <h3 className="font-serif text-xl font-semibold text-[#161B19]">
                  隨身 15 克速效糖分對照（哪些救得快？哪些救太慢？）
                </h3>
              </div>
              <div className="divide-y divide-[#E6E4DE]">
                {FAST_CARB_ITEMS.map((item) => (
                  <div
                    key={item.id}
                    className="px-6 py-4 grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-4 items-start"
                  >
                    <div className="md:col-span-4 flex items-start gap-2.5">
                      {item.recommended ? (
                        <CheckCircle2
                          className="w-5 h-5 text-[#14533C] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                      ) : (
                        <AlertTriangle
                          className="w-5 h-5 text-[#92400E] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                      )}
                      <span className="font-semibold text-sm sm:text-base text-[#161B19]">
                        {item.name}
                      </span>
                    </div>
                    <div className="md:col-span-3 text-sm sm:text-base font-medium text-[#14533C]">
                      {item.amount}
                    </div>
                    <div className="md:col-span-5 text-sm text-[#525C58] leading-relaxed">
                      {item.note}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Emergency + Acarbose Callout */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="p-6 rounded-xl bg-[#FEF2F2] border border-[#991B1B]/30 space-y-2">
                <div className="flex items-center gap-2 text-[#991B1B] font-semibold text-sm sm:text-base">
                  <AlertOctagon className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <span>意識不清、昏迷或抽搐怎麼辦？</span>
                </div>
                <p className="text-sm sm:text-base text-[#2D3532] leading-[1.8]">
                  <strong>絕對不可強灌糖水或食物</strong>（極易嗆咳窒息）！請立即讓患者側躺保持呼吸道暢通，若有醫師開立的<strong>升糖素（鼻噴劑或針劑）</strong>立即使用，並立刻撥打 <strong>119</strong> 送醫。
                </p>
              </div>

              <div className="p-6 rounded-xl bg-[#FAF9F6] border border-[#E6E4DE] space-y-2">
                <p className="text-sm sm:text-base font-semibold text-[#92400E]">
                  藥師提醒 · 服用「阿卡波糖（Acarbose／醣祿）」族群
                </p>
                <p className="text-sm sm:text-base text-[#525C58] leading-[1.8]">
                  這類延緩雙醣分解的藥品若併用胰島素或磺醯脲類發生低血糖，吃方糖或一般蔗糖會吸收變慢，<strong>急救時必須直接補充「純葡萄糖錠／葡萄糖液」或蜂蜜</strong>，平常建議隨身備妥葡萄糖錠。
                </p>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: Levothyroxine Timing & Supplement Spacing */}
        {activeTab === 'thyroid' && (
          <div className="space-y-8">
            {/* Golden Rule Banner */}
            <div className="bg-white border border-[#E6E4DE] rounded-xl p-6 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-7 space-y-2">
                <p className="text-xs font-semibold text-[#14533C]">
                  甲狀腺素（Levothyroxine，如昂特欣／優甲樂）黃金吃法
                </p>
                <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#161B19]">
                  早餐前 30–60 分鐘，空腹配白開水整顆吞服
                </h3>
                <p className="text-sm sm:text-base text-[#525C58] leading-[1.8]">
                  空腹吸收最穩定。若早上真的常忘記，也可與醫師討論改在固定睡前空腹（晚餐後至少 3–4 小時）；重點是<strong>每天維持固定作息</strong>，並切勿自行停藥或任意更換廠牌。
                </p>
              </div>
              <div className="lg:col-span-5 lg:border-l lg:border-[#E6E4DE] lg:pl-6 space-y-2 text-sm text-[#525C58] leading-relaxed">
                <p className="font-semibold text-[#161B19]">忘記吃怎麼辦？</p>
                <p>
                  當天想起來可補服（盡量與進食或鈣／鐵錯開）；若隔天才想起，只需照常服用當天劑量即可，切勿自行加倍補吃（除非醫師特別指示）。
                </p>
              </div>
            </div>

            {/* Interactive Supplement & Beverage Spacing Checker */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-5 space-y-2.5">
                <p className="text-xs sm:text-sm font-medium text-[#525C58]">
                  點擊你平常有在吃或喝的項目，立即看建議間隔：
                </p>
                <div className="space-y-2">
                  {THYROID_INTERACTIONS.map((item) => {
                    const isSelected = item.id === selectedInteraction.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setSelectedInteractionId(item.id)}
                        className={`w-full min-h-[52px] text-left px-4 py-3 rounded-xl border transition-colors flex items-center justify-between gap-3 cursor-pointer ${
                          isSelected
                            ? 'bg-[#EDF5F1] border-[#14533C] text-[#14533C] font-semibold'
                            : 'bg-white border-[#E6E4DE] text-[#161B19] hover:border-[#14533C]/50'
                        }`}
                      >
                        <span className="text-sm sm:text-base leading-snug">
                          {item.name}
                        </span>
                        <span
                          className={`text-xs font-mono shrink-0 ${
                            item.severity === 'lab_alert'
                              ? 'text-[#991B1B]'
                              : item.severity === 'must_space'
                                ? 'text-[#92400E]'
                                : 'text-[#525C58]'
                          }`}
                        >
                          {item.severity === 'lab_alert'
                            ? '抽血前停'
                            : item.severity === 'must_space'
                              ? '隔 4 小時'
                              : '錯開吃'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="lg:col-span-7 bg-white border border-[#E6E4DE] rounded-xl p-6 sm:p-8 space-y-5">
                <div className="space-y-1.5 pb-5 border-b border-[#E6E4DE]">
                  <p className="text-xs font-medium text-[#525C58]">
                    {selectedInteraction.category}
                  </p>
                  <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#161B19]">
                    {selectedInteraction.name}
                  </h3>
                  <div
                    className={`inline-flex items-center gap-2 pt-1 text-base sm:text-lg font-semibold ${
                      selectedInteraction.severity === 'lab_alert'
                        ? 'text-[#991B1B]'
                        : selectedInteraction.severity === 'must_space'
                          ? 'text-[#92400E]'
                          : 'text-[#14533C]'
                    }`}
                  >
                    <Clock className="w-5 h-5 shrink-0" aria-hidden="true" />
                    <span>建議作法：{selectedInteraction.intervalLabel}</span>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <p className="text-xs font-semibold text-[#525C58] mb-1">
                      為什麼要注意？
                    </p>
                    <p className="text-sm sm:text-base text-[#2D3532] leading-[1.8]">
                      {selectedInteraction.mechanism}
                    </p>
                  </div>

                  <div className="p-4 rounded-lg bg-[#FAF9F6] border border-[#E6E4DE]">
                    <p className="text-xs font-semibold text-[#14533C] mb-1">
                      藥師實用安排建議
                    </p>
                    <p className="text-sm sm:text-base text-[#161B19] leading-[1.8]">
                      {selectedInteraction.actionTip}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: Insulin Pen Storage & FITTER Site Rotation */}
        {activeTab === 'insulin' && (
          <div className="space-y-8">
            {/* Storage Comparison */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="bg-white border border-[#E6E4DE] rounded-xl p-6 space-y-3">
                <div className="flex items-center gap-2.5 text-[#14533C]">
                  <Snowflake className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <h3 className="font-serif text-xl font-semibold text-[#161B19]">
                    未開封筆針｜冷藏 2°C–8°C
                  </h3>
                </div>
                <ul className="space-y-2 text-sm sm:text-base text-[#525C58] leading-[1.75]">
                  <li>· 存放在冰箱冷藏室中層或門邊，可保存至盒上有效期限。</li>
                  <li>
                    · <strong className="text-[#991B1B]">絕對不可冷凍</strong>或貼近冷氣出風口；一旦結冰解凍後藥效受損，必須丟棄。
                  </li>
                  <li>· 準備啟用新筆前，可先置於室溫回溫約 30 分鐘再打，較不刺痛。</li>
                </ul>
              </div>

              <div className="bg-white border border-[#E6E4DE] rounded-xl p-6 space-y-3">
                <div className="flex items-center gap-2.5 text-[#92400E]">
                  <ThermometerSun className="w-5 h-5 shrink-0" aria-hidden="true" />
                  <h3 className="font-serif text-xl font-semibold text-[#161B19]">
                    已開封使用中｜室溫保存（＜ 30°C）
                  </h3>
                </div>
                <ul className="space-y-2 text-sm sm:text-base text-[#525C58] leading-[1.75]">
                  <li>
                    · 開封後置於陰涼室溫處即可，不必反覆冰回冰箱；切勿放於日曬窗邊或停在太陽下的車內。
                  </li>
                  <li>
                    · 多數筆針開封後效期為 <strong className="text-[#161B19]">28 天</strong>（部分長效品項可達 42–56 天，請依個別藥盒仿單為準）。
                  </li>
                  <li>· 建議開封當天用油性筆在筆身寫下日期，到期即使未用完也要更換。</li>
                </ul>
              </div>
            </div>

            {/* Interactive Injection Site Rotation Diagram + Details */}
            <div className="bg-white border border-[#E6E4DE] rounded-xl p-6 sm:p-7 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-[#E6E4DE]">
                <div>
                  <p className="text-xs font-semibold text-[#14533C] mb-1">
                    FITTER 注射技術實證指引
                  </p>
                  <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#161B19]">
                    4 大皮下注射部位互動圖解
                  </h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {INJECTION_SITES.map((site) => (
                    <button
                      key={site.id}
                      type="button"
                      onClick={() => setSelectedSite(site.id)}
                      className={`min-h-[44px] px-3.5 py-2 text-sm font-medium rounded-lg border transition-colors cursor-pointer ${
                        selectedSite === site.id
                          ? 'bg-[#14533C] text-white border-[#14533C]'
                          : 'bg-[#FAF9F6] text-[#161B19] border-[#E6E4DE] hover:border-[#14533C]'
                      }`}
                    >
                      {site.name.split('（')[0]}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-6">
                  <InjectionRotationDiagram
                    selectedSite={selectedSite}
                    onSelectSite={setSelectedSite}
                  />
                </div>

                <div className="lg:col-span-6 space-y-4">
                  <div>
                    <p className="text-xs font-semibold text-[#14533C] mb-1">
                      {selectedSiteInfo.absorptionRate}
                    </p>
                    <h4 className="font-serif text-xl font-semibold text-[#161B19]">
                      {selectedSiteInfo.name}
                    </h4>
                  </div>

                  <div className="space-y-3 text-sm sm:text-base text-[#2D3532] leading-[1.8]">
                    <p>
                      <strong className="text-[#161B19]">適用時機：</strong>
                      {selectedSiteInfo.bestFor}
                    </p>
                    <p>
                      <strong className="text-[#161B19]">定位要訣：</strong>
                      {selectedSiteInfo.landmarkGuide}
                    </p>
                  </div>

                  <div className="p-4 rounded-lg bg-[#FEF9EC] border border-[#92400E]/25 text-sm text-[#7C2D12] leading-relaxed">
                    <strong>臨床提醒：</strong>
                    {selectedSiteInfo.caution}
                  </div>
                </div>
              </div>

              {/* 3 Golden Rotation & Needle Rules */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-6 border-t border-[#E6E4DE]">
                {INSULIN_ROTATION_RULES.map((rule, idx) => (
                  <div key={rule.title} className="space-y-1.5">
                    <p className="font-mono text-xs font-semibold text-[#14533C]">
                      守則 0{idx + 1}
                    </p>
                    <h4 className="font-serif text-base sm:text-lg font-semibold text-[#161B19]">
                      {rule.title}
                    </h4>
                    <p className="text-sm text-[#525C58] leading-[1.75]">
                      {rule.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: Diabetic Foot Daily 1-Minute Self-Check */}
        {activeTab === 'diabetic-foot' && (
          <div className="space-y-8">
            <div className="bg-white border border-[#E6E4DE] rounded-xl p-6 sm:p-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E6E4DE]">
                <div>
                  <p className="text-xs font-semibold text-[#14533C] mb-1">
                    IWGDF 國際糖尿病足指引 · 可點擊逐項勾選練習
                  </p>
                  <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#161B19]">
                    每天洗完澡花 1 分鐘，守住雙腳健康
                  </h3>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="font-mono text-sm font-semibold tabular-nums text-[#161B19]">
                    已完成 {checkedFootIds.length} / {DIABETIC_FOOT_CHECKLIST.length}
                  </span>
                  {checkedFootIds.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setCheckedFootIds([])}
                      className="min-h-[44px] px-3 inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#525C58] hover:text-[#161B19] hover:bg-[#F3F2EE] rounded-lg transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>重設</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {DIABETIC_FOOT_CHECKLIST.map((item) => {
                  const isChecked = checkedFootIds.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="checkbox"
                      aria-checked={isChecked}
                      onClick={() => toggleFootCheck(item.id)}
                      className={`text-left p-4 sm:p-5 border rounded-xl transition-colors cursor-pointer ${
                        isChecked
                          ? 'bg-[#EDF5F1] border-[#14533C]/45'
                          : 'bg-[#FAF9F6] border-[#E6E4DE] hover:border-[#14533C]/50'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <span
                          className={`mt-0.5 w-5 h-5 rounded border flex items-center justify-center shrink-0 transition-colors ${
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
                          <span
                            className={`block text-sm sm:text-base font-semibold leading-snug ${
                              isChecked
                                ? 'text-[#14533C] line-through'
                                : 'text-[#161B19]'
                            }`}
                          >
                            {item.title}
                          </span>
                          <span className="block text-xs sm:text-sm text-[#525C58] mt-1.5 leading-relaxed">
                            {item.detail}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {allFootChecked && (
                <p className="pt-4 border-t border-[#E6E4DE] text-sm sm:text-base font-semibold text-[#14533C]">
                  8 項護足守則全數確認完成！每天固定檢視雙腳，是最有效預防足部潰瘍的習慣。
                </p>
              )}
            </div>

            {/* Diabetic Foot Red Flags */}
            <div className="p-6 sm:p-7 rounded-xl bg-[#FEF2F2] border border-[#991B1B]/30 space-y-3">
              <div className="flex items-center gap-2 text-[#991B1B] font-semibold text-base sm:text-lg">
                <AlertOctagon className="w-5 h-5 shrink-0" aria-hidden="true" />
                <span>出現以下任何足部警訊，切勿自行塗藥或觀望，請儘速就醫</span>
              </div>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-sm sm:text-base text-[#2D3532] leading-relaxed">
                {DIABETIC_FOOT_RED_FLAGS.map((flag) => (
                  <li key={flag} className="flex items-start gap-2">
                    <span className="text-[#991B1B] font-bold" aria-hidden="true">
                      ·
                    </span>
                    <span>{flag}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
