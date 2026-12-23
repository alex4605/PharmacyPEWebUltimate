import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BUILTIN_KIOSK_SLIDES } from '../data/kioskDefaultSlides';
import type {
  KioskSlideshowSettings,
  ResolvedKioskSlide,
  StoredCustomSlideRecord,
} from '../types/kioskMedia';
import {
  KIOSK_MEDIA_UPDATED_EVENT,
  listCustomSlides,
  loadSlideshowSettings,
  saveSlideshowSettings,
} from '../utils/kioskMediaStore';
import { buildKioskPlaylist } from '../utils/kioskPlaylist';

export interface UseKioskSlideshowDataResult {
  isLoading: boolean;
  settings: KioskSlideshowSettings;
  customSlides: ResolvedKioskSlide[];
  builtinSlides: ResolvedKioskSlide[];
  firstAidSlides: ResolvedKioskSlide[];
  activeFirstAidSlideId: string | null;
  activeSlides: ResolvedKioskSlide[];
  totalCustomBytes: number;
  refresh: () => Promise<void>;
  updateSettings: (patch: Partial<KioskSlideshowSettings>) => void;
  toggleBuiltinSlide: (builtinId: string) => void;
  advanceFirstAidRotation: () => void;
  selectFirstAidSpotlight: (slideId: string) => void;
}

/**
 * 統一載入並管理自訂媒體（IndexedDB Blob 轉換 Object URL）與內建門診衛教圖卡：
 * - 迎賓提醒（welcome）高頻穿插（開場 1 張，之後每 2 組衛教主題輪流插播 1 張）。
 * - 藥學主題（pharmacy）固定常駐於輪播，確保民眾多數時間聚焦藥品衛教資訊。
 * - 急救專題（first-aid）每輪僅穿插 1 則，並於整輪播畢時自動輪流切換下一則急救專題。
 * - 啟用隨機輪播（shuffleSlides）時，以主題組為單位進行 Fisher–Yates 洗牌並於每輪重新打散。
 */
export function useKioskSlideshowData(): UseKioskSlideshowDataResult {
  const [isLoading, setIsLoading] = useState(true);
  const [settings, setSettings] = useState<KioskSlideshowSettings>(() =>
    loadSlideshowSettings()
  );
  const [rawCustomRecords, setRawCustomRecords] = useState<
    StoredCustomSlideRecord[]
  >([]);
  const [customSlides, setCustomSlides] = useState<ResolvedKioskSlide[]>([]);
  const [firstAidRotationIndex, setFirstAidRotationIndex] = useState(0);
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const activeUrlsRef = useRef<string[]>([]);
  const lastMainUnitHeadIdRef = useRef<string | null>(null);

  const revokeAllocatedUrls = useCallback(() => {
    for (const url of activeUrlsRef.current) {
      URL.revokeObjectURL(url);
    }
    activeUrlsRef.current = [];
  }, []);

  const rebuildCustomSlides = useCallback(
    (records: StoredCustomSlideRecord[]) => {
      const nextUrls: string[] = [];
      const resolved: ResolvedKioskSlide[] = records.map((record) => {
        let mediaSrc = record.url;
        if (record.sourceType === 'file' && record.blob) {
          mediaSrc = URL.createObjectURL(record.blob);
          nextUrls.push(mediaSrc);
        }
        return {
          id: record.id,
          title: record.title,
          subtitle: record.subtitle,
          categoryLabel: record.kind === 'video' ? '診所衛教短片' : '診所衛教圖卡',
          kind: record.kind,
          isBuiltin: false,
          sourceType: record.sourceType,
          mediaSrc,
          mediaAlt: record.title,
          fit: record.fit,
          durationSec: record.durationSec,
          enabled: record.enabled,
          fileSize: record.fileSize,
        };
      });

      const oldUrls = activeUrlsRef.current;
      activeUrlsRef.current = nextUrls;
      setCustomSlides(resolved);

      if (oldUrls.length > 0) {
        window.setTimeout(() => {
          for (const url of oldUrls) {
            URL.revokeObjectURL(url);
          }
        }, 250);
      }
    },
    []
  );

  const refresh = useCallback(async () => {
    setSettings(loadSlideshowSettings());
    const records = await listCustomSlides();
    setRawCustomRecords(records);
    rebuildCustomSlides(records);
    setIsLoading(false);
  }, [rebuildCustomSlides]);

  useEffect(() => {
    void refresh();
    const handleUpdated = () => {
      void refresh();
    };
    window.addEventListener(KIOSK_MEDIA_UPDATED_EVENT, handleUpdated);
    return () => {
      window.removeEventListener(KIOSK_MEDIA_UPDATED_EVENT, handleUpdated);
      revokeAllocatedUrls();
    };
  }, [refresh, revokeAllocatedUrls]);

  const updateSettings = useCallback(
    (patch: Partial<KioskSlideshowSettings>) => {
      const current = loadSlideshowSettings();
      const next: KioskSlideshowSettings = {
        ...current,
        ...patch,
      };
      saveSlideshowSettings(next);
      setSettings(next);
      if (patch.shuffleSlides === true) {
        setShuffleSeed((prev) => prev + 1);
      }
    },
    []
  );

  const toggleBuiltinSlide = useCallback((builtinId: string) => {
    const current = loadSlideshowSettings();
    const hiddenSet = new Set(current.hiddenBuiltinIds);
    if (hiddenSet.has(builtinId)) {
      hiddenSet.delete(builtinId);
    } else {
      hiddenSet.add(builtinId);
    }
    const next: KioskSlideshowSettings = {
      ...current,
      hiddenBuiltinIds: Array.from(hiddenSet),
    };
    saveSlideshowSettings(next);
    setSettings(next);
  }, []);

  const builtinSlides = useMemo<ResolvedKioskSlide[]>(() => {
    const hiddenSet = new Set(settings.hiddenBuiltinIds);
    return BUILTIN_KIOSK_SLIDES.map((item) => ({
      id: item.id,
      title: item.title,
      subtitle: item.subtitle,
      categoryLabel: item.categoryLabel,
      topicGroup: item.topicGroup,
      shortCues: item.shortCues,
      kind: item.kind,
      isBuiltin: true,
      sourceType: 'builtin',
      mediaSrc: item.mediaSrc,
      mediaAlt: item.mediaAlt,
      quizHook: item.quizHook,
      fit: item.fit,
      durationSec: item.durationSec,
      enabled: settings.showBuiltinSlides && !hiddenSet.has(item.id),
      fileSize: 0,
      actionLabel: item.actionLabel,
      actionTarget: item.actionTarget,
    }));
  }, [settings.hiddenBuiltinIds, settings.showBuiltinSlides]);

  const firstAidSlides = useMemo<ResolvedKioskSlide[]>(
    () => builtinSlides.filter((slide) => slide.topicGroup === 'first-aid'),
    [builtinSlides]
  );

  const enabledFirstAidSlides = useMemo<ResolvedKioskSlide[]>(
    () => firstAidSlides.filter((slide) => slide.enabled),
    [firstAidSlides]
  );

  const activeFirstAidSlide = useMemo<ResolvedKioskSlide | null>(() => {
    if (enabledFirstAidSlides.length === 0) return null;
    const picked =
      enabledFirstAidSlides[firstAidRotationIndex % enabledFirstAidSlides.length];
    return {
      ...picked,
      categoryLabel: '急救專題 · 輪流精選',
    };
  }, [enabledFirstAidSlides, firstAidRotationIndex]);

  const advanceFirstAidRotation = useCallback(() => {
    setFirstAidRotationIndex((prev) =>
      enabledFirstAidSlides.length > 1
        ? (prev + 1) % enabledFirstAidSlides.length
        : 0
    );
    setShuffleSeed((prev) => prev + 1);
  }, [enabledFirstAidSlides.length]);

  const selectFirstAidSpotlight = useCallback(
    (slideId: string) => {
      const idx = enabledFirstAidSlides.findIndex((slide) => slide.id === slideId);
      if (idx !== -1) {
        setFirstAidRotationIndex(idx);
      }
    },
    [enabledFirstAidSlides]
  );

  const { slides: activeSlides, lastMainUnitHeadId } = useMemo(
    () =>
      buildKioskPlaylist({
        customSlides,
        builtinSlides,
        activeFirstAidSlide,
        shuffleSlides: settings.shuffleSlides,
        welcomeOffset: shuffleSeed,
        avoidFirstMainSlideId: lastMainUnitHeadIdRef.current,
      }),
    [
      customSlides,
      builtinSlides,
      activeFirstAidSlide,
      settings.shuffleSlides,
      shuffleSeed,
    ]
  );

  useEffect(() => {
    lastMainUnitHeadIdRef.current = lastMainUnitHeadId;
  }, [lastMainUnitHeadId]);

  const totalCustomBytes = useMemo(
    () => rawCustomRecords.reduce((sum, item) => sum + (item.fileSize || 0), 0),
    [rawCustomRecords]
  );

  return {
    isLoading,
    settings,
    customSlides,
    builtinSlides,
    firstAidSlides,
    activeFirstAidSlideId: activeFirstAidSlide?.id ?? null,
    activeSlides,
    totalCustomBytes,
    refresh,
    updateSettings,
    toggleBuiltinSlide,
    advanceFirstAidRotation,
    selectFirstAidSpotlight,
  };
}
