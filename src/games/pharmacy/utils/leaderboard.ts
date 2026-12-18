import { INITIAL_STATS } from '../data/storyScript';
import { CoreStats, EndingId, GameMode } from '../types/game';

const LEADERBOARD_KEY = 'pharmacy_game_leaderboard_v1';
const RUN_COUNTER_KEY = 'pharmacy_game_run_counter_v1';
const MAX_ENTRIES = 10;

export interface PharmacyLeaderboardEntry {
  id: string;
  playerLabel: string;
  mode: GameMode;
  endingId: EndingId;
  endingTitle: string;
  totalDiff: number;
  money: number;
  capital: number;
  affection: number;
  score: number;
  createdAt: string;
}

const ENDING_BASE_SCORE: Record<EndingId, number> = {
  A: 68,
  '1B': 58,
  B: 36,
  D: 26,
  C: 22,
  E: 16,
};

export function computePharmacyScore(
  mode: GameMode,
  endingId: EndingId,
  stats: CoreStats
): { score: number; totalDiff: number } {
  const openingTotal = INITIAL_STATS.money + INITIAL_STATS.capital;
  const finalTotal = stats.money + stats.capital;
  const totalDiff = finalTotal - openingTotal;

  const base = ENDING_BASE_SCORE[endingId] ?? 20;
  const hardClearBonus =
    mode === 'hard' && (endingId === 'A' || endingId === '1B') ? 10 : 0;
  const affectionBonus = Math.round(stats.affection * 0.16);
  const capitalBonus = Math.max(-8, Math.min(12, Math.round(totalDiff / 8)));

  const score = Math.max(
    0,
    Math.min(100, base + hardClearBonus + affectionBonus + capitalBonus)
  );
  return { score, totalDiff };
}

function isValidEntry(item: unknown): item is PharmacyLeaderboardEntry {
  if (!item || typeof item !== 'object') return false;
  const e = item as Partial<PharmacyLeaderboardEntry>;
  return (
    typeof e.id === 'string' &&
    typeof e.playerLabel === 'string' &&
    (e.mode === 'normal' || e.mode === 'hard') &&
    typeof e.endingId === 'string' &&
    typeof e.endingTitle === 'string' &&
    typeof e.totalDiff === 'number' &&
    typeof e.money === 'number' &&
    typeof e.capital === 'number' &&
    typeof e.affection === 'number' &&
    typeof e.score === 'number' &&
    typeof e.createdAt === 'string'
  );
}

function sortEntries(entries: PharmacyLeaderboardEntry[]): PharmacyLeaderboardEntry[] {
  return [...entries].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.totalDiff !== a.totalDiff) return b.totalDiff - a.totalDiff;
    return b.createdAt.localeCompare(a.createdAt);
  });
}

export function loadPharmacyLeaderboard(): PharmacyLeaderboardEntry[] {
  try {
    const raw = window.localStorage.getItem(LEADERBOARD_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return sortEntries(parsed.filter(isValidEntry)).slice(0, MAX_ENTRIES);
  } catch {
    return [];
  }
}

function nextRunNumber(): number {
  try {
    const current = parseInt(window.localStorage.getItem(RUN_COUNTER_KEY) || '0', 10);
    const next = Number.isFinite(current) && current >= 0 ? current + 1 : 1;
    window.localStorage.setItem(RUN_COUNTER_KEY, String(next));
    return next;
  } catch {
    return 1;
  }
}

export function recordPharmacyRun(
  mode: GameMode,
  endingId: EndingId,
  endingTitle: string,
  stats: CoreStats
): {
  entries: PharmacyLeaderboardEntry[];
  entryId: string;
  rank: number | null;
} {
  const { score, totalDiff } = computePharmacyScore(mode, endingId, stats);
  const runNo = nextRunNumber();
  const entryId = `ph-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

  const entry: PharmacyLeaderboardEntry = {
    id: entryId,
    playerLabel: `第 ${runNo} 位值班藥師`,
    mode,
    endingId,
    endingTitle,
    totalDiff,
    money: stats.money,
    capital: stats.capital,
    affection: stats.affection,
    score,
    createdAt: new Date().toISOString(),
  };

  const nextEntries = sortEntries([entry, ...loadPharmacyLeaderboard()]).slice(
    0,
    MAX_ENTRIES
  );
  try {
    window.localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(nextEntries));
  } catch {
    // Ignore storage quota / private browsing errors
  }

  const idx = nextEntries.findIndex((item) => item.id === entryId);
  return {
    entries: nextEntries,
    entryId,
    rank: idx >= 0 ? idx + 1 : null,
  };
}

export function clearPharmacyLeaderboard(): void {
  try {
    window.localStorage.removeItem(LEADERBOARD_KEY);
    window.localStorage.removeItem(RUN_COUNTER_KEY);
  } catch {
    // Ignore storage errors
  }
}
