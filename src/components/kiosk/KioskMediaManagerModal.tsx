import { useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Eye,
  EyeOff,
  Film,
  Image as ImageIcon,
  Link2,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type {
  KioskSlideFit,
  KioskSlideshowSettings,
  ResolvedKioskSlide,
} from '../../types/kioskMedia';
import { useModalOverlay } from '../../hooks/useModalOverlay';
import {
  addMediaUrlSlide,
  clearAllCustomSlides,
  deleteCustomSlide,
  formatBytes,
  importMediaFiles,
  reorderCustomSlides,
  updateCustomSlide,
} from '../../utils/kioskMediaStore';

interface KioskMediaManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: KioskSlideshowSettings;
  customSlides: ResolvedKioskSlide[];
  builtinSlides: ResolvedKioskSlide[];
  totalCustomBytes: number;
  onUpdateSettings: (patch: Partial<KioskSlideshowSettings>) => void;
  onToggleBuiltinSlide: (builtinId: string) => void;
}

const DURATION_OPTIONS = [8, 12, 15, 20, 25, 30, 45] as const;

export function KioskMediaManagerModal({
  isOpen,
  onClose,
  settings,
  customSlides,
  builtinSlides,
  totalCustomBytes,
  onUpdateSettings,
  onToggleBuiltinSlide,
}: KioskMediaManagerModalProps) {
  useModalOverlay(isOpen, onClose);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importMode, setImportMode] = useState<'file' | 'url'>('file');
  const [isDragging, setIsDragging] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [errors, setErrors] = useState<string[]>([]);

  // URL import form state
  const [urlValue, setUrlValue] = useState('');
  const [urlKind, setUrlKind] = useState<'image' | 'video'>('image');
  const [urlTitle, setUrlTitle] = useState('');
  const [urlSubtitle, setUrlSubtitle] = useState('');

  // Inline confirm delete state (avoids window.confirm)
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  // Local draft titles/subtitles so typing doesn't spam IndexedDB on every keystroke
  const [draftEdits, setDraftEdits] = useState<
    Record<string, { title: string; subtitle: string }>
  >({});

  if (!isOpen) return null;

  const handleFilesSelected = async (files: FileList | File[] | null) => {
    if (!files || files.length === 0) return;
    setIsImporting(true);
    setNotice(null);
    setErrors([]);

    const result = await importMediaFiles(files, settings.defaultDurationSec);
    setIsImporting(false);

    if (result.added.length > 0) {
      setNotice(
        `已成功匯入 ${result.added.length} 則衛教媒體，將優先於平板頂部輪播。`
      );
    }
    if (result.errors.length > 0) {
      setErrors(result.errors);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleUrlSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    setErrors([]);

    const result = await addMediaUrlSlide({
      url: urlValue,
      kind: urlKind,
      title: urlTitle,
      subtitle: urlSubtitle,
      durationSec: settings.defaultDurationSec,
      fit: 'contain',
    });

    if (result.error) {
      setErrors([result.error]);
      return;
    }

    setUrlValue('');
    setUrlTitle('');
    setUrlSubtitle('');
    setNotice('已將外部連結加入輪播清單。');
  };

  const handleMoveSlide = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= customSlides.length) return;
    const ids = customSlides.map((slide) => slide.id);
    const [moved] = ids.splice(index, 1);
    ids.splice(target, 0, moved);
    await reorderCustomSlides(ids);
  };

  const handleSaveTextDraft = async (slide: ResolvedKioskSlide) => {
    const draft = draftEdits[slide.id];
    if (!draft) return;
    const trimmedTitle = draft.title.trim() || slide.title;
    const trimmedSubtitle = draft.subtitle.trim();
    if (trimmedTitle !== slide.title || trimmedSubtitle !== slide.subtitle) {
      await updateCustomSlide(slide.id, {
        title: trimmedTitle,
        subtitle: trimmedSubtitle,
      });
    }
    setDraftEdits((prev) => {
      const next = { ...prev };
      delete next[slide.id];
      return next;
    });
  };

  const handleDeleteSlide = async (id: string) => {
    await deleteCustomSlide(id);
    setPendingDeleteId(null);
    setNotice('已刪除該則輪播媒體。');
  };

  const handleClearAll = async () => {
    await clearAllCustomSlides();
    setConfirmClearAll(false);
    setNotice('已清除所有自訂匯入媒體。');
  };

  const activeTotalCount =
    customSlides.filter((s) => s.enabled).length +
    builtinSlides.filter((s) => s.enabled).length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#161B19]/65 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="kiosk-media-manager-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-3xl max-h-[92dvh] bg-[#F8F7F4] border border-[#E6E4DE] rounded-2xl overflow-hidden shadow-2xl flex flex-col">
        {/* Modal Header */}
        <div className="px-5 sm:px-6 py-4 bg-white border-b border-[#E6E4DE] flex items-start justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <h2
              id="kiosk-media-manager-title"
              className="font-serif text-xl sm:text-2xl font-semibold text-[#161B19]"
            >
              平板輪播媒體管理
            </h2>
            <p className="text-xs sm:text-sm text-[#525C58] mt-1 tabular-nums">
              目前啟用 {activeTotalCount} 則輪播 · 已匯入 {customSlides.length} 則本機媒體
              {totalCustomBytes > 0 ? `（約 ${formatBytes(totalCustomBytes)}）` : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉媒體管理視窗"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-lg text-[#525C58] hover:text-[#161B19] hover:bg-[#F3F2EE] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          {/* 1. Media Import Zone */}
          <section className="bg-white border border-[#E6E4DE] rounded-xl p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-serif text-base sm:text-lg font-semibold text-[#161B19]">
                  匯入衛教圖片或短片
                </h3>
                <p className="text-xs sm:text-sm text-[#525C58] mt-0.5">
                  本機檔案會儲存於此平板瀏覽器資料庫，離線也能順暢輪播。
                </p>
              </div>
              <div
                className="inline-flex items-center gap-1 p-1 bg-[#F3F2EE] rounded-lg"
                role="tablist"
                aria-label="匯入來源切換"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={importMode === 'file'}
                  onClick={() => setImportMode('file')}
                  className={`min-h-[38px] px-3 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    importMode === 'file'
                      ? 'bg-white text-[#161B19] shadow-xs'
                      : 'text-[#525C58] hover:text-[#161B19]'
                  }`}
                >
                  從本機匯入
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={importMode === 'url'}
                  onClick={() => setImportMode('url')}
                  className={`min-h-[38px] px-3 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    importMode === 'url'
                      ? 'bg-white text-[#161B19] shadow-xs'
                      : 'text-[#525C58] hover:text-[#161B19]'
                  }`}
                >
                  媒體網址連結
                </button>
              </div>
            </div>

            {importMode === 'file' ? (
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragging(false);
                  void handleFilesSelected(e.dataTransfer.files);
                }}
                className={`rounded-xl border-2 border-dashed p-5 sm:p-6 text-center transition-colors ${
                  isDragging
                    ? 'border-[#14533C] bg-[#EDF5F1]'
                    : 'border-[#D5D2C9] bg-[#FAF9F6]'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept="image/*,video/mp4,video/webm,video/quicktime,video/*"
                  onChange={(e) => void handleFilesSelected(e.target.files)}
                  className="sr-only"
                  id="kiosk-media-file-input"
                />
                <div className="flex flex-col items-center gap-2.5">
                  <span className="w-11 h-11 rounded-xl bg-[#EDF5F1] text-[#14533C] flex items-center justify-center">
                    <Upload className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <div className="space-y-1">
                    <p className="text-sm sm:text-base font-semibold text-[#161B19]">
                      {isImporting
                        ? '正在匯入並儲存至平板空間⋯⋯'
                        : '點此挑選多張衛教圖卡或短片，或直接拖曳到此處'}
                    </p>
                    <p className="text-xs text-[#525C58]">
                      支援 JPG / PNG / WebP（單檔 20 MB 內）與 MP4 / WebM / MOV 短片（單檔 120 MB 內）
                    </p>
                  </div>
                  <label
                    htmlFor="kiosk-media-file-input"
                    className="mt-1 min-h-[46px] inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-[#14533C] text-white rounded-lg hover:bg-[#0F3F2D] transition-colors cursor-pointer"
                  >
                    <Upload className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>選擇圖片 / 短片檔案</span>
                  </label>
                </div>
              </div>
            ) : (
              <form onSubmit={(e) => void handleUrlSubmit(e)} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="kiosk-media-url"
                      className="block text-xs font-medium text-[#525C58] mb-1"
                    >
                      圖片或 MP4 影片直連網址（https://）
                    </label>
                    <input
                      id="kiosk-media-url"
                      type="url"
                      required
                      value={urlValue}
                      onChange={(e) => setUrlValue(e.target.value)}
                      placeholder="https://example.com/clinic-poster.jpg"
                      className="w-full min-h-[44px] px-3 py-2 text-sm bg-[#FAF9F6] border border-[#D5D2C9] rounded-lg focus:outline-none focus:border-[#14533C]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="kiosk-media-kind"
                      className="block text-xs font-medium text-[#525C58] mb-1"
                    >
                      媒體類型
                    </label>
                    <select
                      id="kiosk-media-kind"
                      value={urlKind}
                      onChange={(e) =>
                        setUrlKind(e.target.value as 'image' | 'video')
                      }
                      className="w-full min-h-[44px] px-3 py-2 text-sm bg-[#FAF9F6] border border-[#D5D2C9] rounded-lg focus:outline-none focus:border-[#14533C]"
                    >
                      <option value="image">衛教圖片</option>
                      <option value="video">衛教短片</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="kiosk-media-title"
                      className="block text-xs font-medium text-[#525C58] mb-1"
                    >
                      顯示標題
                    </label>
                    <input
                      id="kiosk-media-title"
                      type="text"
                      value={urlTitle}
                      onChange={(e) => setUrlTitle(e.target.value)}
                      placeholder="例如：本季流感疫苗施打公告"
                      className="w-full min-h-[44px] px-3 py-2 text-sm bg-[#FAF9F6] border border-[#D5D2C9] rounded-lg focus:outline-none focus:border-[#14533C]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="kiosk-media-subtitle"
                      className="block text-xs font-medium text-[#525C58] mb-1"
                    >
                      簡短說明（選填）
                    </label>
                    <input
                      id="kiosk-media-subtitle"
                      type="text"
                      value={urlSubtitle}
                      onChange={(e) => setUrlSubtitle(e.target.value)}
                      placeholder="例如：符合公費資格請洽櫃檯登記"
                      className="w-full min-h-[44px] px-3 py-2 text-sm bg-[#FAF9F6] border border-[#D5D2C9] rounded-lg focus:outline-none focus:border-[#14533C]"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold bg-[#14533C] text-white rounded-lg hover:bg-[#0F3F2D] transition-colors cursor-pointer"
                  >
                    <Link2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>加入輪播清單</span>
                  </button>
                </div>
              </form>
            )}

            {notice && (
              <p
                role="status"
                className="text-xs sm:text-sm font-medium text-[#14533C] bg-[#EDF5F1] px-3.5 py-2.5 rounded-lg"
              >
                {notice}
              </p>
            )}

            {errors.length > 0 && (
              <div
                role="alert"
                className="text-xs sm:text-sm text-[#991B1B] bg-[#FEF2F2] px-3.5 py-2.5 rounded-lg space-y-1"
              >
                {errors.map((err) => (
                  <p key={err}>{err}</p>
                ))}
              </div>
            )}
          </section>

          {/* 2. Global Slideshow Behavior Settings */}
          <section className="bg-white border border-[#E6E4DE] rounded-xl p-4 sm:p-5 space-y-3.5">
            <h3 className="font-serif text-base sm:text-lg font-semibold text-[#161B19]">
              輪播播放設定
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                aria-pressed={settings.autoPlay}
                onClick={() => onUpdateSettings({ autoPlay: !settings.autoPlay })}
                className={`min-h-[48px] px-3.5 py-2.5 rounded-lg border text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                  settings.autoPlay
                    ? 'bg-[#EDF5F1] border-[#14533C]/45 text-[#14533C]'
                    : 'bg-[#FAF9F6] border-[#E6E4DE] text-[#525C58]'
                }`}
              >
                <span className="text-xs sm:text-sm font-semibold">自動輪播</span>
                <span className="text-xs font-mono font-semibold">
                  {settings.autoPlay ? '開啟' : '暫停'}
                </span>
              </button>

              <button
                type="button"
                aria-pressed={settings.autoFullPageOnIdle}
                onClick={() =>
                  onUpdateSettings({
                    autoFullPageOnIdle: !settings.autoFullPageOnIdle,
                  })
                }
                className={`min-h-[48px] px-3.5 py-2.5 rounded-lg border text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                  settings.autoFullPageOnIdle
                    ? 'bg-[#EDF5F1] border-[#14533C]/45 text-[#14533C]'
                    : 'bg-[#FAF9F6] border-[#E6E4DE] text-[#525C58]'
                }`}
              >
                <span className="text-xs sm:text-sm font-semibold">
                  閒置 45 秒自動全螢幕
                </span>
                <span className="text-xs font-mono font-semibold">
                  {settings.autoFullPageOnIdle ? '開啟' : '關閉'}
                </span>
              </button>

              <button
                type="button"
                aria-pressed={settings.showBuiltinSlides}
                onClick={() =>
                  onUpdateSettings({
                    showBuiltinSlides: !settings.showBuiltinSlides,
                  })
                }
                className={`min-h-[48px] px-3.5 py-2.5 rounded-lg border text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                  settings.showBuiltinSlides
                    ? 'bg-[#EDF5F1] border-[#14533C]/45 text-[#14533C]'
                    : 'bg-[#FAF9F6] border-[#E6E4DE] text-[#525C58]'
                }`}
              >
                <span className="text-xs sm:text-sm font-semibold">內建門診圖卡</span>
                <span className="text-xs font-mono font-semibold">
                  {settings.showBuiltinSlides ? '顯示' : '僅播自訂'}
                </span>
              </button>

              <label className="min-h-[48px] px-3.5 py-2 rounded-lg border border-[#E6E4DE] bg-[#FAF9F6] flex items-center justify-between gap-2">
                <span className="text-xs sm:text-sm font-semibold text-[#161B19] whitespace-nowrap">
                  新圖預設秒數
                </span>
                <select
                  value={settings.defaultDurationSec}
                  onChange={(e) =>
                    onUpdateSettings({
                      defaultDurationSec: Number(e.target.value),
                    })
                  }
                  className="text-xs sm:text-sm font-mono font-semibold text-[#14533C] bg-transparent focus:outline-none cursor-pointer"
                >
                  {DURATION_OPTIONS.map((sec) => (
                    <option key={sec} value={sec}>
                      {sec} 秒
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </section>

          {/* 3. Custom Imported Media Playlist */}
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-serif text-base sm:text-lg font-semibold text-[#161B19]">
                已匯入的診所媒體（{customSlides.length}）
              </h3>
              {customSlides.length > 0 && (
                <div>
                  {confirmClearAll ? (
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleClearAll()}
                        className="min-h-[38px] px-3 py-1.5 text-xs font-semibold bg-[#991B1B] text-white rounded-lg cursor-pointer"
                      >
                        確認全部清空
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmClearAll(false)}
                        className="min-h-[38px] px-3 py-1.5 text-xs font-medium bg-white border border-[#E6E4DE] text-[#525C58] rounded-lg cursor-pointer"
                      >
                        取消
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmClearAll(true)}
                      className="min-h-[38px] px-2.5 py-1.5 text-xs font-medium text-[#991B1B] hover:bg-[#FEF2F2] rounded-lg transition-colors cursor-pointer"
                    >
                      清空全部自訂媒體
                    </button>
                  )}
                </div>
              )}
            </div>

            {customSlides.length === 0 ? (
              <div className="bg-white border border-[#E6E4DE] rounded-xl p-5 text-sm text-[#525C58]">
                尚未匯入自訂圖片或短片。匯入後的衛教海報與影片會排在內建圖卡之前自動輪播。
              </div>
            ) : (
              <div className="space-y-3">
                {customSlides.map((slide, index) => {
                  const draft = draftEdits[slide.id] ?? {
                    title: slide.title,
                    subtitle: slide.subtitle,
                  };
                  const hasUnsavedText =
                    draft.title !== slide.title || draft.subtitle !== slide.subtitle;

                  return (
                    <div
                      key={slide.id}
                      className={`bg-white border rounded-xl p-3.5 sm:p-4 flex flex-col sm:flex-row gap-4 ${
                        slide.enabled
                          ? 'border-[#E6E4DE]'
                          : 'border-[#E6E4DE] opacity-65'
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
                          <ImageIcon
                            className="w-6 h-6 text-white/50"
                            aria-hidden="true"
                          />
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
                              onClick={() => void handleMoveSlide(index, -1)}
                              aria-label="往上移動順序"
                              className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-lg border border-[#E6E4DE] text-[#525C58] hover:text-[#161B19] disabled:opacity-35 cursor-pointer"
                            >
                              <ArrowUp className="w-4 h-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              disabled={index === customSlides.length - 1}
                              onClick={() => void handleMoveSlide(index, 1)}
                              aria-label="往下移動順序"
                              className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-lg border border-[#E6E4DE] text-[#525C58] hover:text-[#161B19] disabled:opacity-35 cursor-pointer"
                            >
                              <ArrowDown className="w-4 h-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                void updateCustomSlide(slide.id, {
                                  enabled: !slide.enabled,
                                })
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
                            value={draft.title}
                            onChange={(e) =>
                              setDraftEdits((prev) => ({
                                ...prev,
                                [slide.id]: {
                                  title: e.target.value,
                                  subtitle: draft.subtitle,
                                },
                              }))
                            }
                            onBlur={() => void handleSaveTextDraft(slide)}
                            className="min-h-[40px] px-2.5 py-1.5 text-sm font-medium bg-[#FAF9F6] border border-[#E6E4DE] rounded-lg focus:outline-none focus:border-[#14533C]"
                          />
                          <input
                            type="text"
                            aria-label="幻燈片副標說明"
                            value={draft.subtitle}
                            placeholder="補充說明（選填）"
                            onChange={(e) =>
                              setDraftEdits((prev) => ({
                                ...prev,
                                [slide.id]: {
                                  title: draft.title,
                                  subtitle: e.target.value,
                                },
                              }))
                            }
                            onBlur={() => void handleSaveTextDraft(slide)}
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
                                  {DURATION_OPTIONS.map((sec) => (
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
                                onClick={() => void handleSaveTextDraft(slide)}
                                className="min-h-[38px] inline-flex items-center gap-1 px-2.5 text-xs font-semibold bg-[#14533C] text-white rounded-lg cursor-pointer"
                              >
                                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>套用文字</span>
                              </button>
                            )}
                          </div>

                          {pendingDeleteId === slide.id ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => void handleDeleteSlide(slide.id)}
                                className="min-h-[38px] px-2.5 text-xs font-semibold bg-[#991B1B] text-white rounded-lg cursor-pointer"
                              >
                                確認刪除
                              </button>
                              <button
                                type="button"
                                onClick={() => setPendingDeleteId(null)}
                                className="min-h-[38px] px-2.5 text-xs font-medium bg-white border border-[#E6E4DE] text-[#525C58] rounded-lg cursor-pointer"
                              >
                                取消
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setPendingDeleteId(slide.id)}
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
                })}
              </div>
            )}
          </section>

          {/* 4. Built-in Default Clinic Slides */}
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-serif text-base sm:text-lg font-semibold text-[#161B19]">
                內建門診衛教圖卡（{builtinSlides.length}）
              </h3>
              {!settings.showBuiltinSlides && (
                <span className="text-xs text-[#92400E] font-medium">
                  目前總開關為「僅播自訂」
                </span>
              )}
            </div>

            <div className="divide-y divide-[#E6E4DE] bg-white border border-[#E6E4DE] rounded-xl overflow-hidden">
              {builtinSlides.map((slide) => {
                const isIndividuallyHidden = settings.hiddenBuiltinIds.includes(
                  slide.id
                );
                return (
                  <div
                    key={slide.id}
                    className="px-4 py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#161B19] truncate">
                        {slide.title}
                      </p>
                      <p className="text-xs text-[#525C58] truncate">
                        {slide.categoryLabel} · {slide.durationSec} 秒
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={!settings.showBuiltinSlides}
                      onClick={() => onToggleBuiltinSlide(slide.id)}
                      className={`min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 ${
                        !isIndividuallyHidden && settings.showBuiltinSlides
                          ? 'bg-[#EDF5F1] border-[#14533C]/40 text-[#14533C]'
                          : 'bg-[#FAF9F6] border-[#E6E4DE] text-[#525C58]'
                      }`}
                    >
                      {!isIndividuallyHidden ? (
                        <>
                          <Eye className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>輪播中</span>
                        </>
                      ) : (
                        <>
                          <EyeOff className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>已隱藏</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="px-5 sm:px-6 py-3.5 bg-white border-t border-[#E6E4DE] flex items-center justify-between gap-3 shrink-0">
          <p className="text-xs text-[#525C58]">
            變更會立即套用到平板候藥主畫面。
          </p>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-5 py-2 text-sm font-semibold bg-[#14533C] text-white rounded-lg hover:bg-[#0F3F2D] transition-colors whitespace-nowrap cursor-pointer"
          >
            完成並返回
          </button>
        </div>
      </div>
    </div>
  );
}
