import { useEffect, useRef } from 'react';

interface UseModalOverlayOptions {
  /** 是否在開啟時鎖定背景捲動（預設為 true） */
  lockScroll?: boolean;
}

/**
 * 統一管理彈窗與燈箱的 Escape 關閉鍵與背景捲動鎖定。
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

    const prevOverflow = lockScroll ? document.body.style.overflow : null;
    if (lockScroll) {
      document.body.style.overflow = 'hidden';
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCloseRef.current();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      if (prevOverflow !== null) {
        document.body.style.overflow = prevOverflow;
      }
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, lockScroll]);
}
