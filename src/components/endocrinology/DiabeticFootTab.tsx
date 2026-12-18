import { useState } from 'react';
import { AlertOctagon, Check, RotateCcw } from 'lucide-react';
import {
  DIABETIC_FOOT_CHECKLIST,
  DIABETIC_FOOT_RED_FLAGS,
} from '../../data/endocrinologyContent';

export function DiabeticFootTab() {
  const [checkedFootIds, setCheckedFootIds] = useState<string[]>([]);

  const toggleFootCheck = (id: string) => {
    setCheckedFootIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const allFootChecked =
    checkedFootIds.length === DIABETIC_FOOT_CHECKLIST.length;

  return (
    <div className="space-y-7 sm:space-y-8">
      <div className="bg-white border border-[#E6E4DE] rounded-xl p-5 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#E6E4DE]">
          <div>
            <p className="text-xs sm:text-sm font-semibold text-[#14533C] mb-1">
              IWGDF 國際糖尿病足指引 · 可點擊逐項勾選練習
            </p>
            <h3 className="font-serif text-xl sm:text-2xl font-semibold text-[#161B19]">
              每天 1 分鐘，守住雙腳健康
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
      <div className="p-5 sm:p-7 rounded-xl bg-[#FEF2F2] border border-[#991B1B]/30 space-y-3">
        <div className="flex items-center gap-2 text-[#991B1B] font-semibold text-base sm:text-lg">
          <AlertOctagon className="w-5 h-5 shrink-0" aria-hidden="true" />
          <span>出現以下足部警訊請儘速就醫</span>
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
  );
}
