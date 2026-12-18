import { AlertOctagon, AlertTriangle, CheckCircle2 } from 'lucide-react';
import {
  FAST_CARB_ITEMS,
  HYPOGLYCEMIA_SYMPTOMS,
} from '../../data/endocrinologyContent';

export function HypoglycemiaTab() {
  return (
    <div className="space-y-7 sm:space-y-8">
      {/* Threshold + Symptoms Strip */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-white border border-[#E6E4DE] rounded-xl p-5 sm:p-7">
        <div className="lg:col-span-5 lg:border-r lg:border-[#E6E4DE] lg:pr-6 space-y-2">
          <p className="text-xs sm:text-sm font-semibold text-[#991B1B]">
            低血糖定義紅線（ADA 臨床指引）
          </p>
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-3xl sm:text-4xl font-semibold tabular-nums text-[#991B1B]">
              ＜ 70
            </span>
            <span className="font-mono text-sm text-[#525C58]">mg/dL</span>
          </div>
          <p className="text-sm sm:text-base text-[#525C58] leading-[1.8]">
            只要血糖低於 <strong className="text-[#161B19]">70 mg/dL</strong>
            （或雖高於 70 但出現明顯低血糖症狀），就應立即處理；低於{' '}
            <strong className="text-[#991B1B]">54 mg/dL</strong> 屬於臨床顯著低血糖。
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

      {/* 15-15 Rule 3 Steps (2-col on iPad portrait for large text comfort, 3-col on landscape) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        <div className="bg-white border border-[#E6E4DE] rounded-xl p-5 sm:p-6 space-y-2">
          <p className="font-mono text-xs font-semibold text-[#14533C]">
            STEP 01 · 立刻補 15 克
          </p>
          <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#161B19]">
            補充 15 克速效糖
          </h3>
          <p className="text-sm sm:text-base text-[#525C58] leading-[1.8]">
            確認意識清楚、可安全吞嚥時，立即補充 15 克純糖或含糖飲料（如葡萄糖錠 3–4 顆或含糖果汁半杯）。
          </p>
        </div>

        <div className="bg-white border border-[#E6E4DE] rounded-xl p-5 sm:p-6 space-y-2">
          <p className="font-mono text-xs font-semibold text-[#14533C]">
            STEP 02 · 等待 15 分鐘
          </p>
          <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#161B19]">
            等 15 分鐘再重測
          </h3>
          <p className="text-sm sm:text-base text-[#525C58] leading-[1.8]">
            等待 <strong className="text-[#161B19]">15 分鐘</strong>{' '}
            讓糖分進入血液後重測血糖；切勿因焦急一口氣狂吃甜點，以免後續反彈高血糖。
          </p>
        </div>

        <div className="bg-white border border-[#E6E4DE] rounded-xl p-5 sm:p-6 space-y-2 sm:col-span-2 lg:col-span-1">
          <p className="font-mono text-xs font-semibold text-[#14533C]">
            STEP 03 · 確認回穩
          </p>
          <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#161B19]">
            未回穩就再補一次
          </h3>
          <p className="text-sm sm:text-base text-[#525C58] leading-[1.8]">
            若仍低於 70 mg/dL，重複 15 克速效糖並再等 15 分鐘；回穩後若距下一正餐超過 1 小時，可補半片吐司或 2–3 片蘇打餅乾防再掉。
          </p>
        </div>
      </div>

      {/* 15g Carb Comparison List */}
      <div className="bg-white border border-[#E6E4DE] rounded-xl overflow-hidden">
        <div className="px-5 sm:px-6 py-4 sm:py-5 border-b border-[#E6E4DE]">
          <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#161B19]">
            隨身 15 克速效糖分對照
          </h3>
        </div>
        <div className="divide-y divide-[#E6E4DE]">
          {FAST_CARB_ITEMS.map((item) => (
            <div
              key={item.id}
              className="px-5 sm:px-6 py-4 grid grid-cols-1 lg:grid-cols-12 gap-2 lg:gap-4 items-start"
            >
              <div className="lg:col-span-4 flex items-start gap-2.5">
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
              <div className="lg:col-span-3 text-sm sm:text-base font-medium text-[#14533C]">
                {item.amount}
              </div>
              <div className="lg:col-span-5 text-sm text-[#525C58] leading-relaxed">
                {item.note}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Emergency + Acarbose Callout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="p-5 sm:p-6 rounded-xl bg-[#FEF2F2] border border-[#991B1B]/30 space-y-2">
          <div className="flex items-center gap-2 text-[#991B1B] font-semibold text-sm sm:text-base">
            <AlertOctagon className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>意識不清、昏迷或抽搐怎麼辦？</span>
          </div>
          <p className="text-sm sm:text-base text-[#2D3532] leading-[1.8]">
            <strong>絕對不可強灌糖水或食物</strong>
            （極易嗆咳窒息）！請立即讓患者側躺保持呼吸道暢通，若有醫師開立的
            <strong>升糖素（鼻噴劑或針劑）</strong>立即使用，並立刻撥打{' '}
            <strong>119</strong> 送醫。
          </p>
        </div>

        <div className="p-5 sm:p-6 rounded-xl bg-[#FAF9F6] border border-[#E6E4DE] space-y-2">
          <p className="text-sm sm:text-base font-semibold text-[#92400E]">
            藥師提醒 · 服用「阿卡波糖（Acarbose）」族群
          </p>
          <p className="text-sm sm:text-base text-[#525C58] leading-[1.8]">
            這類延緩雙醣分解的藥品若併用胰島素或磺醯脲類發生低血糖，吃方糖或一般蔗糖會吸收變慢，
            <strong>急救時必須直接補充「純葡萄糖錠／葡萄糖液」或蜂蜜</strong>
            ，平常建議隨身備妥葡萄糖錠。
          </p>
        </div>
      </div>
    </div>
  );
}
