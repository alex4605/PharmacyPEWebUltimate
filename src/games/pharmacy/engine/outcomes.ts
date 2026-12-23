import type { CoreStats, EndingId } from '../types/game.ts';
import {
  HARD_BULK_CASH_FLOOR,
  HARD_FIXED_COST,
  HARD_MISSING_STRIP_PENALTY_AFFECTION,
  HARD_MISSING_STRIP_PENALTY_MONEY,
  HARD_REFUSE_FREEBIE_AFFECTION_PENALTY,
  HARD_WAIT_AFFECTION_PENALTY,
  INITIAL_STATS,
  LOW_CASH_FLEXIBILITY_THRESHOLD,
  MAX_CAPITAL_SCALE,
  NORMAL_P2_COUNSEL_AFFECTION,
} from '../data/balance.ts';

export interface StatsChangeInput {
  money?: number;
  capital?: number;
  affection?: number;
}

export interface EndingResolution {
  endingId: EndingId;
  endingReason?: string;
}

/**
 * 套用單次現金、庫存資本與鄰居信任度變化，並統一套用安全上下限。
 */
export function applyStatsDelta(
  current: CoreStats,
  delta: StatsChangeInput
): CoreStats {
  return {
    money: Math.max(0, current.money + (delta.money ?? 0)),
    capital: Math.max(
      0,
      Math.min(MAX_CAPITAL_SCALE, current.capital + (delta.capital ?? 0))
    ),
    affection: Math.max(0, Math.min(100, current.affection + (delta.affection ?? 0))),
  };
}

/**
 * 困難模式第一幕臨時補貨決策：計算數值變化與是否立即觸發現金見底／客怨結局。
 */
export function resolveHardOrderChoice(
  currentStats: CoreStats,
  choice: 'shipping' | 'bulk' | 'wait'
): {
  delta: StatsChangeInput;
  nextStats: CoreStats;
  ending: EndingResolution | null;
} {
  const deltaByChoice: Record<'shipping' | 'bulk' | 'wait', StatsChangeInput> = {
    bulk: { money: -150, capital: 150 },
    shipping: { money: -90, capital: 30 },
    wait: { money: -30, capital: 30, affection: -HARD_WAIT_AFFECTION_PENALTY },
  };
  const delta = deltaByChoice[choice];
  const nextStats = applyStatsDelta(currentStats, delta);

  if (nextStats.money <= 0) {
    return {
      delta,
      nextStats,
      ending: {
        endingId: 'E',
        endingReason:
          choice === 'bulk'
            ? '為了省 60 元運費硬湊 150 元免運，加上架上本來就壓了不少藥，一下單現金就歸零，小藥局沒錢周轉只好關門。'
            : '現金本來就所剩不多，這筆叫貨費用一扣就付不出來，小藥局只好關門。',
      },
    };
  }

  if (nextStats.affection <= 0) {
    return {
      delta,
      nextStats,
      ending: { endingId: 'D' },
    };
  }

  return { delta, nextStats, ending: null };
}

/**
 * 困難模式第四幕漏點排數客訴賠償判定。
 */
export function resolveMissingStripComplaint(currentStats: CoreStats): {
  delta: StatsChangeInput;
  nextStats: CoreStats;
  ending: EndingResolution | null;
} {
  const delta: StatsChangeInput = {
    money: -HARD_MISSING_STRIP_PENALTY_MONEY,
    affection: -HARD_MISSING_STRIP_PENALTY_AFFECTION,
  };
  const nextStats = applyStatsDelta(currentStats, delta);

  if (nextStats.money <= 0) {
    return {
      delta,
      nextStats,
      ending: {
        endingId: 'E',
        endingReason:
          '給藥時沒有當面一起點清排數，陳阿姨回來說少給一排，你百口莫辯，只好自己貼 45 元補發。收銀機現金見底，小藥局沒辦法周轉，只好關門。',
      },
    };
  }

  if (nextStats.affection <= 0) {
    return {
      delta,
      nextStats,
      ending: {
        endingId: 'D',
        endingReason:
          '給藥時沒有當面一起點清，陳阿姨氣沖沖跑回來，大聲抱怨少給一排。旁邊等領藥的鄰居全看在眼裡，大家對藥局失去信心，之後都改去別家領藥。',
      },
    };
  }

  return { delta, nextStats, ending: null };
}

/**
 * 困難模式首位病人索討贈品決策判定。
 */
export function resolveHardFreebieDecision(
  currentStats: CoreStats,
  choice: 'refuse' | 'patch'
): {
  delta: StatsChangeInput;
  nextStats: CoreStats;
  ending: EndingResolution | null;
} {
  if (choice === 'refuse') {
    const delta: StatsChangeInput = {
      affection: -HARD_REFUSE_FREEBIE_AFFECTION_PENALTY,
    };
    const nextStats = applyStatsDelta(currentStats, delta);
    if (nextStats.affection <= 0) {
      return {
        delta,
        nextStats,
        ending: {
          endingId: 'D',
          endingReason:
            '前面等太久的怨氣，加上照規定不能送贈品，阿北冷冷丟下一句「下次去隔壁領啦！」轉身就走。抽屜裡特地幫他叫貨、剪剩的 2 顆「猛壓降 5/80」，就這樣成了沒人會來領的呆藥。',
        },
      };
    }
    return { delta, nextStats, ending: null };
  }

  const delta: StatsChangeInput = { money: -20, affection: 10 };
  const nextStats = applyStatsDelta(currentStats, delta);
  if (nextStats.money <= 0) {
    return {
      delta,
      nextStats,
      ending: {
        endingId: 'E',
        endingReason:
          '為了留住客人，你自己貼錢送出 20 元痠痛貼布，收銀機現金就此歸零。撐不到下一位客人和今日的房租電費，只好關門。',
      },
    };
  }

  return { delta, nextStats, ending: null };
}

/**
 * 一般模式結算判定：依現金彈性與衛教／缺藥歷程輸出 1B 或 A 結局文案。
 */
export function resolveNormalFinalOutcome(
  currentStats: CoreStats,
  options: { didCounsel: boolean; hadShortage: boolean }
): {
  delta: StatsChangeInput | null;
  nextStats: CoreStats;
  ending: EndingResolution;
} {
  const delta = options.didCounsel
    ? { affection: NORMAL_P2_COUNSEL_AFFECTION }
    : null;
  const nextStats = delta ? applyStatsDelta(currentStats, delta) : currentStats;

  if (nextStats.money <= LOW_CASH_FLEXIBILITY_THRESHOLD) {
    const totalDiff =
      nextStats.money +
      nextStats.capital -
      (INITIAL_STATS.money + INITIAL_STATS.capital);
    return {
      delta,
      nextStats,
      ending: {
        endingId: '1B',
        endingReason: `你一顆不差地拿對所有藥，也幫林阿姨避開鈣片影響吸收的風險，帳面上比剛開店時多了 +${totalDiff} 元。但早上一次進了太多貨，手頭現金只剩 ${nextStats.money} 元，另有 ${nextStats.capital} 元都變成了架上的藥。接下來如果要臨時叫貨或遇到突發花費，就很難應變了。`,
      },
    };
  }

  const endingReason = options.didCounsel
    ? options.hadShortage
      ? '你細心幫林阿姨擋下鈣片影響護甲寧 50 mcg 吸收的風險。早上選了小量備貨，王阿北的「好壓降 160 mg」剛好缺貨，只好先開欠藥單；但你仍零失誤配好「好會降 10 mg（14 顆）」，也仔細確認了他的用藥習慣。阿北笑著向你道謝，約好明天再來補領。'
      : '好壓降 80／160 mg、護甲寧 50／100 mcg，這些長得很像的藥盒，加上每排 10、14、15 顆不同的包裝，你全部拿對了。你還主動幫林阿姨擋下鈣片影響吸收的風險；王阿北確認沒有併用其他藥物後，也安心地向你道謝。你是讓人放心的社區好藥師！'
    : options.hadShortage
      ? '你幫林阿姨擋下了鈣片影響吸收的風險。王阿北的「好壓降 160 mg」雖然缺貨、先開了欠藥單，你仍正確地先給了「好會降 10 mg（14 顆）」讓他帶回家吃。'
      : '你幫林阿姨擋下了鈣片影響吸收的風險，也一顆不差地拿對王阿北的高劑量藥品。雖然最後趕時間沒有多聊幾句，兩位鄰居都順利領到了今天的藥。';

  return {
    delta,
    nextStats,
    ending: { endingId: 'A', endingReason },
  };
}

/**
 * 困難模式打烊結算判定：扣除房租電費後依現金流、湊免運風險與客訴歷程決定結局。
 */
export function resolveHardFinalOutcome(
  currentStats: CoreStats,
  options: {
    didCounsel: boolean;
    hardOrderChoice?: 'shipping' | 'bulk' | 'wait';
    patient2ComplainedMissingStrip?: boolean;
  }
): {
  delta: StatsChangeInput;
  nextStats: CoreStats;
  ending: EndingResolution;
} {
  const delta: StatsChangeInput = { money: -HARD_FIXED_COST };
  const nextStats = applyStatsDelta(currentStats, delta);

  const frozenOnShelves =
    options.hardOrderChoice === 'bulk' && nextStats.money <= HARD_BULK_CASH_FLOOR;
  if (nextStats.money <= 0 || frozenOnShelves) {
    const endingReason = options.patient2ComplainedMissingStrip
      ? `給藥時沒當面點清，被迫貼錢補發一排（-45 元）。打烊再扣掉今日房租與電費 ${HARD_FIXED_COST} 元，現金見底，小藥局只好關門。`
      : options.hardOrderChoice === 'bulk'
        ? `為了省 60 元運費硬湊 150 元免運，太多現金卡在賣不掉的冷門商品裡。打烊扣掉今日房租與電費 ${HARD_FIXED_COST} 元後，手頭只剩 ${nextStats.money} 元，沒錢再叫常備藥，只好關門。`
        : `打烊扣掉今日房租與電費 ${HARD_FIXED_COST} 元後，現金徹底見底。太多錢都壓在藥架上，小藥局周轉不過來，只好關門。`;
    return {
      delta,
      nextStats,
      ending: { endingId: 'E', endingReason },
    };
  }

  if (nextStats.affection <= 0) {
    return {
      delta,
      nextStats,
      ending: { endingId: 'D' },
    };
  }

  if (nextStats.money <= LOW_CASH_FLEXIBILITY_THRESHOLD) {
    const totalDiff =
      nextStats.money +
      nextStats.capital -
      (INITIAL_STATS.money + INITIAL_STATS.capital);
    const profitPrefix =
      totalDiff > 0
        ? `你一顆不差地撐過了這一天，算上架上的藥，甚至比剛開店時多了 +${totalDiff} 元。`
        : '你一顆不差地拿對所有藥，也咬牙付清了今天的房租與電費。';

    return {
      delta,
      nextStats,
      ending: {
        endingId: '1B',
        endingReason: `${profitPrefix}但手頭現金只剩 ${nextStats.money} 元，另有 ${nextStats.capital} 元壓在藥架上。明天只要再遇到臨時叫貨、運費或突發花費，小藥局就很難應變了。`,
      },
    };
  }

  const endingReason = options.didCounsel
    ? options.patient2ComplainedMissingStrip
      ? `沒當面點清，被陳阿姨要求補發一排（-45 元）；好心提醒吃藥，還被嫌囉嗦「上面不是都有寫」。但你仍咬牙付完今日房租與電費 ${HARD_FIXED_COST} 元，在現實壓力裡守住用藥安全，撐過了今天。`
      : `你幫阿北抓出鈣片會影響護甲寧 100 mcg 的吸收，也當面和陳阿姨點清藥品，避開少給一排的誤會。就算熱心提醒只換來一句「上面不是都有寫」，你仍穩穩付完今日房租與電費 ${HARD_FIXED_COST} 元，在現實夾縫中守住了社區藥師的專業！`
    : `你一顆不差地拿對兩位客人的藥，擋下阿北的鈣片風險，也順利付完今日房租與電費 ${HARD_FIXED_COST} 元，撐過了疲憊卻踏實的一天。`;

  return {
    delta,
    nextStats,
    ending: { endingId: 'A', endingReason },
  };
}
