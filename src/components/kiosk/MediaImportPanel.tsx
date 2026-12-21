import { useRef, useState } from 'react';
import { Link2, Upload } from 'lucide-react';
import {
  addMediaUrlSlide,
  importMediaFiles,
} from '../../utils/kioskMediaStore';

interface MediaImportPanelProps {
  defaultDurationSec: number;
  onNotice: (message: string | null) => void;
  onErrors: (errors: string[]) => void;
}

/**
 * 輪播媒體匯入面板：支援本機多檔拖曳／選檔匯入（存於 IndexedDB）與外部網址直連匯入。
 */
export function MediaImportPanel({
  defaultDurationSec,
  onNotice,
  onErrors,
}: MediaImportPanelProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importMode, setImportMode] = useState<'file' | 'url'>('file');
  const [isDragging, setIsDragging] = useState(false);
  const [isImporting, setIsImporting] = useState(false);

  const [urlValue, setUrlValue] = useState('');
  const [urlKind, setUrlKind] = useState<'image' | 'video'>('image');
  const [urlTitle, setUrlTitle] = useState('');
  const [urlSubtitle, setUrlSubtitle] = useState('');

  const handleFilesSelected = async (files: FileList | File[] | null) => {
    if (!files || files.length === 0) return;
    setIsImporting(true);
    onNotice(null);
    onErrors([]);

    const result = await importMediaFiles(files, defaultDurationSec);
    setIsImporting(false);

    if (result.added.length > 0) {
      onNotice(
        `已成功匯入 ${result.added.length} 則衛教媒體，將優先於平板頂部輪播。`
      );
    }
    if (result.errors.length > 0) {
      onErrors(result.errors);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleUrlSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    onNotice(null);
    onErrors([]);

    const result = await addMediaUrlSlide({
      url: urlValue,
      kind: urlKind,
      title: urlTitle,
      subtitle: urlSubtitle,
      durationSec: defaultDurationSec,
      fit: 'contain',
    });

    if (result.error) {
      onErrors([result.error]);
      return;
    }

    setUrlValue('');
    setUrlTitle('');
    setUrlSubtitle('');
    onNotice('已將外部連結加入輪播清單。');
  };

  return (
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
    </section>
  );
}
