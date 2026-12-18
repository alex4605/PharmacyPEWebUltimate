import { useEffect, useRef, useState } from 'react';
import { Trash2, Trophy } from 'lucide-react';
import { PharmacyLeaderboardEntry } from '../utils/leaderboard';

interface LocalLeaderboardCardProps {
  entries: PharmacyLeaderboardEntry[];
  currentEntryId?: string | null;
  currentRank?: number | null;
  onClear: () => void;
  compact?: boolean;
}

function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const m = date.getMonth() + 1;
  const d = date.getDate();
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${m}/${d} ${hh}:${mm}`;
}

export function LocalLeaderboardCard({
  entries,
  currentEntryId = null,
  currentRank = null,
  onClear,
  compact = false,
}: LocalLeaderboardCardProps) {
  const [confirmClear, setConfirmClear] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleRequestClear = () => {
    setConfirmClear(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setConfirmClear(false);
      timerRef.current = null;
    }, 5000);
  };

  const handleCancelClear = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setConfirmClear(false);
  };

  const handleConfirmClear = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setConfirmClear(false);
    onClear();
  };

  return (
    <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5 space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 text-[var(--accent-primary)]">
            <Trophy className="w-4 h-4 shrink-0" aria-hidden="true" />
            <h2 className="text-base sm:text-lg font-bold text-[var(--text-primary)]">
              本機排行榜
            </h2>
            <span className="text-xs text-[var(--text-secondary)]">
              僅存於這台裝置
            </span>
          </div>
          {currentRank != null && (
            <p className="mt-1 text-xs sm:text-sm font-bold text-[var(--accent-primary)]">
              這次值班名列本機第 {currentRank} 名！
            </p>
          )}
        </div>

        {entries.length > 0 && (
          <div className="flex items-center gap-1.5 shrink-0">
            {confirmClear ? (
              <>
                <button
                  type="button"
                  onClick={handleCancelClear}
                  className="min-h-[40px] px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] whitespace-nowrap transition-colors cursor-pointer"
                >
                  取消
                </button>
                <button
                  type="button"
                  onClick={handleConfirmClear}
                  className="min-h-[40px] px-3 py-1.5 rounded-lg border border-[var(--status-danger)] bg-[#FDF3F2] text-xs font-bold text-[var(--status-danger)] inline-flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>確定歸零</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={handleRequestClear}
                className="min-h-[40px] px-3 py-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] inline-flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>櫃檯重設</span>
              </button>
            )}
          </div>
        )}
      </div>

      {entries.length === 0 ? (
        <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
          這台平板還沒有值班紀錄。完成一次體驗後，成績就會自動記在本機排行榜上。
        </p>
      ) : (
        <ol
          className={`grid grid-cols-1 ${
            compact ? 'md:grid-cols-2' : ''
          } gap-2`}
        >
          {entries.slice(0, compact ? 6 : 10).map((entry, index) => {
            const isCurrent = Boolean(currentEntryId && entry.id === currentEntryId);
            const diffText =
              entry.totalDiff > 0
                ? `+${entry.totalDiff}`
                : entry.totalDiff < 0
                  ? `${entry.totalDiff}`
                  : '0';

            return (
              <li
                key={entry.id}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl border transition-colors ${
                  isCurrent
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-soft)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-paper)]'
                }`}
              >
                <span className="w-7 text-center font-mono-num text-sm font-bold text-[var(--accent-primary)] shrink-0">
                  #{index + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-sm font-bold text-[var(--text-primary)] truncate">
                      {entry.playerLabel}
                    </span>
                    <span
                      className={`text-xs px-1.5 py-0.5 rounded font-medium ${
                        entry.mode === 'hard'
                          ? 'bg-[#F9E9E6] text-[#B44535]'
                          : 'bg-[var(--bg-muted)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {entry.mode === 'hard' ? '困難' : '普通'}
                    </span>
                    {isCurrent && (
                      <span className="text-xs px-1.5 py-0.5 rounded bg-[var(--accent-primary)] text-white font-bold">
                        本次
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] truncate mt-0.5 font-mono-num">
                    {entry.endingTitle} · 資本 {diffText} · 好感 {entry.affection} ·{' '}
                    {formatShortDate(entry.createdAt)}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <span className="font-mono-num text-lg font-bold text-[var(--text-primary)]">
                    {entry.score}
                  </span>
                  <span className="text-xs text-[var(--text-secondary)] ml-0.5">
                    分
                  </span>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
