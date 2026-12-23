import type { EndocrinologyTabId } from '../data/endocrinologyContent';

export type KioskSlideKind = 'image' | 'video' | 'builtin-card';

export type KioskSlideFit = 'contain' | 'cover';

export type KioskTopicGroup = 'welcome' | 'pharmacy' | 'first-aid';

export type KioskSlideActionTarget =
  | { type: 'endocrinology'; tab: EndocrinologyTabId }
  | { type: 'wound' }
  | { type: 'safety' }
  | { type: 'quiz' }
  | { type: 'dispatch' };

export interface KioskQuizHookOption {
  id: string;
  label: string;
  sublabel?: string;
  isCorrect: boolean;
}

export interface KioskQuizHookData {
  promptLabel: string;
  question: string;
  options: readonly [KioskQuizHookOption, KioskQuizHookOption];
  correctHeadline: string;
  wrongHeadline: string;
  explanation: string;
}

/** IndexedDB 儲存的自訂媒體幻燈片紀錄 */
export interface StoredCustomSlideRecord {
  id: string;
  title: string;
  subtitle: string;
  kind: 'image' | 'video';
  sourceType: 'file' | 'url';
  blob?: Blob;
  url?: string;
  mimeType: string;
  fileSize: number;
  durationSec: number;
  fit: KioskSlideFit;
  enabled: boolean;
  order: number;
  createdAt: number;
}

/** 內建門診衛教示範幻燈片定義 */
export interface BuiltinSlideDefinition {
  id: string;
  title: string;
  subtitle: string;
  categoryLabel: string;
  topicGroup: KioskTopicGroup;
  shortCues?: readonly [string, string];
  kind: 'image' | 'builtin-card';
  mediaSrc?: string;
  mediaAlt?: string;
  quizHook?: KioskQuizHookData;
  fit: KioskSlideFit;
  durationSec: number;
  actionLabel: string;
  actionTarget: KioskSlideActionTarget;
}

/** 實際交付給輪播元件渲染的統一幻燈片模型 */
export interface ResolvedKioskSlide {
  id: string;
  title: string;
  subtitle: string;
  categoryLabel: string;
  topicGroup?: KioskTopicGroup;
  shortCues?: readonly [string, string];
  kind: KioskSlideKind;
  isBuiltin: boolean;
  sourceType: 'builtin' | 'file' | 'url';
  mediaSrc?: string;
  mediaAlt?: string;
  quizHook?: KioskQuizHookData;
  fit: KioskSlideFit;
  durationSec: number;
  enabled: boolean;
  fileSize: number;
  actionLabel?: string;
  actionTarget?: KioskSlideActionTarget;
}

/** 輪播全域播放設定（存於 localStorage） */
export interface KioskSlideshowSettings {
  autoPlay: boolean;
  defaultDurationSec: number;
  showBuiltinSlides: boolean;
  hiddenBuiltinIds: string[];
  mutedByDefault: boolean;
  autoFullPageOnIdle: boolean;
  shuffleSlides: boolean;
}
