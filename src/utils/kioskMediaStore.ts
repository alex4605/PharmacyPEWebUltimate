import type {
  KioskSlideFit,
  KioskSlideshowSettings,
  StoredCustomSlideRecord,
} from '../types/kioskMedia';
import { KIOSK_SLIDESHOW_SETTINGS_KEY } from './storageKeys';

const DB_NAME = 'pharmacy_kiosk_media_db';
const DB_VERSION = 1;
const STORE_NAME = 'slides';

export const KIOSK_MEDIA_UPDATED_EVENT = 'pharmacy-kiosk-media-updated';

const MAX_IMAGE_FILE_BYTES = 20 * 1024 * 1024; // 20 MB
const MAX_VIDEO_FILE_BYTES = 120 * 1024 * 1024; // 120 MB

const SLIDE_DURATION_MIN_SEC = 5;
const SLIDE_DURATION_MAX_SEC = 300;

function clampSlideDurationSec(seconds: number): number {
  return Math.min(
    SLIDE_DURATION_MAX_SEC,
    Math.max(SLIDE_DURATION_MIN_SEC, Math.round(seconds))
  );
}

const DEFAULT_SLIDESHOW_SETTINGS: KioskSlideshowSettings = {
  autoPlay: true,
  defaultDurationSec: 60,
  showBuiltinSlides: true,
  hiddenBuiltinIds: [],
  mutedByDefault: true,
  autoFullPageOnIdle: true,
  shuffleSlides: true,
};

function notifyMediaUpdated(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(KIOSK_MEDIA_UPDATED_EVENT));
  }
}

export function loadSlideshowSettings(): KioskSlideshowSettings {
  try {
    const raw = window.localStorage.getItem(KIOSK_SLIDESHOW_SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SLIDESHOW_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<KioskSlideshowSettings>;
    const duration =
      typeof parsed.defaultDurationSec === 'number' &&
      parsed.defaultDurationSec >= SLIDE_DURATION_MIN_SEC &&
      parsed.defaultDurationSec <= SLIDE_DURATION_MAX_SEC
        ? Math.round(parsed.defaultDurationSec)
        : DEFAULT_SLIDESHOW_SETTINGS.defaultDurationSec;
    return {
      autoPlay:
        typeof parsed.autoPlay === 'boolean'
          ? parsed.autoPlay
          : DEFAULT_SLIDESHOW_SETTINGS.autoPlay,
      defaultDurationSec: duration,
      showBuiltinSlides:
        typeof parsed.showBuiltinSlides === 'boolean'
          ? parsed.showBuiltinSlides
          : DEFAULT_SLIDESHOW_SETTINGS.showBuiltinSlides,
      hiddenBuiltinIds: Array.isArray(parsed.hiddenBuiltinIds)
        ? parsed.hiddenBuiltinIds.filter((id): id is string => typeof id === 'string')
        : [],
      mutedByDefault:
        typeof parsed.mutedByDefault === 'boolean'
          ? parsed.mutedByDefault
          : DEFAULT_SLIDESHOW_SETTINGS.mutedByDefault,
      autoFullPageOnIdle:
        typeof parsed.autoFullPageOnIdle === 'boolean'
          ? parsed.autoFullPageOnIdle
          : DEFAULT_SLIDESHOW_SETTINGS.autoFullPageOnIdle,
      shuffleSlides:
        typeof parsed.shuffleSlides === 'boolean'
          ? parsed.shuffleSlides
          : DEFAULT_SLIDESHOW_SETTINGS.shuffleSlides,
    };
  } catch {
    return { ...DEFAULT_SLIDESHOW_SETTINGS };
  }
}

/** 僅寫入設定；畫面狀態由呼叫端更新，不觸發自訂媒體重新讀取（避免播放中的短片中斷） */
export function saveSlideshowSettings(
  next: KioskSlideshowSettings
): KioskSlideshowSettings {
  try {
    window.localStorage.setItem(KIOSK_SLIDESHOW_SETTINGS_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
  return next;
}

function openMediaDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('此瀏覽器不支援本機媒體資料庫（IndexedDB）'));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('order', 'order', { unique: false });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error('無法開啟本機媒體資料庫'));
  });
}

function runTransaction<T>(
  mode: IDBTransactionMode,
  executor: (store: IDBObjectStore) => IDBRequest<T>
): Promise<T> {
  return openMediaDatabase().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const tx = db.transaction(STORE_NAME, mode);
        const store = tx.objectStore(STORE_NAME);
        const req = executor(store);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error ?? new Error('媒體資料庫操作失敗'));
        tx.oncomplete = () => db.close();
        tx.onabort = () => {
          db.close();
          reject(tx.error ?? new Error('媒體資料庫交易中斷'));
        };
      })
  );
}

export async function listCustomSlides(): Promise<StoredCustomSlideRecord[]> {
  try {
    const records = await runTransaction<StoredCustomSlideRecord[]>(
      'readonly',
      (store) => store.getAll() as IDBRequest<StoredCustomSlideRecord[]>
    );
    return records.sort((a, b) => a.order - b.order || a.createdAt - b.createdAt);
  } catch {
    return [];
  }
}

function createSlideId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `slide-${crypto.randomUUID()}`;
  }
  return `slide-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function stripFileExtension(filename: string): string {
  const cleaned = filename.replace(/\.[^.]+$/, '').trim();
  return cleaned || '門診衛教媒體';
}

function detectFileMediaKind(file: File): 'image' | 'video' | null {
  if (file.type.startsWith('image/')) return 'image';
  if (file.type.startsWith('video/')) return 'video';
  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  if (['jpg', 'jpeg', 'png', 'webp', 'gif', 'avif'].includes(ext)) return 'image';
  if (['mp4', 'webm', 'mov', 'm4v', 'ogv'].includes(ext)) return 'video';
  return null;
}

export interface MediaImportResult {
  added: StoredCustomSlideRecord[];
  errors: string[];
}

export async function importMediaFiles(
  files: FileList | File[],
  defaultDurationSec: number
): Promise<MediaImportResult> {
  const fileArray = Array.from(files);
  const existing = await listCustomSlides();
  let nextOrder =
    existing.length > 0 ? Math.max(...existing.map((s) => s.order)) + 1 : 0;

  const added: StoredCustomSlideRecord[] = [];
  const errors: string[] = [];

  for (const file of fileArray) {
    const kind = detectFileMediaKind(file);
    if (!kind) {
      errors.push(`「${file.name}」格式不支援，請選擇圖片（JPG/PNG/WebP）或短片（MP4/WebM/MOV）。`);
      continue;
    }

    const maxBytes = kind === 'video' ? MAX_VIDEO_FILE_BYTES : MAX_IMAGE_FILE_BYTES;
    if (file.size > maxBytes) {
      const limitMb = Math.round(maxBytes / (1024 * 1024));
      errors.push(`「${file.name}」超過 ${limitMb} MB 上限，建議壓縮後再匯入以維持平板流暢度。`);
      continue;
    }

    const record: StoredCustomSlideRecord = {
      id: createSlideId(),
      title: stripFileExtension(file.name),
      subtitle: '',
      kind,
      sourceType: 'file',
      blob: file,
      mimeType: file.type || (kind === 'video' ? 'video/mp4' : 'image/jpeg'),
      fileSize: file.size,
      durationSec: clampSlideDurationSec(defaultDurationSec),
      fit: 'contain',
      enabled: true,
      order: nextOrder++,
      createdAt: Date.now(),
    };

    try {
      await runTransaction('readwrite', (store) => store.put(record));
      added.push(record);
    } catch {
      errors.push(`「${file.name}」寫入平板空間失敗，可能是瀏覽器儲存空間不足。`);
    }
  }

  if (added.length > 0) {
    notifyMediaUpdated();
  }

  return { added, errors };
}

export interface AddUrlSlideInput {
  url: string;
  kind: 'image' | 'video';
  title: string;
  subtitle?: string;
  durationSec: number;
  fit?: KioskSlideFit;
}

function validateSafeMediaUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export async function addMediaUrlSlide(
  input: AddUrlSlideInput
): Promise<{ record?: StoredCustomSlideRecord; error?: string }> {
  const safeUrl = validateSafeMediaUrl(input.url);
  if (!safeUrl) {
    return { error: '請輸入有效的 http:// 或 https:// 圖片或影片網址。' };
  }

  const existing = await listCustomSlides();
  const nextOrder =
    existing.length > 0 ? Math.max(...existing.map((s) => s.order)) + 1 : 0;

  const record: StoredCustomSlideRecord = {
    id: createSlideId(),
    title: input.title.trim() || (input.kind === 'video' ? '門診衛教短片' : '門診衛教圖片'),
    subtitle: input.subtitle?.trim() ?? '',
    kind: input.kind,
    sourceType: 'url',
    url: safeUrl,
    mimeType: input.kind === 'video' ? 'video/mp4' : 'image/*',
    fileSize: 0,
    durationSec: clampSlideDurationSec(input.durationSec),
    fit: input.fit ?? 'contain',
    enabled: true,
    order: nextOrder,
    createdAt: Date.now(),
  };

  try {
    await runTransaction('readwrite', (store) => store.put(record));
    notifyMediaUpdated();
    return { record };
  } catch {
    return { error: '儲存網址媒體失敗，請稍後再試。' };
  }
}

export async function updateCustomSlide(
  id: string,
  patch: Partial<
    Pick<
      StoredCustomSlideRecord,
      'title' | 'subtitle' | 'durationSec' | 'fit' | 'enabled' | 'order'
    >
  >
): Promise<void> {
  const existing = await runTransaction<StoredCustomSlideRecord | undefined>(
    'readonly',
    (store) => store.get(id) as IDBRequest<StoredCustomSlideRecord | undefined>
  );
  if (!existing) return;

  const updated: StoredCustomSlideRecord = {
    ...existing,
    ...patch,
    durationSec:
      patch.durationSec !== undefined
        ? clampSlideDurationSec(patch.durationSec)
        : existing.durationSec,
  };

  await runTransaction('readwrite', (store) => store.put(updated));
  notifyMediaUpdated();
}

export async function reorderCustomSlides(orderedIds: string[]): Promise<void> {
  const all = await listCustomSlides();
  const map = new Map(all.map((record) => [record.id, record]));

  const db = await openMediaDatabase();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    orderedIds.forEach((id, index) => {
      const item = map.get(id);
      if (item) {
        store.put({ ...item, order: index });
      }
    });
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error ?? new Error('更新播放順序失敗'));
    };
  });

  notifyMediaUpdated();
}

export async function deleteCustomSlide(id: string): Promise<void> {
  await runTransaction('readwrite', (store) => store.delete(id));
  notifyMediaUpdated();
}

export async function clearAllCustomSlides(): Promise<void> {
  await runTransaction('readwrite', (store) => store.clear());
  notifyMediaUpdated();
}

export function formatBytes(bytes: number): string {
  if (bytes <= 0) return '外部連結';
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
