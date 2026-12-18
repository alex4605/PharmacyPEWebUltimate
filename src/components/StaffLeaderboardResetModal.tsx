import { useEffect } from 'react';
import { Trash2, X } from 'lucide-react';

interface StaffLeaderboardResetModalProps {
  isOpen: boolean;
  pharmacyCount: number;
  dispatchCount: number;
  resetNotice: string | null;
  onClearPharmacy: () => void;
  onClearDispatch: () => void;
  onClearAll: () => void;
  onClose: () => void;
}

export function StaffLeaderboardResetModal({
  isOpen,
  pharmacyCount,
  dispatchCount,
  resetNotice,
  onClearPharmacy,
  onClearDispatch,
  onClearAll,
  onClose,
}: StaffLeaderboardResetModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#161B19]/60 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="staff-reset-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md bg-white border border-[#E6E4DE] rounded-xl overflow-hidden shadow-xl">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E6E4DE]">
          <h2
            id="staff-reset-title"
            className="font-serif text-lg font-semibold text-[#161B19]"
          >
            櫃檯人員｜重設本機排行榜
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉視窗"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#525C58] hover:text-[#161B19] hover:bg-[#F3F2EE] rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <p className="text-sm text-[#525C58] leading-relaxed">
            方便每日診間打烊或定期歸零這台平板上的遊戲排行紀錄（清除後無法復原）。
          </p>

          <div className="divide-y divide-[#E6E4DE] border border-[#E6E4DE] rounded-lg bg-[#FAF9F6]">
            <div className="p-3.5 flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-[#161B19]">
                  到你手上之前（社區藥局）
                </p>
                <p className="text-xs font-mono text-[#525C58]">
                  目前累積 {pharmacyCount} 筆紀錄
                </p>
              </div>
              <button
                type="button"
                disabled={pharmacyCount === 0}
                onClick={onClearPharmacy}
                className="min-h-[44px] px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#991B1B] bg-white border border-[#991B1B]/30 rounded-lg hover:bg-[#FEF2F2] disabled:opacity-40 transition-colors cursor-pointer shrink-0"
              >
                清除此排行
              </button>
            </div>

            <div className="p-3.5 flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-[#161B19]">
                  119 派遣模擬器
                </p>
                <p className="text-xs font-mono text-[#525C58]">
                  目前累積 {dispatchCount} 筆紀錄
                </p>
              </div>
              <button
                type="button"
                disabled={dispatchCount === 0}
                onClick={onClearDispatch}
                className="min-h-[44px] px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#991B1B] bg-white border border-[#991B1B]/30 rounded-lg hover:bg-[#FEF2F2] disabled:opacity-40 transition-colors cursor-pointer shrink-0"
              >
                清除此排行
              </button>
            </div>
          </div>

          {resetNotice && (
            <p className="text-xs sm:text-sm font-medium text-[#14533C]">
              {resetNotice}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 py-2 text-sm font-medium text-[#525C58] bg-white border border-[#E6E4DE] rounded-lg hover:bg-[#F3F2EE] transition-colors cursor-pointer"
            >
              關閉
            </button>
            <button
              type="button"
              disabled={pharmacyCount === 0 && dispatchCount === 0}
              onClick={onClearAll}
              className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#991B1B] rounded-lg hover:bg-[#7F1D1D] disabled:opacity-40 transition-colors cursor-pointer"
            >
              <Trash2 className="w-4 h-4" aria-hidden="true" />
              <span>全部歸零</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
