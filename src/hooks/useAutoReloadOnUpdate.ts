import { useSyncExternalStore } from 'react';
import { useIdleReturn } from '../games/pharmacy/hooks/useIdleReturn';
import { getIsUpdateReady, reloadApp, subscribeUpdateReady } from '../utils/appUpdate';

const RELOAD_AFTER_IDLE_MS = 60 * 1000;

/** 新版就緒且畫面處於可安全重整的狀態時，閒置 1 分鐘後自動載入新版 */
export function useAutoReloadOnUpdate(canReload: boolean): void {
  const isUpdateReady = useSyncExternalStore(subscribeUpdateReady, getIsUpdateReady);
  useIdleReturn(isUpdateReady && canReload, RELOAD_AFTER_IDLE_MS, reloadApp);
}
