/**
 * 長時間開啟的平板自動更新：
 * 定期檢查新版，新版 Service Worker 接手後標記為「待重新載入」，
 * 由畫面在無人操作時呼叫 reloadApp()，避免打斷使用中的民眾。
 */
export const UPDATE_CHECK_INTERVAL_MS = 60 * 60 * 1000;

let isUpdateReady = false;
let isStarted = false;
const listeners = new Set<() => void>();

export function getIsUpdateReady(): boolean {
  return isUpdateReady;
}

export function subscribeUpdateReady(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function reloadApp(): void {
  window.location.reload();
}

async function checkForUpdate(): Promise<void> {
  if (!navigator.onLine) return;
  try {
    const registration = await navigator.serviceWorker.getRegistration();
    await registration?.update();
  } catch {
    // 網路不穩時略過，下次再檢查
  }
}

export function startUpdateWatcher(): void {
  if (isStarted || !('serviceWorker' in navigator)) return;
  isStarted = true;

  // 首次造訪時 Service Worker 也會接手頁面，但那不是改版，不需重新載入
  let hadController = Boolean(navigator.serviceWorker.controller);
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController) {
      hadController = true;
      return;
    }
    isUpdateReady = true;
    listeners.forEach((listener) => listener());
  });

  window.setInterval(() => void checkForUpdate(), UPDATE_CHECK_INTERVAL_MS);
  window.addEventListener('online', () => void checkForUpdate());
}
