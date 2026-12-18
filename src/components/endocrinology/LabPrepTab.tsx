import {
  Activity,
  AlertOctagon,
  Ban,
  Candy,
  ClipboardList,
  Clock,
  CreditCard,
  Droplets,
  FlaskConical,
  HeartPulse,
  Pill,
} from 'lucide-react';
import {
  LAB_PREP_MED_RULES,
  type LabPrepMedRule,
} from '../../data/endocrinologyContent';

const MED_RULE_ICONS: Record<LabPrepMedRule['id'], typeof HeartPulse> = {
  bp: HeartPulse,
  dm: Activity,
  thyroid: Pill,
  biotin: FlaskConical,
};

export function LabPrepTab() {
  return (
    <div className="space-y-6 sm:space-y-7">
      {/* 3 Visual Fasting Golden Rules */}
      <div className="bg-white border border-[#E6E4DE] rounded-xl p-5 sm:p-6 space-y-4">
        <div className="space-y-1">
          <p className="text-xs sm:text-sm font-semibold text-[#14533C]">
            回診抽血前基本準備
          </p>
          <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#161B19]">
            空腹抽血 3 大原則
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          <div className="p-4 rounded-xl bg-[#EDF5F1] border border-[#14533C]/25 space-y-1.5">
            <div className="flex items-center gap-2 text-[#14533C] font-semibold text-sm sm:text-base">
              <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>空腹 8–12 小時</span>
            </div>
            <p className="text-xs sm:text-sm text-[#2D3532] leading-relaxed">
              飯前血糖與血脂（三酸甘油酯）必備；請依檢驗單標示提前禁食。
            </p>
          </div>

          <div className="p-4 rounded-xl bg-[#FAF9F6] border border-[#E6E4DE] space-y-1.5">
            <div className="flex items-center gap-2 text-[#161B19] font-semibold text-sm sm:text-base">
              <Droplets className="w-4 h-4 text-[#14533C] shrink-0" aria-hidden="true" />
              <span>可喝少量白開水</span>
            </div>
            <p className="text-xs sm:text-sm text-[#525C58] leading-relaxed">
              口渴或配必要慢性病藥可喝白開水，勿喝咖啡、茶、牛奶或嚼口香糖。
            </p>
          </div>

          <div className="p-4 rounded-xl bg-[#FEF2F2] border border-[#991B1B]/20 space-y-1.5">
            <div className="flex items-center gap-2 text-[#991B1B] font-semibold text-sm sm:text-base">
              <Ban className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>前晚勿大餐飲酒</span>
            </div>
            <p className="text-xs sm:text-sm text-[#2D3532] leading-relaxed">
              抽血前 24 小時避開高油宵夜與酒精，避免血脂數值失真。
            </p>
          </div>
        </div>
      </div>

      {/* 4 Medication & Supplement Handling Cards on Lab Day */}
      <div className="bg-white border border-[#E6E4DE] rounded-xl p-5 sm:p-6 space-y-4">
        <div className="space-y-1">
          <p className="text-xs sm:text-sm font-semibold text-[#14533C]">
            門診最常問 · 抽血當天早上藥物怎麼吃？
          </p>
          <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#161B19]">
            4 大類用藥與保健品處理速查
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {LAB_PREP_MED_RULES.map((rule) => {
            const Icon = MED_RULE_ICONS[rule.id];
            const cardColors =
              rule.severity === 'stop'
                ? 'bg-[#FEF2F2] border-[#991B1B]/30'
                : rule.severity === 'delay'
                  ? 'bg-[#FEF9EC] border-[#92400E]/25'
                  : 'bg-[#FAF9F6] border-[#E6E4DE]';
            const tagColors =
              rule.severity === 'stop'
                ? 'text-[#991B1B]'
                : rule.severity === 'delay'
                  ? 'text-[#92400E]'
                  : 'text-[#14533C]';

            return (
              <div
                key={rule.id}
                className={`p-4 sm:p-5 rounded-xl border space-y-2 ${cardColors}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="w-9 h-9 rounded-lg bg-white border border-[#E6E4DE] flex items-center justify-center shrink-0">
                      <Icon className={`w-4 h-4 ${tagColors}`} aria-hidden="true" />
                    </span>
                    <div>
                      <h4 className="font-serif text-base sm:text-lg font-semibold text-[#161B19] leading-snug">
                        {rule.group}
                      </h4>
                      <p className={`text-xs sm:text-sm font-semibold ${tagColors}`}>
                        {rule.actionTag}
                      </p>
                    </div>
                  </div>
                </div>
                <p className="text-xs sm:text-sm text-[#2D3532] leading-relaxed">
                  {rule.detail}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3 Things to Bring + Safety Note */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="p-4 rounded-xl bg-white border border-[#E6E4DE] flex items-center gap-3">
          <span className="w-10 h-10 rounded-lg bg-[#EDF5F1] text-[#14533C] flex items-center justify-center shrink-0">
            <CreditCard className="w-5 h-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm sm:text-base font-semibold text-[#161B19]">
              健保卡與檢驗單
            </p>
            <p className="text-xs text-[#525C58]">核對空腹項目與日期</p>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white border border-[#E6E4DE] flex items-center gap-3">
          <span className="w-10 h-10 rounded-lg bg-[#EDF5F1] text-[#14533C] flex items-center justify-center shrink-0">
            <Candy className="w-5 h-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm sm:text-base font-semibold text-[#161B19]">
              隨身帶糖與早餐
            </p>
            <p className="text-xs text-[#525C58]">抽完血馬上用餐防低血糖</p>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-white border border-[#E6E4DE] flex items-center gap-3">
          <span className="w-10 h-10 rounded-lg bg-[#EDF5F1] text-[#14533C] flex items-center justify-center shrink-0">
            <ClipboardList className="w-5 h-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm sm:text-base font-semibold text-[#161B19]">
              居家紀錄與藥袋
            </p>
            <p className="text-xs text-[#525C58]">血糖血壓本方便調藥</p>
          </div>
        </div>
      </div>

      <p className="flex items-start gap-2 text-xs sm:text-sm text-[#525C58] leading-relaxed">
        <AlertOctagon className="w-4 h-4 text-[#92400E] shrink-0 mt-0.5" aria-hidden="true" />
        <span>
          若抽血等候期間出現冒冷汗、手抖或頭暈等低血糖症狀，請立刻通知現場醫護人員並優先補充糖分，安全永遠第一。
        </span>
      </p>
    </div>
  );
}
