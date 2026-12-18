/* ============ 計分引擎、存檔驗證、單通結算與最終成績單渲染 ============ */
import { CASES, HIDDEN_CHECKLIST_KEYS, TOOL_NAMES, TOPIC_EXAMPLES } from '../data/cases.ts';
import { getVehicleCode, INCIDENT_TYPES } from '../data/vehicles.ts';
import type {
  CallSession,
  CaseDefinition,
  CaseResult,
  EasterEggSummary,
  FormCheckResult,
  IncidentType,
  OutcomeLevel,
  SavedShift,
  ShiftSummary,
  VehicleId,
} from '../types/dispatch.ts';
import { createElement, formatDuration, getEl, isAddressMatch, toHalfWidthDigits } from '../utils/dispatch.ts';
import {
  buildDispatchLeaderboardCard,
  type DispatchLeaderboardEntry,
} from '../utils/leaderboard.ts';
import {
  evaluateDispatchEasterEggs,
  getEasterEggBadge,
  getSortedEasterEggs,
  registerEasterEgg,
} from './easterEggs.ts';

/** 依第一梯次派車秒數計算速度分數（滿分 20） */
export function calculateTimeScore(dispatchSec: number): number {
  if (dispatchSec <= 60) return 20;
  if (dispatchSec <= 90) return 15;
  if (dispatchSec <= 120) return 10;
  if (dispatchSec <= 180) return 5;
  return 0;
}

/** 驗證本機存檔格式是否符合目前結構（舊版格式會安全略過） */
export function isValidSavedShift(raw: unknown): raw is SavedShift {
  if (!raw || typeof raw !== 'object') return false;
  const candidate = raw as { name?: unknown; results?: unknown };
  if (typeof candidate.name !== 'string' || !candidate.results || typeof candidate.results !== 'object') {
    return false;
  }
  const entries = Object.values(candidate.results as Record<string, unknown>);
  return entries.every((entry) => {
    if (!entry || typeof entry !== 'object') return false;
    const item = entry as Partial<CaseResult>;
    return (
      typeof item.score === 'number' &&
      typeof item.outcomeHeading === 'string' &&
      Array.isArray(item.outcomeLines)
    );
  });
}

/** 未派車即掛斷之計分 */
export function gradeNoDispatch(session: CallSession): CaseResult {
  const { caseData } = session;
  const messageCount = Math.max(0, session.log.filter((entry) => entry.role === 'd').length - 1);
  if (messageCount === 0 && (session.endSec || 0) <= 12) {
    registerEasterEgg(session, {
      id: 'nd_instant',
      priority: 80,
      title: '冷酷秒掛',
      desc: '報案人剛喊完求救，你一字未問就掛斷電話。',
      tip: '接起 119 至少應確認現場與傷患狀況，切勿直接掛斷。',
    });
  }
  const eggs: EasterEggSummary[] = getSortedEasterEggs(session).map((egg) => ({
    id: egg.id,
    title: egg.title,
    desc: egg.desc,
    tip: egg.tip,
  }));
  const form = session.form ?? { type: '', addr: '', phone: '', cnt: '', als: false, note: '', veh: [] };

  return {
    score: 0,
    noDispatch: true,
    parts: { info: 0, form: 0, veh: 0, time: 0 },
    penalty: 0,
    talkSec: session.endSec || 0,
    timeScore: 0,
    endReason: 'nodispatch',
    endedEarly: true,
    tools: [...session.usedTools],
    dispatchSec: session.endSec || 0,
    messageCount,
    askedKeys: [...session.askedKeys],
    formCheck: {},
    form,
    waves: [],
    variant: session.variant,
    eggs,
    missingRequired: [],
    excessVehicles: [],
    hasRecommended: true,
    recommendedLabel: '',
    log: session.log.slice(0, 80),
    triggeredEventIds: [],
    outcomeHeading: caseData.noDispatchOutcome.heading,
    outcomeLines: [{ level: 'bad', text: caseData.noDispatchOutcome.text }],
    outcomeSummary: caseData.noDispatchOutcome.text,
  };
}

/** 計算已派車案件之完整成績與結局 */
export function gradeCall(session: CallSession): CaseResult {
  const { caseData } = session;
  const form = session.form ?? { type: '', addr: '', phone: '', cnt: '', als: false, note: '', veh: [] };
  const vehicles: VehicleId[] = form.veh ?? [];
  const askedKeys = [...session.askedKeys];

  evaluateDispatchEasterEggs(session, [], form, false, true);

  const criticalKeys = caseData.topics.filter((topic) => topic.critical).map((topic) => topic.key);
  const hitCritical = criticalKeys.filter((key) => session.askedKeys.has(key));
  const infoScore = Math.round((30 * hitCritical.length) / criticalKeys.length);

  const firstAddrOk = isAddressMatch(caseData, session.firstDispatchedAddress);
  const finalAddrOk = isAddressMatch(caseData, form.addr);
  const formCheck: FormCheckResult = {
    type: form.type === caseData.incidentType,
    addr: firstAddrOk,
    addrLate: !firstAddrOk && finalAddrOk,
    cnt: parseInt(toHalfWidthDigits(form.cnt), 10) === caseData.patientCount,
    als: caseData.requiresAls == null ? true : Boolean(form.als) === Boolean(caseData.requiresAls),
  };
  const formScore =
    (formCheck.type ? 5 : 0) +
    (firstAddrOk ? 12 : finalAddrOk ? 6 : 0) +
    (formCheck.cnt ? 3 : 0) +
    (formCheck.als ? 5 : 0);

  const plan = caseData.getDispatchPlan(session.variant, session);
  const acceptableVehicles = new Set<VehicleId>([
    ...plan.requiredGroups.flat(),
    ...plan.recommendedVehicles,
    ...plan.allowedVehicles,
  ]);
  const hitRequiredCount = plan.requiredGroups.filter((group) =>
    group.some((id) => vehicles.includes(id))
  ).length;
  const excessVehicles: VehicleId[] = vehicles.filter((id) => !acceptableVehicles.has(id));
  if (
    plan.singlePreferredPair &&
    !plan.allowMultipleAmbulances &&
    plan.singlePreferredPair.every((id) => vehicles.includes(id))
  ) {
    excessVehicles.push(plan.singlePreferredPair[1]);
  }
  const vehicleScore =
    Math.round((15 * hitRequiredCount) / plan.requiredGroups.length) +
    Math.max(0, 10 - 5 * excessVehicles.length);

  const dispatchSec = session.dispatchedAtSec ?? 0;
  const timeScore = calculateTimeScore(dispatchSec);
  const penalty = caseData.id === 'c3' && session.endReason === 'hang' && session.arrivalStage === 0 ? 10 : 0;

  const sortedEggs = getSortedEasterEggs(session);
  const eggs: EasterEggSummary[] = sortedEggs.map((egg) => ({
    id: egg.id,
    title: egg.title,
    desc: egg.desc,
    tip: egg.tip,
  }));

  const result: CaseResult = {
    score: Math.max(0, infoScore + formScore + vehicleScore + timeScore - penalty),
    noDispatch: false,
    parts: { info: infoScore, form: formScore, veh: vehicleScore, time: timeScore },
    penalty,
    talkSec: session.endSec || 0,
    timeScore,
    endReason: session.endReason ?? 'hang',
    endedEarly: session.endReason === 'hang' && session.arrivalStage === 0,
    tools: [...session.usedTools],
    dispatchSec,
    messageCount: Math.max(0, session.log.filter((entry) => entry.role === 'd').length - 1),
    askedKeys,
    formCheck,
    form,
    waves: session.dispatchWaves,
    variant: session.variant,
    volunteerArrived: session.volunteerArrived,
    volunteerBlocked: session.volunteerBlockedAtDoor && !session.volunteerArrived,
    allowMultipleAmbulances: plan.allowMultipleAmbulances,
    missingRequired: plan.requiredGroups
      .filter((group) => !group.some((id) => vehicles.includes(id)))
      .map((group) => group.map(getVehicleCode).join('／') + (group.length > 1 ? '（擇一）' : '')),
    excessVehicles,
    eggs,
    hasRecommended:
      !plan.recommendedVehicles.length || plan.recommendedVehicles.some((id) => vehicles.includes(id)),
    recommendedLabel: plan.recommendedVehicles.map(getVehicleCode).join(' 或 '),
    log: session.log.slice(0, 80),
    triggeredEventIds: Object.keys(session.triggeredEvents).filter(
      (key) => session.triggeredEvents[key] === 2
    ),
    entranceStatus: session.entranceStatus || (session.askedKeys.has('entrance') ? 'pre' : 'no'),
    locatedByCellTower: session.locatedByCellTower,
    locatedByKey: session.locatedByKey,
    outcomeHeading: '',
    outcomeLines: [],
    outcomeSummary: '',
  };

  const outcome = caseData.buildOutcome(result);
  const headEgg = sortedEggs.find((egg) => egg.headTag);
  result.outcomeHeading = headEgg ? `${outcome.heading}${headEgg.headTag}` : outcome.heading;
  sortedEggs
    .filter((egg) => Boolean(egg.outcome))
    .slice(0, 2)
    .forEach((egg) => {
      outcome.lines.push({ level: 'bad', text: `🥚 ${egg.outcome}` });
    });
  result.outcomeLines = outcome.lines;
  result.outcomeSummary = outcome.lines.map((item) => item.text).join('');

  const extraStories = sortedEggs
    .filter((egg) => Boolean(egg.story))
    .slice(0, 2)
    .map((egg) => egg.story)
    .join('');
  result.story = caseData.buildStory(result) + (extraStories ? ` ${extraStories}` : '');

  return result;
}

/** 計算整班平均分數 */
export function calculateShiftSummary(results: Record<string, CaseResult>): ShiftSummary {
  const completed = Object.values(results);
  return {
    averageScore: completed.length
      ? Math.round(completed.reduce((sum, item) => sum + item.score, 0) / CASES.length)
      : 0,
  };
}

/** 建立收合式彩蛋卡片（預設收合標籤，點擊單選展開短評與叮嚀） */
function buildEggCard(
  heading: string,
  eggs: readonly EasterEggSummary[],
  hintText: string
): HTMLDivElement {
  const card = createElement('div', 'card egg-card');
  const head = createElement('div', 'egg-head');
  head.appendChild(createElement('h3', null, heading));
  if (hintText) head.appendChild(createElement('span', 'egg-hint', hintText));
  card.appendChild(head);

  const chips = createElement('div', 'chips');
  const detail = createElement('div', 'egg-detail hide');
  let activeId: string | null = null;
  const buttons: { id: string; node: HTMLButtonElement }[] = [];

  const renderDetail = (egg: EasterEggSummary | null): void => {
    detail.textContent = '';
    if (!egg) {
      detail.classList.add('hide');
      return;
    }
    detail.appendChild(createElement('div', 'egg-t', `✦ ${egg.title}`));
    if (egg.desc) detail.appendChild(createElement('div', null, egg.desc));
    if (egg.tip) detail.appendChild(createElement('div', 'egg-tip', `💡 ${egg.tip}`));
    detail.classList.remove('hide');
  };

  for (const egg of eggs) {
    const btn = createElement('button', 'chip egg egg-btn', `✦ ${egg.title}`);
    btn.type = 'button';
    btn.setAttribute('aria-expanded', 'false');
    btn.onclick = () => {
      activeId = activeId === egg.id ? null : egg.id;
      for (const item of buttons) {
        const isActive = item.id === activeId;
        item.node.classList.toggle('on', isActive);
        item.node.setAttribute('aria-expanded', isActive ? 'true' : 'false');
      }
      renderDetail(activeId ? egg : null);
    };
    buttons.push({ id: egg.id, node: btn });
    chips.appendChild(btn);
  }

  card.appendChild(chips);
  card.appendChild(detail);
  return card;
}

/** 將結果等級轉為 CSS 狀態類別與符號 */
function getOutcomeVisual(level: OutcomeLevel): { className: string; symbol: string } {
  if (level === 'good') return { className: 'ok', symbol: '✓ ' };
  if (level === 'bad') return { className: 'no', symbol: '✗ ' };
  return { className: 'am', symbol: '△ ' };
}

export interface DebriefViewParams {
  caseData: CaseDefinition;
  result: CaseResult;
  callIndex: number;
  onNext: () => void;
  showView: (viewId: string) => void;
}

/** 渲染單通結算畫面 */
export function renderDebriefView({
  caseData,
  result,
  callIndex,
  onNext,
  showView,
}: DebriefViewParams): void {
  const container = getEl('vDeb');
  container.textContent = '';
  showView('vDeb');

  const headerCard = createElement('div', 'card');
  headerCard.appendChild(
    createElement(
      'div',
      'note',
      `第 ${callIndex + 1} 通｜${caseData.title}${result.variant === 'trap' ? '（有人受困）' : ''}`
    )
  );
  const scoreRow = createElement('div', 'row');
  scoreRow.appendChild(createElement('div', 'score', String(result.score)));
  scoreRow.appendChild(createElement('div', 'note', `分 ／ 100　發話 ${result.messageCount} 次`));
  headerCard.appendChild(scoreRow);

  if (result.noDispatch) {
    headerCard.appendChild(
      createElement(
        'div',
        'li no',
        `✗ 你認定不緊急，沒有派車就掛斷（通話 ${formatDuration(result.dispatchSec)}）。這通電話其實需要派車，本通 0 分。`
      )
    );
  } else {
    const partsGrid = createElement('div', 'parts');
    const breakdown: [string, number, number][] = [
      ['資訊', result.parts.info, 30],
      ['派遣單', result.parts.form, 25],
      ['車輛', result.parts.veh, 25],
      ['速度', result.parts.time, 20],
    ];
    for (const [label, earned, max] of breakdown) {
      const cell = createElement('div');
      cell.appendChild(createElement('b', null, `${earned}/${max}`));
      cell.appendChild(createElement('span', null, label));
      partsGrid.appendChild(cell);
    }
    headerCard.appendChild(partsGrid);
    const speedClass = result.timeScore >= 15 ? 'ok' : result.timeScore >= 10 ? 'am' : 'no';
    headerCard.appendChild(
      createElement(
        'div',
        `li ${speedClass}`,
        `⏱ 接聽到第一梯次派遣：${formatDuration(result.dispatchSec)}（60 秒內滿分）`
      )
    );
    headerCard.appendChild(
      createElement(
        'div',
        'li',
        result.endReason === 'crew'
          ? '📻 現場人員抵達後接手通話'
          : `☎ 你主動結束通話${result.endedEarly ? '（車隊尚未抵達）' : ''}`
      )
    );
  }

  if (result.penalty) {
    headerCard.appendChild(
      createElement(
        'div',
        'li no',
        `✗ OHCA 提前掛斷：−${result.penalty} 分（應留在線上，直到救護人員接手；志願者到場也不能掛斷）`
      )
    );
  }
  headerCard.appendChild(
    createElement(
      'div',
      'li',
      `🧰 使用工具：${result.tools.length ? result.tools.map((toolId) => TOOL_NAMES[toolId]).join('、') : '無'}`
    )
  );
  container.appendChild(headerCard);

  const outcomeCard = createElement('div', 'card');
  outcomeCard.appendChild(createElement('h3', null, '後來怎麼了'));
  outcomeCard.appendChild(createElement('div', 'out-head', result.outcomeHeading));
  if (result.story) {
    outcomeCard.appendChild(createElement('p', 'story', result.story));
    outcomeCard.appendChild(createElement('h4', null, '逐項回顧'));
  }
  for (const item of result.outcomeLines) {
    const visual = getOutcomeVisual(item.level);
    outcomeCard.appendChild(createElement('div', `li ${visual.className}`, `${visual.symbol}${item.text}`));
  }
  outcomeCard.appendChild(createElement('div', 'note', '✓ 做得好　△ 可以更好　✗ 造成了後果'));
  container.appendChild(outcomeCard);

  if (result.eggs.length) {
    container.appendChild(
      buildEggCard(`🥚 隱藏彩蛋（${result.eggs.length} 項）`, result.eggs, '點標籤看吐槽與叮嚀')
    );
  }

  const checklistCard = createElement('div', 'card');
  checklistCard.appendChild(createElement('h3', null, '通話檢核'));
  const visibleTopics = caseData.topics.filter((topic) => !HIDDEN_CHECKLIST_KEYS.has(topic.key));
  checklistCard.appendChild(
    createElement('h4', null, result.noDispatch ? '關鍵項目' : `關鍵項目（${result.parts.info} / 30 分）`)
  );
  for (const topic of visibleTopics.filter((item) => item.critical)) {
    const ok = result.askedKeys.includes(topic.key);
    const suffix = ok ? '' : topic.isInstruction ? '　— 沒做到' : '　— 沒問到';
    checklistCard.appendChild(
      createElement('div', `li ${ok ? 'ok' : 'no'}`, `${ok ? '✓ ' : '✗ '}${topic.label}${suffix}`)
    );
    if (!ok && TOPIC_EXAMPLES[topic.key]) {
      checklistCard.appendChild(
        createElement('div', 'note', `　可以這樣說：「${TOPIC_EXAMPLES[topic.key]}」`)
      );
    }
  }

  const bonusTopics = visibleTopics.filter((item) => !item.critical);
  const doneBonus = bonusTopics.filter((item) => result.askedKeys.includes(item.key));
  const missedBonus = bonusTopics.filter((item) => !result.askedKeys.includes(item.key));
  checklistCard.appendChild(createElement('h4', null, '加分表現（沒做到不扣分）'));
  if (!doneBonus.length) {
    checklistCard.appendChild(createElement('div', 'note', '這次沒有額外的加分表現。'));
  }
  for (const topic of doneBonus) {
    checklistCard.appendChild(createElement('div', 'li ok', `✓ ${topic.label}`));
  }
  if (missedBonus.length) {
    checklistCard.appendChild(createElement('div', 'note', '還可以試試：'));
    const tryChips = createElement('div', 'chips try');
    for (const topic of missedBonus) {
      tryChips.appendChild(createElement('span', 'chip', topic.label.replace(/（.*?）/g, '')));
    }
    checklistCard.appendChild(tryChips);
  }
  container.appendChild(checklistCard);

  if (!result.noDispatch) {
    const formCard = createElement('div', 'card');
    formCard.appendChild(createElement('h3', null, `派遣單（${result.parts.form} / 25 分）`));
    const appendFormLine = (ok: boolean | undefined, text: string): void => {
      formCard.appendChild(
        createElement('div', `li ${ok ? 'ok' : 'no'}`, `${ok ? '✓ ' : '✗ '}${text}`)
      );
    };
    const chosenTypeLabel = INCIDENT_TYPES[result.form.type as IncidentType] ?? '';
    appendFormLine(
      result.formCheck.type,
      `案件類別：${chosenTypeLabel}${result.formCheck.type ? '' : `　→ 應為「${INCIDENT_TYPES[caseData.incidentType]}」`}`
    );
    appendFormLine(
      result.formCheck.addr,
      `地址：${result.form.addr}${
        result.formCheck.addr
          ? ''
          : result.formCheck.addrLate
            ? '　→ 出勤後才更正，第一梯次先跑錯了地方'
            : `　→ 正確為「${caseData.addressText}」`
      }`
    );
    formCard.appendChild(
      createElement('div', 'li note', `回撥電話：${result.form.phone ?? ''}（系統自動帶入，不計分）`)
    );
    appendFormLine(
      result.formCheck.cnt,
      `人數：${result.form.cnt || '（未填）'}${result.formCheck.cnt ? '' : `　→ 應為 ${caseData.patientCount}`}`
    );
    appendFormLine(
      result.formCheck.als,
      `ALS 案件：${result.form.als ? '是' : '否'}${
        caseData.requiresAls == null
          ? '（這通勾或不勾都可以）'
          : result.formCheck.als
            ? ''
            : `　→ 應為「${caseData.requiresAls ? '是' : '否'}」`
      }`
    );
    container.appendChild(formCard);

    const vehicleCard = createElement('div', 'card');
    vehicleCard.appendChild(createElement('h3', null, `車輛派遣（${result.parts.veh} / 25 分）`));
    result.waves.forEach((wave, index) => {
      vehicleCard.appendChild(
        createElement(
          'div',
          'li',
          `第 ${index + 1} 梯次（${formatDuration(wave.dispatchedAtSec)}）：${wave.vehicles.map(getVehicleCode).join('、')}`
        )
      );
    });
    if (result.missingRequired.length) {
      vehicleCard.appendChild(
        createElement('div', 'li no', `✗ 少派：${result.missingRequired.join('、')}`)
      );
    }
    if (result.excessVehicles.length) {
      vehicleCard.appendChild(
        createElement(
          'div',
          'li no',
          `✗ 不需要：${result.excessVehicles.map(getVehicleCode).join('、')}（佔用後，下一件案子可能沒車可派）`
        )
      );
    }
    if (!result.hasRecommended) {
      vehicleCard.appendChild(
        createElement('div', 'li am', `△ 建議加派：${result.recommendedLabel}`)
      );
    }
    if (!result.missingRequired.length && !result.excessVehicles.length && result.hasRecommended) {
      vehicleCard.appendChild(createElement('div', 'li ok', '✓ 車輛選擇合適'));
    }
    vehicleCard.appendChild(createElement('div', 'note', caseData.dispatchRuleNote));
    container.appendChild(vehicleCard);
  }

  const insightCard = createElement('div', 'card');
  insightCard.appendChild(createElement('h3', null, '換個角度看這通電話'));
  insightCard.appendChild(createElement('h4', null, '接電話的人在想什麼'));
  insightCard.appendChild(createElement('div', null, caseData.dispatcherInsight));
  insightCard.appendChild(createElement('h4', null, '下次換你在現場打 119'));
  for (const tip of caseData.callerTips) {
    insightCard.appendChild(createElement('div', 'li', `• ${tip}`));
  }
  container.appendChild(insightCard);

  const nextBtn = createElement(
    'button',
    'btn-p full-btn',
    callIndex + 1 < CASES.length ? '待命，等下一通 →' : '看總結 →'
  );
  nextBtn.type = 'button';
  nextBtn.onclick = onNext;
  container.appendChild(nextBtn);
  container.scrollTop = 0;
}

export interface FinalViewParams {
  dispatcherName: string;
  results: Record<string, CaseResult>;
  onRestart: () => void;
  showView: (viewId: string) => void;
  leaderboard?: {
    entries: DispatchLeaderboardEntry[];
    currentEntryId: string | null;
    rank: number | null;
    onClearLeaderboard: () => void;
  };
}

/** 渲染三通完成後的總結成績單 */
export function renderFinalView({
  dispatcherName,
  results,
  onRestart,
  showView,
  leaderboard,
}: FinalViewParams): void {
  showView('vDeb');
  const container = getEl('vDeb');
  container.textContent = '';
  const summary = calculateShiftSummary(results);
  const now = new Date();

  const eggMap = new Map<string, EasterEggSummary>();
  for (const caseData of CASES) {
    const result = results[caseData.id];
    if (result && Array.isArray(result.eggs)) {
      for (const egg of result.eggs) {
        if (!eggMap.has(egg.id)) eggMap.set(egg.id, egg);
      }
    }
  }
  const allEggs = [...eggMap.values()];
  const eggBadge = getEasterEggBadge(allEggs);

  const summaryCard = createElement('div', 'card sum');
  const whoRow = createElement('div', 'who');
  whoRow.appendChild(createElement('b', null, dispatcherName || '值班員'));
  whoRow.appendChild(
    createElement(
      'span',
      null,
      `${now.getFullYear()}/${now.getMonth() + 1}/${now.getDate()} ${now.toTimeString().slice(0, 5)}｜值班結算`
    )
  );
  summaryCard.appendChild(whoRow);

  const bigRow = createElement('div', 'big');
  bigRow.appendChild(createElement('div', 'score', String(summary.averageScore)));
  bigRow.appendChild(createElement('div', 'note', '平均分數 / 100'));
  summaryCard.appendChild(bigRow);

  const badgeRow = createElement('div', 'row');
  const gradeLabel =
    summary.averageScore >= 90
      ? '🏅 你很懂電話另一端在想什麼'
      : summary.averageScore >= 75
        ? '大致掌握了接電話的人需要什麼'
        : summary.averageScore >= 60
          ? '開始理解電話另一端了'
          : '再值一班，換個問法試試';
  badgeRow.appendChild(createElement('div', 'badge', gradeLabel));
  if (eggBadge) badgeRow.appendChild(createElement('div', 'badge egg', eggBadge));
  summaryCard.appendChild(badgeRow);

  CASES.forEach((caseData, index) => {
    const result = results[caseData.id];
    const caseRow = createElement('div', 'crow');
    const titleRow = createElement('div', 't');
    titleRow.appendChild(document.createTextNode(`第 ${index + 1} 通｜${caseData.title}`));
    titleRow.appendChild(createElement('span', null, result ? String(result.score) : '—'));
    caseRow.appendChild(titleRow);

    const meter = createElement('div', 'meter');
    const bar = createElement('i');
    const score = result ? result.score : 0;
    bar.style.width = `${score}%`;
    bar.style.background = score >= 80 ? 'var(--green)' : score >= 60 ? 'var(--amber)' : 'var(--red)';
    meter.appendChild(bar);
    caseRow.appendChild(meter);

    caseRow.appendChild(
      createElement(
        'div',
        'o',
        result
          ? `${result.outcomeHeading}｜${
              result.noDispatch ? '未派遣即掛斷' : `第一梯次 ${formatDuration(result.dispatchSec)}`
            }${result.eggs.length ? `｜🥚×${result.eggs.length}` : ''}`
          : '未完成'
      )
    );
    summaryCard.appendChild(caseRow);
  });
  container.appendChild(summaryCard);

  if (allEggs.length) {
    container.appendChild(
      buildEggCard(
        `🥚 本班次解鎖彩蛋（${allEggs.length} 項）`,
        allEggs,
        '點標籤回顧叮嚀；彩蛋不額外加分'
      )
    );
  }

  if (leaderboard) {
    container.appendChild(
      buildDispatchLeaderboardCard({
        entries: leaderboard.entries,
        currentEntryId: leaderboard.currentEntryId,
        rank: leaderboard.rank,
        onClear: leaderboard.onClearLeaderboard,
      })
    );
  }

  const takeawayCard = createElement('div', 'card tk');
  takeawayCard.appendChild(createElement('h3', null, '玩完之後，記得這幾件事'));
  takeawayCard.appendChild(
    createElement('div', 'note', '這個遊戲不是要把你訓練成派遣員，而是讓你知道電話另一端的人需要什麼。')
  );
  for (const takeaway of [
    '119 最先要的是地點。打電話前，先看門牌、路牌或明顯的招牌。',
    '對方一直問問題的時候，車子多半已經出門了，回答問題不會耽誤出勤。',
    '被問什麼就答什麼、講重點；慌的時候先吸一口氣。',
    '不要自己先掛電話，讓接電話的人決定什麼時候結束。',
    '你在現場做的事（壓胸、開門、把人帶離車道），往往比救護車早好幾分鐘。',
  ]) {
    takeawayCard.appendChild(createElement('div', 'li', `• ${takeaway}`));
  }
  container.appendChild(takeawayCard);

  const saveCard = createElement('div', 'card');
  saveCard.appendChild(createElement('h3', null, '📸 分享或留下這次的紀錄'));
  saveCard.appendChild(
    createElement(
      'div',
      'note',
      '成績僅保留在本機瀏覽器，不會上傳至伺服器。你可以一鍵複製或分享文字版成績單，或直接截圖留存。'
    )
  );

  const shareLines = [
    '【119 派遣模擬器｜值班成績單】',
    `值班員：${dispatcherName || '值班員'}｜平均分數：${summary.averageScore} / 100`,
    `總評：${gradeLabel}`,
    ...CASES.map((caseData, idx) => {
      const r = results[caseData.id];
      return `・第 ${idx + 1} 通 ${caseData.title}：${r ? `${r.score} 分（${r.outcomeHeading}）` : '未完成'}`;
    }),
  ];
  if (allEggs.length) {
    shareLines.push(`解鎖彩蛋：${allEggs.length} 項${eggBadge ? `（${eggBadge}）` : ''}`);
  }
  shareLines.push('來自「藥學衛教手札」互動衛教體驗');
  const shareText = shareLines.join('\n');

  const shareBtn = createElement('button', 'share-btn', '📋 分享／複製這次成績單');
  shareBtn.type = 'button';
  shareBtn.onclick = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: '119 派遣模擬器｜值班成績單',
          text: shareText,
        });
        shareBtn.textContent = '✅ 已開啟分享視窗';
        shareBtn.classList.add('copied');
      } else if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareText);
        shareBtn.textContent = '✅ 已複製成績單文字，可直接貼上分享';
        shareBtn.classList.add('copied');
      } else {
        const temp = document.createElement('textarea');
        temp.value = shareText;
        temp.style.position = 'fixed';
        temp.style.opacity = '0';
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
        shareBtn.textContent = '✅ 已複製成績單文字，可直接貼上分享';
        shareBtn.classList.add('copied');
      }
      setTimeout(() => {
        shareBtn.textContent = '📋 分享／複製這次成績單';
        shareBtn.classList.remove('copied');
      }, 2600);
    } catch {
      // 使用者取消系統分享視窗時不報錯
    }
  };
  saveCard.appendChild(shareBtn);
  container.appendChild(saveCard);

  container.appendChild(
    createElement('div', 'note', '再值一班會遇到不同的狀況：報案人的反應、車禍有沒有人受困，每次都不太一樣。')
  );

  const restartBtn = createElement('button', 'btn-p again-btn', '🔁 重新值班');
  restartBtn.type = 'button';
  restartBtn.onclick = onRestart;
  container.appendChild(restartBtn);
}
