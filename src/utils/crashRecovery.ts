import { CRASH_COUNT_SESSION_KEY } from './storageKeys.ts';

/** 自動重試的等待時間；持續失敗時固定每 5 分鐘再試，避免不斷重整 */
const RETRY_DELAYS_MS = [2_000, 30_000, 5 * 60_000] as const;

/** 連續失敗達此次數後，不再停留於出錯的遊戲，改回候藥畫面 */
const LEAVE_GAME_AFTER_CRASHES = 2;

export interface RecoveryPlan {
  delayMs: number;
  shouldLeaveGame: boolean;
}

export function planRecovery(crashCount: number): RecoveryPlan {
  const index = Math.min(Math.max(crashCount, 1), RETRY_DELAYS_MS.length) - 1;
  return {
    delayMs: RETRY_DELAYS_MS[index],
    shouldLeaveGame: crashCount >= LEAVE_GAME_AFTER_CRASHES,
  };
}

export function recordCrash(): number {
  try {
    const previous = Number(window.sessionStorage.getItem(CRASH_COUNT_SESSION_KEY)) || 0;
    window.sessionStorage.setItem(CRASH_COUNT_SESSION_KEY, String(previous + 1));
    return previous + 1;
  } catch {
    // 無法記錄次數時採最保守的重試間隔
    return RETRY_DELAYS_MS.length;
  }
}

export function clearCrashCount(): void {
  try {
    window.sessionStorage.removeItem(CRASH_COUNT_SESSION_KEY);
  } catch {
    // Ignore storage errors
  }
}

const REFETCH_TIMEOUT_MS = 5000;

/**
 * 重新抓取已預載的程式檔後再重新整理。
 * Safari 會記住下載失敗的模組，單純重新整理不會再次下載，必須先以 fetch 取代失敗紀錄。
 */
export async function reloadAfterCrash(): Promise<void> {
  const links = document.querySelectorAll<HTMLLinkElement>('link[rel="modulepreload"]');
  const refetch = Promise.allSettled(
    Array.from(links, async (link) => {
      const response = await fetch(link.href, { cache: 'reload' });
      await response.arrayBuffer();
    })
  );
  const timeout = new Promise((resolve) => window.setTimeout(resolve, REFETCH_TIMEOUT_MS));
  await Promise.race([refetch, timeout]);
  window.location.reload();
}
