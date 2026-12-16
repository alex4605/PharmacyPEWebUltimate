// @ts-check
/* ============ DOM、格式化、儲存、音效與計時器工具 ============ */

/**
 * @param {string} id
 * @returns {HTMLElement}
 */
export function getEl(id) {
  const node = document.getElementById(id);
  if (!node) throw new Error(`Missing required DOM element: #${id}`);
  return node;
}

/**
 * @template {keyof HTMLElementTagNameMap} K
 * @param {K} tag
 * @param {string | null} [className]
 * @param {string | null} [text]
 * @returns {HTMLElementTagNameMap[K]}
 */
export function createElement(tag, className = null, text = null) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text != null) element.textContent = text;
  return element;
}

/**
 * 將全形數字轉為半形數字
 * @param {string | number | null | undefined} value
 * @returns {string}
 */
export function toHalfWidthDigits(value) {
  return String(value ?? "").replace(/[０-９]/g, (ch) =>
    String.fromCharCode(ch.charCodeAt(0) - 65248)
  );
}

/**
 * 將秒數格式化為 MM:SS
 * @param {number} totalSeconds
 * @returns {string}
 */
export function formatDuration(totalSeconds) {
  const safeSeconds = Math.max(0, Math.floor(totalSeconds));
  const minutes = String(Math.floor(safeSeconds / 60)).padStart(2, "0");
  const seconds = String(safeSeconds % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
}

/**
 * 依案件變體（例如車禍是否有人受困）解析對應文案
 * @param {{ variant: import("./types.js").CallVariant }} session
 * @param {import("./types.js").VariantText} value
 * @returns {string}
 */
export function resolveVariantText(session, value) {
  if (typeof value === "string") return value;
  if (session.variant === "trap" && value.trap) return value.trap;
  return value.defaultText;
}

/**
 * 檢查輸入地址是否符合案件必要關鍵字
 * @param {Pick<import("./types.js").CaseDefinition, "addressPatterns">} caseData
 * @param {string} rawAddress
 * @returns {boolean}
 */
export function isAddressMatch(caseData, rawAddress) {
  const normalized = toHalfWidthDigits(rawAddress).replace(/\s/g, "");
  return caseData.addressPatterns.every((pattern) => pattern.test(normalized));
}

/**
 * 判斷所選車輛是否全為救護車（91／92）
 * @param {import("./types.js").VehicleId[]} vehicleIds
 * @returns {boolean}
 */
export function isAmbulanceOnly(vehicleIds) {
  return vehicleIds.length > 0 && vehicleIds.every((id) => id === "91" || id === "92");
}

/**
 * 安全讀取 localStorage
 * @param {string} key
 * @returns {string | null}
 */
export function storageGet(key) {
  try {
    return typeof localStorage === "undefined" ? null : localStorage.getItem(key);
  } catch {
    return null;
  }
}

/**
 * 安全寫入 localStorage
 * @param {string} key
 * @param {string} value
 */
export function storageSet(key, value) {
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(key, value);
    }
  } catch {
    // 忽略隱私模式或儲存空間限制
  }
}

/* ---- 集中式計時器管理 ---- */

/**
 * 排程綁定於當前通話的延遲任務（掛斷或切換時自動清理）
 * @param {import("./types.js").CallSession | null} session
 * @param {() => void} callback
 * @param {number} delayMs
 * @returns {ReturnType<typeof setTimeout> | null}
 */
export function scheduleCallTimer(session, callback, delayMs) {
  if (!session || session.isDone) return null;
  const timerId = setTimeout(() => {
    session.pendingTimers.delete(timerId);
    if (!session.isDone) callback();
  }, delayMs);
  session.pendingTimers.add(timerId);
  return timerId;
}

/**
 * 清除當前通話的所有未觸發計時器
 * @param {import("./types.js").CallSession | null} session
 */
export function clearCallTimers(session) {
  if (!session) return;
  for (const timerId of session.pendingTimers) {
    clearTimeout(timerId);
  }
  session.pendingTimers.clear();
}

/* ---- Web Audio 鈴聲與 CPR 節拍器 ---- */

/** @type {AudioContext | null} */
let audioCtx = null;
/** @type {ReturnType<typeof setInterval> | null} */
let ringHandle = null;
/** @type {ReturnType<typeof setInterval> | null} */
let metroHandle = null;
let soundEnabled = storageGet("snd119") !== "0";

/** @returns {boolean} */
export function isSoundOn() {
  return soundEnabled;
}

/** @returns {boolean} */
export function toggleSound() {
  soundEnabled = !soundEnabled;
  storageSet("snd119", soundEnabled ? "1" : "0");
  return soundEnabled;
}

/** @returns {AudioContext | null} */
export function ensureAudio() {
  try {
    const scope = /** @type {{ AudioContext?: typeof AudioContext, webkitAudioContext?: typeof AudioContext }} */ (
      /** @type {unknown} */ (globalThis)
    );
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

function playRingBeep() {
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

export function ringStart() {
  ringStop();
  playRingBeep();
  ringHandle = setInterval(playRingBeep, 1500);
}

export function ringStop() {
  if (ringHandle != null) {
    clearInterval(ringHandle);
    ringHandle = null;
  }
}

/** @returns {boolean} */
export function isMetroRunning() {
  return metroHandle != null;
}

/**
 * 啟動每分鐘 110 下（約 545ms）CPR 節拍器
 * @param {() => void} [onBeat]
 */
export function metroStart(onBeat) {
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

/**
 * 停止 CPR 節拍器並移除按鈕跳動樣式
 * @param {HTMLElement | null} [buttonEl]
 */
export function metroStop(buttonEl = null) {
  if (metroHandle != null) {
    clearInterval(metroHandle);
    metroHandle = null;
  }
  buttonEl?.classList.remove("beat");
}
