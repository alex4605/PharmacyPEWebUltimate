import { useEffect, useRef } from 'react';

interface UseModalOverlayOptions {
  /** 是否在開啟時鎖定背景捲動（預設為 true） */
  lockScroll?: boolean;
}

const DIALOG_SELECTOR = '[role="dialog"][aria-modal="true"]';
const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'video[controls]',
  'iframe',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

/** 取得目前最上層（DOM 順序最後）的彈窗 */
function getTopDialog(): HTMLElement | null {
  const dialogs = document.querySelectorAll<HTMLElement>(DIALOG_SELECTOR);
  return dialogs[dialogs.length - 1] ?? null;
}

/** 讓 Tab 鍵在彈窗內循環，避免焦點落到被遮住的背景按鈕 */
function trapTabKey(event: KeyboardEvent, dialog: HTMLElement): void {
  const focusable = Array.from(
    dialog.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
  ).filter((el) => el.getClientRects().length > 0);

  if (focusable.length === 0) {
    event.preventDefault();
    dialog.focus({ preventScroll: true });
    return;
  }

  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  const active = document.activeElement;
  const isOutside = !dialog.contains(active);

  if (event.shiftKey && (isOutside || active === first || active === dialog)) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && (isOutside || active === last)) {
    event.preventDefault();
    first.focus();
  }
}

/**
 * 統一管理彈窗與燈箱的 Escape 關閉鍵、背景捲動鎖定與鍵盤焦點：
 * 開啟時把焦點移入彈窗並限制 Tab 範圍，關閉後還給原本的觸發按鈕。
 * 透過 ref 保存最新 onClose，避免 inline callback 造成重複掛載事件監聽。
 */
export function useModalOverlay(
  isOpen: boolean,
  onClose: () => void,
  options: UseModalOverlayOptions = {}
): void {
  const { lockScroll = true } = options;
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!isOpen) return;

    const opener =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const dialog = getTopDialog();
    if (dialog && !dialog.contains(opener)) {
      dialog.tabIndex = -1;
      dialog.style.outline = 'none';
      dialog.focus({ preventScroll: true });
    }

    const prevOverflow = lockScroll ? document.body.style.overflow : null;
    if (lockScroll) {
      document.body.style.overflow = 'hidden';
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCloseRef.current();
      } else if (event.key === 'Tab' && dialog && dialog === getTopDialog()) {
        trapTabKey(event, dialog);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      if (prevOverflow !== null) {
        document.body.style.overflow = prevOverflow;
      }
      window.removeEventListener('keydown', handleKeyDown);
      if (opener?.isConnected) {
        opener.focus({ preventScroll: true });
      }
    };
  }, [isOpen, lockScroll]);
}
