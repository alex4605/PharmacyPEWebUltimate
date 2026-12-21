import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Eye,
  EyeOff,
  Film,
  Image as ImageIcon,
  Trash2,
} from 'lucide-react';
import type {
  KioskSlideFit,
  ResolvedKioskSlide,
} from '../../types/kioskMedia';
import {
  formatBytes,
  updateCustomSlide,
} from '../../utils/kioskMediaStore';

interface CustomSlideRowProps {
  slide: ResolvedKioskSlide;
  index: number;
  total: number;
  durationOptions: readonly number[];
  onMove: (index: number, direction: -1 | 1) => void;
  onDelete: (id: string) => void;
}

/**
 * 單筆自訂匯入媒體的清單列元件：獨立維護文字草稿與刪除確認狀態，避免影響其餘清單列重繪。
 */
export function CustomSlideRow({
  slide,
  index,
  total,
  durationOptions,
  onMove,
  onDelete,
}: CustomSlideRowProps) {
  const [titleDraft, setTitleDraft] = useState(slide.title);
  const [subtitleDraft, setSubtitleDraft] = useState(slide.subtitle);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);

  useEffect(() => {
    setTitleDraft(slide.title);
    setSubtitleDraft(slide.subtitle);
  }, [slide.title, slide.subtitle]);

  const hasUnsavedText =
    titleDraft !== slide.title || subtitleDraft !== slide.subtitle;

  const availableDurations = durationOptions.includes(slide.durationSec)
    ? durationOptions
    : [...durationOptions, slide.durationSec].sort((a, b) => a - b);

  const commitTextEdits = async () => {
    const trimmedTitle = titleDraft.trim() || slide.title;
    const trimmedSubtitle = subtitleDraft.trim();
    if (trimmedTitle !== slide.title || trimmedSubtitle !== slide.subtitle) {
      await updateCustomSlide(slide.id, {
        title: trimmedTitle,
        subtitle: trimmedSubtitle,
      });
    } else {
      setTitleDraft(slide.title);
      setSubtitleDraft(slide.subtitle);
    }
  };

  return (
    <div
      className={`bg-white border border-[#E6E4DE] rounded-xl p-3.5 sm:p-4 flex flex-col sm:flex-row gap-4 ${
        slide.enabled ? '' : 'opacity-65'
      }`}
    >
      {/* Thumbnail Preview */}
      <div className="w-full sm:w-36 aspect-[16/10] rounded-lg bg-[#141A18] overflow-hidden shrink-0 flex items-center justify-center">
        {slide.kind === 'video' && slide.mediaSrc ? (
          <video
            src={slide.mediaSrc}
            muted
            playsInline
            preload="metadata"
            className="w-full h-full object-contain"
          />
        ) : slide.mediaSrc ? (
          <img
            src={slide.mediaSrc}
            alt={slide.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain"
          />
        ) : (
          <ImageIcon className="w-6 h-6 text-white/50" aria-hidden="true" />
        )}
      </div>

      {/* Editable Metadata & Controls */}
      <div className="flex-1 min-w-0 space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#525C58]">
          <span className="inline-flex items-center gap-1.5 font-medium">
            {slide.kind === 'video' ? (
              <Film className="w-3.5 h-3.5 text-[#14533C]" aria-hidden="true" />
            ) : (
              <ImageIcon className="w-3.5 h-3.5 text-[#14533C]" aria-hidden="true" />
            )}
            <span>{slide.kind === 'video' ? '短片（播畢切換）' : '圖片'}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {formatBytes(slide.fileSize)}
            </span>
            {!slide.enabled && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#92400E]">已隱藏</span>
              </>
            )}
          </span>

          {/* Order & Visibility Actions */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={index === 0}
              onClick={() => onMove(index, -1)}
              aria-label="往上移動順序"
              className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-lg border border-[#E6E4DE] text-[#525C58] hover:text-[#161B19] disabled:opacity-35 cursor-pointer"
            >
              <ArrowUp className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              disabled={index === total - 1}
              onClick={() => onMove(index, 1)}
              aria-label="往下移動順序"
              className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-lg border border-[#E6E4DE] text-[#525C58] hover:text-[#161B19] disabled:opacity-35 cursor-pointer"
            >
              <ArrowDown className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() =>
                void updateCustomSlide(slide.id, { enabled: !slide.enabled })
              }
              aria-label={slide.enabled ? '暫時隱藏此張' : '恢復顯示此張'}
              className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-lg border border-[#E6E4DE] text-[#525C58] hover:text-[#14533C] cursor-pointer"
            >
              {slide.enabled ? (
                <Eye className="w-4 h-4" aria-hidden="true" />
              ) : (
                <EyeOff className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <input
            type="text"
            aria-label="幻燈片標題"
            value={titleDraft}
            onChange={(e) => setTitleDraft(e.target.value)}
            onBlur={() => void commitTextEdits()}
            className="min-h-[40px] px-2.5 py-1.5 text-sm font-medium bg-[#FAF9F6] border border-[#E6E4DE] rounded-lg focus:outline-none focus:border-[#14533C]"
          />
          <input
            type="text"
            aria-label="幻燈片副標說明"
            value={subtitleDraft}
            placeholder="補充說明（選填）"
            onChange={(e) => setSubtitleDraft(e.target.value)}
            onBlur={() => void commitTextEdits()}
            className="min-h-[40px] px-2.5 py-1.5 text-sm bg-[#FAF9F6] border border-[#E6E4DE] rounded-lg focus:outline-none focus:border-[#14533C]"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-2">
            {slide.kind === 'image' && (
              <label className="inline-flex items-center gap-1.5 text-xs text-[#525C58] bg-[#FAF9F6] border border-[#E6E4DE] rounded-lg px-2.5 min-h-[38px]">
                <span>停留</span>
                <select
                  value={slide.durationSec}
                  onChange={(e) =>
                    void updateCustomSlide(slide.id, {
                      durationSec: Number(e.target.value),
                    })
                  }
                  className="font-mono font-semibold text-[#14533C] bg-transparent focus:outline-none cursor-pointer"
                >
                  {availableDurations.map((sec) => (
                    <option key={sec} value={sec}>
                      {sec} 秒
                    </option>
                  ))}
                </select>
              </label>
            )}

            <button
              type="button"
              onClick={() => {
                const nextFit: KioskSlideFit =
                  slide.fit === 'contain' ? 'cover' : 'contain';
                void updateCustomSlide(slide.id, { fit: nextFit });
              }}
              className="min-h-[38px] px-2.5 text-xs font-medium text-[#525C58] bg-[#FAF9F6] border border-[#E6E4DE] rounded-lg hover:border-[#14533C] transition-colors cursor-pointer"
            >
              畫面：{slide.fit === 'contain' ? '完整不裁切' : '填滿裁切'}
            </button>

            {hasUnsavedText && (
              <button
                type="button"
                onClick={() => void commitTextEdits()}
                className="min-h-[38px] inline-flex items-center gap-1 px-2.5 text-xs font-semibold bg-[#14533C] text-white rounded-lg cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                <span>套用文字</span>
              </button>
            )}
          </div>

          {isConfirmingDelete ? (
            <div className="inline-flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => onDelete(slide.id)}
                className="min-h-[38px] px-2.5 text-xs font-semibold bg-[#991B1B] text-white rounded-lg cursor-pointer"
              >
                確認刪除
              </button>
              <button
                type="button"
                onClick={() => setIsConfirmingDelete(false)}
                className="min-h-[38px] px-2.5 text-xs font-medium bg-white border border-[#E6E4DE] text-[#525C58] rounded-lg cursor-pointer"
              >
                取消
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setIsConfirmingDelete(true)}
              className="min-h-[38px] inline-flex items-center gap-1 px-2.5 text-xs font-medium text-[#991B1B] hover:bg-[#FEF2F2] rounded-lg transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>刪除</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
