import { useState } from 'react';
import { X, ZoomIn } from 'lucide-react';
import { SafeImage } from './SafeImage';
import { useModalOverlay } from '../hooks/useModalOverlay';

interface ZoomableGuideCardProps {
  src: string;
  alt: string;
  caption: string;
  /** 卡片底部顯示標題，未提供時預設採用 caption */
  cardFooterText?: string;
  /** 圖片預覽區塊高度限制樣式 */
  imageMaxHeightClass?: string;
  /** 卡片容器額外樣式（如在 grid 中填滿高度） */
  className?: string;
  /** 燈箱內圖片最大寬度樣式 */
  lightboxMaxWidthClass?: string;
}

/**
 * 共用衛教海報圖卡與點圖放大燈箱元件，統一管理鍵盤 Escape 與捲動鎖定。
 */
export function ZoomableGuideCard({
  src,
  alt,
  caption,
  cardFooterText,
  imageMaxHeightClass = 'max-h-[420px]',
  className = '',
  lightboxMaxWidthClass = 'max-w-[820px]',
}: ZoomableGuideCardProps) {
  const [isZoomOpen, setIsZoomOpen] = useState(false);

  useModalOverlay(isZoomOpen, () => setIsZoomOpen(false));

  return (
    <>
      <div
        className={`bg-white border border-[#E6E4DE] rounded-xl overflow-hidden flex flex-col ${className}`}
      >
        <button
          type="button"
          onClick={() => setIsZoomOpen(true)}
          className="group relative flex-1 min-h-[240px] w-full bg-[#FAF9F6] overflow-hidden cursor-pointer text-left flex items-center justify-center"
          aria-label={`放大檢視：${caption}`}
        >
          <SafeImage
            src={src}
            alt={alt}
            className={`w-full h-full ${imageMaxHeightClass} object-contain p-3 sm:p-4 mx-auto group-hover:scale-[1.015] transition-transform duration-200`}
          />
          <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-medium bg-[#161B19]/80 text-white rounded-lg">
            <ZoomIn className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>點圖放大</span>
          </span>
        </button>
        <div className="px-4 sm:px-5 py-3 border-t border-[#E6E4DE] bg-white">
          <p className="text-xs sm:text-sm font-medium text-[#525C58]">
            {cardFooterText ?? caption}
          </p>
        </div>
      </div>

      {isZoomOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#161B19]/80 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-label={`放大檢視：${caption}`}
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsZoomOpen(false);
          }}
        >
          <div className="relative w-full max-w-4xl bg-white rounded-xl overflow-hidden border border-[#E6E4DE] max-h-[92dvh] flex flex-col">
            <div className="flex items-center justify-between px-5 py-3 border-b border-[#E6E4DE]">
              <p className="text-xs sm:text-sm font-medium text-[#525C58] truncate pr-4">
                {caption}
              </p>
              <button
                type="button"
                onClick={() => setIsZoomOpen(false)}
                aria-label="關閉圖解檢視"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#525C58] hover:text-[#161B19] hover:bg-[#F3F2EE] rounded-lg transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <div className="bg-[#FAF9F6] p-3 sm:p-5 overflow-y-auto flex justify-center">
              <SafeImage
                src={src}
                alt={alt}
                className={`w-full ${lightboxMaxWidthClass} h-auto object-contain rounded-lg`}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
