/* ============ DOM、格式化、儲存、音效與計時器工具 ============ */
import type { CallSession, CallVariant, CaseDefinition, VariantText, VehicleId } from '../types/dispatch.ts';

export function getEl(id: string): HTMLElement {
  const node = document.getElementById(id);
  if (!node) throw new Error(`Missing required DOM element: #${id}`);
  return node;
}

export function createElement<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className: string | null = null,
  text: string | null = null
): HTMLElementTagNameMap[K] {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text != null) element.textContent = text;
  return element;
}

/** 將全形數字轉為半形數字 */
export function toHalfWidthDigits(value: string | number | null | undefined): string {
  return String(value ?? '').replace(/[０-９]/g, (ch) =>
    String.fromCharCode(ch.charCodeAt(0) - 65248)
  );
}

/** 將秒數格式化為 MM:SS */
export function formatDuration(totalSeconds: number): string {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds));
  const minutes = String(Math.floor(safeSeconds / 60)).padStart(2, '0');
  const seconds = String(safeSeconds % 60).padStart(2, '0');
  return `${minutes}:${seconds}`;
}

/** 依案件變體（例如車禍是否有人受困）解析對應文案 */
export function resolveVariantText(session: { variant: CallVariant }, value: VariantText): string {
  if (typeof value === 'string') return value;
  if (session.variant === 'trap' && value.trap) return value.trap;
  return value.defaultText;
}

/** 檢查輸入地址是否符合案件必要關鍵字 */
export function isAddressMatch(
  caseData: Pick<CaseDefinition, 'addressPatterns'>,
  rawAddress: string
): boolean {
  const normalized = toHalfWidthDigits(rawAddress).replace(/\s/g, '');
  return caseData.addressPatterns.every((pattern) => pattern.test(normalized));
}

/** 判斷所選車輛是否全為救護車（91／92） */
export function isAmbulanceOnly(vehicleIds: VehicleId[]): boolean {
  return vehicleIds.length > 0 && vehicleIds.every((id) => id === '91' || id === '92');
}

/** 安全讀取 localStorage */
export function storageGet(key: string): string | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** 安全寫入 localStorage */
export function storageSet(key: string, value: string): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(key, value);
    }
  } catch {
    // 忽略隱私模式或儲存空間限制
  }
}

/* ---- 集中式計時器管理 ---- */

/** 排程綁定於當前通話的延遲任務（掛斷或切換時自動清理） */
export function scheduleCallTimer(
  session: CallSession | null,
  callback: () => void,
  delayMs: number
): ReturnType<typeof setTimeout> | null {
  if (!session || session.isDone) return null;
  const timerId = setTimeout(() => {
    session.pendingTimers.delete(timerId);
    if (!session.isDone) callback();
  }, delayMs);
  session.pendingTimers.add(timerId);
  return timerId;
}

/** 清除當前通話的所有未觸發計時器 */
export function clearCallTimers(session: CallSession | null): void {
  if (!session) return;
  for (const timerId of session.pendingTimers) {
    clearTimeout(timerId);
  }
  session.pendingTimers.clear();
}

/* ---- Web Audio 鈴聲與 CPR 節拍器 ---- */

let audioCtx: AudioContext | null = null;
let ringHandle: ReturnType<typeof setInterval> | null = null;
let metroHandle: ReturnType<typeof setInterval> | null = null;
let soundEnabled = storageGet('snd119') !== '0';

export function isSoundOn(): boolean {
  return soundEnabled;
}

export function toggleSound(): boolean {
  soundEnabled = !soundEnabled;
  storageSet('snd119', soundEnabled ? '1' : '0');
  return soundEnabled;
}

interface AudioGlobalScope {
  AudioContext?: typeof AudioContext;
  webkitAudioContext?: typeof AudioContext;
}

export function ensureAudio(): AudioContext | null {
  try {
    const scope = globalThis as unknown as AudioGlobalScope;
    const AudioCtor = scope.AudioContext || scope.webkitAudioContext;
    if (!AudioCtor) return null;
    const ctx = audioCtx ?? new AudioCtor();
    audioCtx = ctx;
    void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function playRingBeep(): void {
  if (!audioCtx || !soundEnabled) return;
  try {
    const now = audioCtx.currentTime;
    for (const offset of [0, 0.25]) {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.0001, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.15, now + offset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.2);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.22);
    }
  } catch {
    // 忽略音效播放失敗
  }
}

export function ringStart(): void {
  ringStop();
  playRingBeep();
  ringHandle = setInterval(playRingBeep, 1500);
}

export function ringStop(): void {
  if (ringHandle != null) {
    clearInterval(ringHandle);
    ringHandle = null;
  }
}

export function isMetroRunning(): boolean {
  return metroHandle != null;
}

/** 啟動每分鐘 110 下（約 545ms）CPR 節拍器 */
export function metroStart(onBeat?: () => void): void {
  metroStop();
  ensureAudio();
  metroHandle = setInterval(() => {
    onBeat?.();
    if (audioCtx && soundEnabled) {
      try {
        const now = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.frequency.value = 1200;
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.06);
      } catch {
        // 忽略節拍器音效失敗
      }
    }
  }, 545);
}

/** 停止 CPR 節拍器並移除按鈕跳動樣式 */
export function metroStop(buttonEl: HTMLElement | null = null): void {
  if (metroHandle != null) {
    clearInterval(metroHandle);
    metroHandle = null;
  }
  buttonEl?.classList.remove('beat');
}
