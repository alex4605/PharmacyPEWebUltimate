/* ============ 119 派遣模擬器：本機排行榜（純 localStorage，不上傳伺服器） ============ */
import {
  DISPATCH_NAME_STORAGE_KEY,
  DISPATCH_SHIFT_STORAGE_KEY,
} from '../../../utils/storageKeys.ts';
import type { CaseResult } from '../types/dispatch.ts';
import { createElement, storageGet, storageSet } from './dispatch.ts';

export const DEFAULT_DISPATCHER_NAME = '候藥值班員';

const LEADERBOARD_KEY = 'lb119_v1';
const MAX_LEADERBOARD_ENTRIES = 10;

export interface DispatchLeaderboardEntry {
  id: string;
  name: string;
  averageScore: number;
  c1: number;
  c2: number;
  c3: number;
  eggsCount: number;
  createdAt: string;
}

function isValidEntry(item: unknown): item is DispatchLeaderboardEntry {
  if (!item || typeof item !== 'object') return false;
  const candidate = item as Partial<DispatchLeaderboardEntry>;
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.name === 'string' &&
    typeof candidate.averageScore === 'number' &&
    Number.isFinite(candidate.averageScore) &&
    typeof candidate.c1 === 'number' &&
    typeof candidate.c2 === 'number' &&
    typeof candidate.c3 === 'number' &&
    typeof candidate.eggsCount === 'number' &&
    typeof candidate.createdAt === 'string'
  );
}

function sortEntries(entries: DispatchLeaderboardEntry[]): DispatchLeaderboardEntry[] {
  return [...entries].sort((a, b) => {
    if (b.averageScore !== a.averageScore) return b.averageScore - a.averageScore;
    return b.createdAt.localeCompare(a.createdAt);
  });
}

export function loadDispatchLeaderboard(): DispatchLeaderboardEntry[] {
  try {
    const raw = storageGet(LEADERBOARD_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return sortEntries(parsed.filter(isValidEntry)).slice(0, MAX_LEADERBOARD_ENTRIES);
  } catch {
    return [];
  }
}

export function clearDispatchLeaderboard(): void {
  storageSet(LEADERBOARD_KEY, '');
}

/** 清除未完成的值班進度與暱稱（保留排行榜），避免共用平板的下一位接續前一位 */
export function clearDispatchShift(): void {
  storageSet(DISPATCH_SHIFT_STORAGE_KEY, '');
  storageSet(DISPATCH_NAME_STORAGE_KEY, '');
}

export function recordDispatchScore(
  dispatcherName: string,
  averageScore: number,
  results: Record<string, CaseResult>,
  eggsCount: number
): {
  entries: DispatchLeaderboardEntry[];
  entryId: string;
  rank: number | null;
} {
  const safeName = dispatcherName.trim().slice(0, 20) || DEFAULT_DISPATCHER_NAME;
  const entryId = `lb-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const entry: DispatchLeaderboardEntry = {
    id: entryId,
    name: safeName,
    averageScore,
    c1: results.c1?.score ?? 0,
    c2: results.c2?.score ?? 0,
    c3: results.c3?.score ?? 0,
    eggsCount,
    createdAt: new Date().toISOString(),
  };

  const nextEntries = sortEntries([entry, ...loadDispatchLeaderboard()]).slice(
    0,
    MAX_LEADERBOARD_ENTRIES
  );
  storageSet(LEADERBOARD_KEY, JSON.stringify(nextEntries));

  const idx = nextEntries.findIndex((item) => item.id === entryId);
  return {
    entries: nextEntries,
    entryId,
    rank: idx >= 0 ? idx + 1 : null,
  };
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

function formatRankBadge(rank: number): string {
  if (rank === 1) return '🥇';
  if (rank === 2) return '🥈';
  if (rank === 3) return '🥉';
  return `#${rank}`;
}

export interface BuildLeaderboardCardOptions {
  entries: DispatchLeaderboardEntry[];
  title?: string;
  currentEntryId?: string | null;
  rank?: number | null;
  onClear?: () => void;
}

export function buildDispatchLeaderboardCard({
  entries,
  title = '🏆 本機排行榜（僅存於這台裝置）',
  currentEntryId = null,
  rank = null,
  onClear,
}: BuildLeaderboardCardOptions): HTMLDivElement {
  const card = createElement('div', 'card lb-card');

  const head = createElement('div', 'lb-head');
  const titleGroup = createElement('div');
  titleGroup.appendChild(createElement('h3', null, title));
  if (rank != null) {
    titleGroup.appendChild(
      createElement('div', 'lb-rank-note', `本次成績名列本機第 ${rank} 名！`)
    );
  }
  head.appendChild(titleGroup);

  if (entries.length > 0 && onClear) {
    let confirmTimer: ReturnType<typeof setTimeout> | null = null;
    const actions = createElement('div', 'lb-clear-actions');
    const resetBtn = createElement('button', 'btn-s lb-clear-btn', '櫃檯重設');
    resetBtn.type = 'button';

    const cancelBtn = createElement('button', 'btn-s lb-clear-btn', '取消');
    cancelBtn.type = 'button';
    cancelBtn.style.display = 'none';

    const confirmBtn = createElement('button', 'btn-s lb-clear-btn confirm', '確定歸零');
    confirmBtn.type = 'button';
    confirmBtn.style.display = 'none';

    const exitConfirm = () => {
      if (confirmTimer != null) {
        clearTimeout(confirmTimer);
        confirmTimer = null;
      }
      resetBtn.style.display = '';
      cancelBtn.style.display = 'none';
      confirmBtn.style.display = 'none';
    };

    resetBtn.onclick = () => {
      resetBtn.style.display = 'none';
      cancelBtn.style.display = '';
      confirmBtn.style.display = '';
      confirmTimer = setTimeout(exitConfirm, 5000);
    };

    cancelBtn.onclick = exitConfirm;

    confirmBtn.onclick = () => {
      if (confirmTimer != null) clearTimeout(confirmTimer);
      clearDispatchLeaderboard();
      onClear();
    };

    actions.appendChild(resetBtn);
    actions.appendChild(cancelBtn);
    actions.appendChild(confirmBtn);
    head.appendChild(actions);
  }

  card.appendChild(head);

  if (!entries.length) {
    card.appendChild(
      createElement(
        'div',
        'note lb-empty',
        '這台裝置還沒有值班紀錄。完成 3 通模擬報案後，成績將自動登上本機排行榜！'
      )
    );
    return card;
  }

  const list = createElement('div', 'lb-list');
  entries.forEach((entry, index) => {
    const isCurrent = Boolean(currentEntryId && entry.id === currentEntryId);
    const row = createElement('div', `lb-row${isCurrent ? ' me' : ''}`);

    const rankEl = createElement('span', 'lb-rank mono', formatRankBadge(index + 1));
    row.appendChild(rankEl);

    const info = createElement('div', 'lb-info');
    const nameLine = createElement('div', 'lb-name');
    nameLine.appendChild(document.createTextNode(entry.name));
    if (isCurrent) {
      nameLine.appendChild(createElement('span', 'lb-me-tag', '本次'));
    }
    info.appendChild(nameLine);

    const subText = `3通 ${entry.c1}／${entry.c2}／${entry.c3}${
      entry.eggsCount > 0 ? ` · 🥚×${entry.eggsCount}` : ''
    } · ${formatShortDate(entry.createdAt)}`;
    info.appendChild(createElement('div', 'lb-meta mono', subText));
    row.appendChild(info);

    const scoreEl = createElement('div', 'lb-score mono', `${entry.averageScore}`);
    scoreEl.appendChild(createElement('small', null, '分'));
    row.appendChild(scoreEl);

    list.appendChild(row);
  });

  card.appendChild(list);
  return card;
}
