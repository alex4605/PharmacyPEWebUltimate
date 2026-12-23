import { useState } from 'react';
import { Eye, EyeOff, X } from 'lucide-react';
import type {
  KioskSlideshowSettings,
  ResolvedKioskSlide,
} from '../../types/kioskMedia';
import { useModalOverlay } from '../../hooks/useModalOverlay';
import {
  clearAllCustomSlides,
  deleteCustomSlide,
  formatBytes,
  reorderCustomSlides,
} from '../../utils/kioskMediaStore';
import { MediaImportPanel } from './MediaImportPanel';
import { CustomSlideRow } from './CustomSlideRow';

interface KioskMediaManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: KioskSlideshowSettings;
  customSlides: ResolvedKioskSlide[];
  builtinSlides: ResolvedKioskSlide[];
  activeFirstAidSlideId?: string | null;
  totalCustomBytes: number;
  onUpdateSettings: (patch: Partial<KioskSlideshowSettings>) => void;
  onToggleBuiltinSlide: (builtinId: string) => void;
}

const DURATION_OPTIONS = [15, 30, 45, 60, 75, 90, 120, 180] as const;

export function KioskMediaManagerModal({
  isOpen,
  onClose,
  settings,
  customSlides,
  builtinSlides,
  activeFirstAidSlideId = null,
  totalCustomBytes,
  onUpdateSettings,
  onToggleBuiltinSlide,
}: KioskMediaManagerModalProps) {
  useModalOverlay(isOpen, onClose);

  const [notice, setNotice] = useState<string | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  if (!isOpen) return null;

  const handleMoveSlide = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= customSlides.length) return;
    const ids = customSlides.map((slide) => slide.id);
    const [moved] = ids.splice(index, 1);
    ids.splice(target, 0, moved);
    await reorderCustomSlides(ids);
  };

  const handleDeleteSlide = async (id: string) => {
    await deleteCustomSlide(id);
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

  const defaultDurationOptions = DURATION_OPTIONS.includes(
    settings.defaultDurationSec as (typeof DURATION_OPTIONS)[number]
  )
    ? DURATION_OPTIONS
    : [...DURATION_OPTIONS, settings.defaultDurationSec].sort((a, b) => a - b);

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
          <MediaImportPanel
            defaultDurationSec={settings.defaultDurationSec}
            onNotice={setNotice}
            onErrors={setErrors}
          />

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
                aria-pressed={settings.shuffleSlides}
                onClick={() =>
                  onUpdateSettings({
                    shuffleSlides: !settings.shuffleSlides,
                  })
                }
                className={`min-h-[48px] px-3.5 py-2.5 rounded-lg border text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                  settings.shuffleSlides
                    ? 'bg-[#EDF5F1] border-[#14533C]/45 text-[#14533C]'
                    : 'bg-[#FAF9F6] border-[#E6E4DE] text-[#525C58]'
                }`}
              >
                <span className="text-xs sm:text-sm font-semibold">隨機輪播圖卡</span>
                <span className="text-xs font-mono font-semibold">
                  {settings.shuffleSlides ? '開啟' : '順序'}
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
                  {defaultDurationOptions.map((sec) => (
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
                {customSlides.map((slide, index) => (
                  <CustomSlideRow
                    key={slide.id}
                    slide={slide}
                    index={index}
                    total={customSlides.length}
                    durationOptions={DURATION_OPTIONS}
                    onMove={(idx, dir) => void handleMoveSlide(idx, dir)}
                    onDelete={(id) => void handleDeleteSlide(id)}
                  />
                ))}
              </div>
            )}
          </section>

          {/* 4. Built-in Default Clinic Slides (Pharmacy Permanent + First-Aid Rotating Pool) */}
          <section className="space-y-4">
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

            {(
              [
                {
                  key: 'welcome',
                  heading: '高頻迎賓提醒',
                  note: '每播 2 組衛教自動輪流穿插 1 張，領藥候診幾乎必看',
                  items: builtinSlides.filter((s) => s.topicGroup === 'welcome'),
                },
                {
                  key: 'pharmacy',
                  heading: '藥學常駐輪播',
                  note: '每輪固定播放，讓民眾多數時間聚焦藥品與門診衛教',
                  items: builtinSlides.filter((s) => s.topicGroup === 'pharmacy'),
                },
                {
                  key: 'first-aid',
                  heading: '急救專題輪播庫',
                  note: '每輪自動輪流穿插 1 則上看板，並全數列於候藥「急救專題」區',
                  items: builtinSlides.filter((s) => s.topicGroup === 'first-aid'),
                },
              ] as const
            ).map((group) => (
              <div key={group.key} className="space-y-2">
                <div className="flex flex-wrap items-baseline justify-between gap-1">
                  <p className="text-xs sm:text-sm font-semibold text-[#14533C]">
                    {group.heading}（{group.items.length}）
                  </p>
                  <p className="text-xs text-[#707A75]">{group.note}</p>
                </div>

                <div className="divide-y divide-[#E6E4DE] bg-white border border-[#E6E4DE] rounded-xl overflow-hidden">
                  {group.items.map((slide) => {
                    const isIndividuallyHidden = settings.hiddenBuiltinIds.includes(
                      slide.id
                    );
                    const isCurrentSpotlight =
                      group.key === 'first-aid' &&
                      slide.id === activeFirstAidSlideId &&
                      settings.showBuiltinSlides &&
                      !isIndividuallyHidden;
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
                            {isCurrentSpotlight ? ' · 本輪輪播中' : ''}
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
                              <span>
                                {group.key === 'first-aid'
                                  ? '納入輪替'
                                  : group.key === 'welcome'
                                    ? '高頻插播'
                                    : '輪播中'}
                              </span>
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
              </div>
            ))}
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
