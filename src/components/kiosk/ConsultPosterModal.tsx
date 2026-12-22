import { useState } from 'react';
import { ArrowRight, Image as ImageIcon, X } from 'lucide-react';
import { useModalOverlay } from '../../hooks/useModalOverlay';

export interface PosterViewerItem {
  title: string;
  subtitle: string;
  imageSrc: string;
  imageAlt: string;
  eyebrowLabel?: string;
  actionLabel?: string;
  onAction?: () => void;
}

interface ConsultPosterModalProps {
  poster: PosterViewerItem | null;
  onClose: () => void;
}

/**
 * 全螢幕圖卡檢視視窗（單擊即開、完整不裁切，同時支援櫃檯購買講解圖卡與急救專題圖解）。
 */
export function ConsultPosterModal({ poster, onClose }: ConsultPosterModalProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  useModalOverlay(Boolean(poster), onClose);

  if (!poster) return null;

  const hasError = failedSrc === poster.imageSrc;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0E1311]/92 backdrop-blur-xs flex flex-col justify-between p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="consult-poster-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex items-start justify-between gap-4 text-white">
        <div className="min-w-0">
          <p className="text-xs text-white/75">
            {poster.eyebrowLabel || '櫃檯購買衛教講解圖卡'}
          </p>
          <h2
            id="consult-poster-title"
            className="font-serif text-lg sm:text-xl font-semibold truncate"
          >
            {poster.title}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="min-h-[46px] inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold bg-white/15 hover:bg-white/25 text-white rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <X className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>關閉圖卡</span>
        </button>
      </div>

      <div className="flex-1 min-h-0 flex items-center justify-center my-4">
        {hasError ? (
          <div className="flex flex-col items-center justify-center p-8 rounded-xl bg-[#18211E] text-white/90 text-center max-w-md">
            <ImageIcon className="w-10 h-10 text-white/55 mb-3" aria-hidden="true" />
            <p className="font-serif text-lg font-semibold">{poster.title}</p>
            <p className="text-xs sm:text-sm text-white/75 mt-1">
              圖卡暫時無法載入，請稍後重試。
            </p>
          </div>
        ) : (
          <img
            src={poster.imageSrc}
            alt={poster.imageAlt}
            referrerPolicy="no-referrer"
            onError={() => setFailedSrc(poster.imageSrc)}
            className="max-w-full max-h-full object-contain rounded-xl bg-white"
          />
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-white/80">
        <p className="max-w-2xl">{poster.subtitle}</p>
        <div className="flex items-center gap-3">
          {poster.actionLabel && poster.onAction && (
            <button
              type="button"
              onClick={poster.onAction}
              className="min-h-[42px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold bg-[#14533C] hover:bg-[#19674B] text-white rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>{poster.actionLabel}</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
          )}
          <p className="text-white/60 whitespace-nowrap">點空白處或按「關閉圖卡」返回</p>
        </div>
      </div>
    </div>
  );
}
