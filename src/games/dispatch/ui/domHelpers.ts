/* ============ 119 派遣台型別化 DOM 輔助與畫面切換 ============ */
import { FONT_SCALE_STORAGE_KEY } from '../../../utils/storageKeys.ts';
import { getEl, isSoundOn, storageGet } from '../utils/dispatch.ts';

export const getInput = (id: string): HTMLInputElement => getEl(id) as HTMLInputElement;
export const getSelect = (id: string): HTMLSelectElement => getEl(id) as HTMLSelectElement;
export const getTextarea = (id: string): HTMLTextAreaElement => getEl(id) as HTMLTextAreaElement;
export const getButton = (id: string): HTMLButtonElement => getEl(id) as HTMLButtonElement;

let toastTimer: ReturnType<typeof setTimeout> | null = null;

export function syncFontScale(): void {
  const mode = storageGet(FONT_SCALE_STORAGE_KEY);
  document.documentElement.dataset.fontScale = mode === 'large' ? 'large' : 'normal';
}

export function initFontScaleSync(): void {
  syncFontScale();
  window.addEventListener('storage', (event) => {
    if (event.key === FONT_SCALE_STORAGE_KEY) syncFontScale();
  });
}

export function showScreen(screenId: 'start' | 'console'): void {
  for (const id of ['start', 'console']) {
    getEl(id).classList.toggle('hide', id !== screenId);
  }
}

export function showView(viewId: string): void {
  getEl('bodyRow').classList.toggle('wide', viewId === 'vDeb');
  if (viewId === 'vDeb') {
    getEl('toast').classList.add('hide');
    getEl('vDeb').scrollTop = 0;
  }
  for (const id of ['vIdle', 'vRing', 'vCall', 'vDeb']) {
    getEl(id).classList.toggle('hide', id !== viewId);
  }
}

export function showToast(text: string): void {
  const toastEl = getEl('toast');
  toastEl.textContent = text;
  toastEl.classList.remove('hide');
  if (toastTimer != null) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.add('hide'), 2200);
}

export function renderSoundButton(): void {
  getEl('snd').textContent = isSoundOn() ? '🔔' : '🔕';
}

export function switchTab(tab: 'chat' | 'form'): void {
  if (tab === 'chat') getEl('tabC').textContent = '通話';
  getEl('tabC').classList.toggle('on', tab === 'chat');
  getEl('tabF').classList.toggle('on', tab === 'form');
  getEl('pChat').classList.toggle('hide', tab !== 'chat');
  getEl('form').classList.toggle('hide', tab !== 'form');
}
