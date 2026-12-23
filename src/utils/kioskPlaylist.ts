import type { ResolvedKioskSlide } from '../types/kioskMedia';

export const WELCOME_INTERLEAVE_EVERY_UNITS = 2;

export interface BuildKioskPlaylistInput {
  customSlides: readonly ResolvedKioskSlide[];
  builtinSlides: readonly ResolvedKioskSlide[];
  activeFirstAidSlide: ResolvedKioskSlide | null;
  shuffleSlides: boolean;
  welcomeOffset: number;
  avoidFirstMainSlideId?: string | null;
  rng?: () => number;
}

/**
 * 將相鄰的「互動快問快答 + 對應衛教海報」綁成同一個原子主題組，
 * 讓隨機洗牌後每題快問快答仍精準銜接對應的衛教圖解海報。
 */
export function buildTopicUnits(
  slides: readonly ResolvedKioskSlide[]
): ResolvedKioskSlide[][] {
  const units: ResolvedKioskSlide[][] = [];
  let i = 0;

  while (i < slides.length) {
    const current = slides[i];
    const next = slides[i + 1];
    if (
      current.kind === 'builtin-card' &&
      current.quizHook &&
      next &&
      next.kind === 'image' &&
      next.isBuiltin
    ) {
      units.push([current, next]);
      i += 2;
    } else {
      units.push([current]);
      i += 1;
    }
  }

  return units;
}

/**
 * 以主題組為單位執行 Fisher–Yates 洗牌，並盡量避免與上一輪尾端撞題。
 */
export function shuffleTopicUnits(
  units: readonly ResolvedKioskSlide[][],
  avoidFirstSlideId: string | null = null,
  rng: () => number = Math.random
): ResolvedKioskSlide[][] {
  if (units.length <= 1) return units.map((unit) => [...unit]);

  const copy = units.map((unit) => [...unit]);
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  if (avoidFirstSlideId && copy[0][0].id === avoidFirstSlideId && copy.length > 1) {
    const swapIdx = 1 + Math.floor(rng() * (copy.length - 1));
    [copy[0], copy[swapIdx]] = [copy[swapIdx], copy[0]];
  }

  return copy;
}

/**
 * 高頻迎賓插播：開場先播 1 張迎賓提醒卡，之後每播放 2 組主衛教主題輪流穿插 1 張，
 * 讓患者走到櫃檯候藥 1～2 分鐘內幾乎必看到迎賓提醒。
 */
export function interleaveWelcomeSlides(
  mainUnits: readonly ResolvedKioskSlide[][],
  welcomeSlides: readonly ResolvedKioskSlide[],
  welcomeOffset: number
): ResolvedKioskSlide[] {
  if (welcomeSlides.length === 0) return mainUnits.flat();
  if (mainUnits.length === 0) return [...welcomeSlides];

  const result: ResolvedKioskSlide[] = [];
  const normalizedOffset =
    ((welcomeOffset % welcomeSlides.length) + welcomeSlides.length) %
    welcomeSlides.length;
  let welcomeCursor = normalizedOffset;

  const pushNextWelcome = () => {
    result.push(welcomeSlides[welcomeCursor % welcomeSlides.length]);
    welcomeCursor += 1;
  };

  pushNextWelcome();
  mainUnits.forEach((unit, idx) => {
    result.push(...unit);
    const isLastUnit = idx === mainUnits.length - 1;
    if (!isLastUnit && (idx + 1) % WELCOME_INTERLEAVE_EVERY_UNITS === 0) {
      pushNextWelcome();
    }
  });

  return result;
}

/**
 * 組合完整候藥輪播清單：自訂媒體 + 藥學常駐 + 本輪急救精選（可原子組洗牌）+ 高頻迎賓插播。
 */
export function buildKioskPlaylist({
  customSlides,
  builtinSlides,
  activeFirstAidSlide,
  shuffleSlides,
  welcomeOffset,
  avoidFirstMainSlideId = null,
  rng = Math.random,
}: BuildKioskPlaylistInput): {
  slides: ResolvedKioskSlide[];
  lastMainUnitHeadId: string | null;
} {
  const enabledCustom = customSlides.filter((slide) => slide.enabled);
  const enabledWelcome = builtinSlides.filter(
    (slide) => slide.enabled && slide.topicGroup === 'welcome'
  );
  const enabledPharmacyBuiltin = builtinSlides.filter(
    (slide) => slide.enabled && slide.topicGroup === 'pharmacy'
  );

  const orderedMain: ResolvedKioskSlide[] = [
    ...enabledCustom,
    ...enabledPharmacyBuiltin,
    ...(activeFirstAidSlide ? [activeFirstAidSlide] : []),
  ];

  const rawMainUnits = buildTopicUnits(orderedMain);
  const mainUnits =
    shuffleSlides && rawMainUnits.length > 1
      ? shuffleTopicUnits(rawMainUnits, avoidFirstMainSlideId, rng)
      : rawMainUnits;

  const lastMainUnitHeadId =
    mainUnits.length > 0 ? mainUnits[mainUnits.length - 1][0].id : null;

  return {
    slides: interleaveWelcomeSlides(mainUnits, enabledWelcome, welcomeOffset),
    lastMainUnitHeadId,
  };
}
