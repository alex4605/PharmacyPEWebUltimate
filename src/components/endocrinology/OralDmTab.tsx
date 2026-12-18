import { useState } from 'react';
import {
  AlertOctagon,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Droplets,
  Pill,
  ShieldAlert,
  Thermometer,
  Utensils,
} from 'lucide-react';
import { ORAL_DM_CLASSES } from '../../data/endocrinologyContent';

export function OralDmTab() {
  const [selectedId, setSelectedId] = useState<string>(ORAL_DM_CLASSES[0].id);

  const selected =
    ORAL_DM_CLASSES.find((item) => item.id === selectedId) ??
    ORAL_DM_CLASSES[0];

  return (
    <div className="space-y-6 sm:space-y-7">
      {/* Interactive 5-Class Oral DM Selector + Detail Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-5 space-y-2.5">
          <p className="text-xs sm:text-sm font-medium text-[#525C58]">
            點選常見口服降血糖藥分類，查看吃法與注意事項：
          </p>
          <div className="space-y-2" role="tablist" aria-label="選擇口服降血糖藥分類">
            {ORAL_DM_CLASSES.map((item) => {
              const isSelected = item.id === selected.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedId(item.id)}
                  className={`w-full min-h-[54px] text-left px-4 py-3 rounded-xl border transition-colors flex items-center justify-between gap-2.5 cursor-pointer ${
                    isSelected
                      ? 'bg-[#EDF5F1] border-[#14533C] text-[#14533C] font-semibold'
                      : 'bg-white border-[#E6E4DE] text-[#161B19] hover:border-[#14533C]/50'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Pill
                      className={`w-4 h-4 shrink-0 ${
                        isSelected ? 'text-[#14533C]' : 'text-[#707A75]'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="text-sm sm:text-base leading-snug">
                      {item.name}
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-mono shrink-0 text-[#525C58]">
                    <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{item.shortTag}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-[#E6E4DE] rounded-xl p-5 sm:p-7 space-y-5">
          <div className="space-y-2 pb-4 border-b border-[#E6E4DE]">
            <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#161B19]">
              {selected.name}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 text-xs sm:text-sm">
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-[#EDF5F1] text-[#14533C] font-semibold">
                <Utensils className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{selected.timing}</span>
              </div>
              <div
                className={`flex items-center gap-2 px-3 py-2 rounded-lg font-semibold ${
                  selected.hypoRisk === '極低'
                    ? 'bg-[#FAF9F6] border border-[#E6E4DE] text-[#14533C]'
                    : 'bg-[#FEF2F2] border border-[#991B1B]/25 text-[#991B1B]'
                }`}
              >
                {selected.hypoRisk === '極低' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                ) : (
                  <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                )}
                <span>單獨低血糖風險：{selected.hypoRisk}</span>
              </div>
            </div>
          </div>

          <div className="space-y-3.5 text-sm sm:text-base leading-relaxed">
            <div className="flex items-start gap-2.5">
              <CheckCircle2
                className="w-4 h-4 text-[#14533C] shrink-0 mt-1"
                aria-hidden="true"
              />
              <div>
                <p className="text-xs sm:text-sm font-semibold text-[#525C58]">
                  藥理特色
                </p>
                <p className="text-[#2D3532]">{selected.keyBenefit}</p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <ShieldAlert
                className="w-4 h-4 text-[#92400E] shrink-0 mt-1"
                aria-hidden="true"
              />
              <div>
                <p className="text-xs sm:text-sm font-semibold text-[#92400E]">
                  常見副作用與警訊
                </p>
                <p className="text-[#2D3532]">{selected.watchOut}</p>
              </div>
            </div>

            <div className="p-4 rounded-lg bg-[#FAF9F6] border border-[#E6E4DE] flex items-start gap-2.5">
              <Pill
                className="w-4 h-4 text-[#14533C] shrink-0 mt-1"
                aria-hidden="true"
              />
              <div>
                <p className="text-xs sm:text-sm font-semibold text-[#14533C]">
                  藥師提醒
                </p>
                <p className="text-[#161B19]">{selected.practicalTip}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sick-Day Rules Visual Alert Strip */}
      <div className="p-5 sm:p-6 rounded-xl bg-[#FEF2F2] border border-[#991B1B]/30 space-y-3.5">
        <div className="flex items-center gap-2 text-[#991B1B] font-semibold text-base sm:text-lg">
          <AlertOctagon className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span>生病日暫停提醒（脫水、嘔吐、手術禁食）</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs sm:text-sm">
          <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-lg bg-white/85 border border-[#991B1B]/15 text-[#2D3532] font-medium">
            <Thermometer className="w-4 h-4 text-[#991B1B] shrink-0" aria-hidden="true" />
            <span>高燒、嚴重嘔吐或腹瀉</span>
          </div>
          <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-lg bg-white/85 border border-[#991B1B]/15 text-[#2D3532] font-medium">
            <Droplets className="w-4 h-4 text-[#991B1B] shrink-0" aria-hidden="true" />
            <span>吃不下、明顯脫水或手術禁食</span>
          </div>
          <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-lg bg-white/85 border border-[#991B1B]/15 text-[#991B1B] font-semibold">
            <AlertOctagon className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>雙胍類／排糖藥須聯繫醫師暫停</span>
          </div>
        </div>
      </div>
    </div>
  );
}
