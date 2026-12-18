/* ============ 119 派遣模擬器主流程控制器 ============ */
import { BACKGROUND_ACTIONS, BACKGROUND_CUES, CASES, VOLUNTEER_SCRIPT } from './data/cases.ts';
import { getVehicleCode, renderVehicleIcon, VEHICLE_CREW_SIZE, VEHICLES } from './data/vehicles.ts';
import { buildScriptedReply, buildVolunteerReply, isGateSatisfied, matchCaseTopics } from './engine/dialogue.ts';
import {
  evaluateDispatchEasterEggs,
  getSortedEasterEggs,
  matchChatEasterEgg,
  registerEasterEgg,
  VOLUNTEER_EGG_LINES,
} from './engine/easterEggs.ts';
import {
  calculateShiftSummary,
  gradeCall,
  gradeNoDispatch,
  isValidSavedShift,
  renderDebriefView,
  renderFinalView,
} from './engine/grading.ts';
import {
  buildDispatchLeaderboardCard,
  DEFAULT_DISPATCHER_NAME,
  loadDispatchLeaderboard,
  recordDispatchScore,
} from './utils/leaderboard.ts';
import type {
  CallEndReason,
  CallSession,
  CaseDefinition,
  CaseId,
  CaseResult,
  DispatchFormSnapshot,
  MessageRole,
  VehicleId,
} from './types/dispatch.ts';
import {
  clearCallTimers,
  createElement,
  ensureAudio,
  formatDuration,
  getEl,
  isAddressMatch,
  isAmbulanceOnly,
  isMetroRunning,
  isSoundOn,
  metroStart,
  metroStop,
  resolveVariantText,
  ringStart,
  ringStop,
  scheduleCallTimer,
  storageGet,
  storageSet,
  toggleSound,
} from './utils/dispatch.ts';

/* ============ 型別化 DOM 輔助 ============ */

const getInput = (id: string): HTMLInputElement => getEl(id) as HTMLInputElement;
const getSelect = (id: string): HTMLSelectElement => getEl(id) as HTMLSelectElement;
const getTextarea = (id: string): HTMLTextAreaElement => getEl(id) as HTMLTextAreaElement;
const getButton = (id: string): HTMLButtonElement => getEl(id) as HTMLButtonElement;

/* ============ 長輩大字模式同步 ============ */

const FONT_SCALE_KEY = 'pharmacy_handbook_font_scale';

function syncFontScale(): void {
  const mode = storageGet(FONT_SCALE_KEY);
  document.documentElement.dataset.fontScale = mode === 'large' ? 'large' : 'normal';
}

syncFontScale();
window.addEventListener('storage', (event) => {
  if (event.key === FONT_SCALE_KEY) syncFontScale();
});

/* ============ 快捷提問設定（免辛苦打字，保留完整自由輸入） ============ */

interface QuickPrompt {
  key: string;
  label: string;
  text: string;
  showAfterKey?: string;
  showWhenEvent?: string;
}

const QUICK_PROMPTS: Readonly<Record<CaseId, readonly QuickPrompt[]>> = {
  c1: [
    { key: 'addr', label: '問地址', text: '請問現場的地址是？' },
    { key: 'floor', label: '受困樓層', text: '電梯現在卡在幾樓？' },
    { key: 'count', label: '受困人數', text: '裡面總共有幾個人？' },
    { key: 'injury', label: '有無傷病', text: '裡面有沒有人受傷或不舒服？' },
    { key: 'entrance', label: '大樓入口', text: '大樓的大門口開在哪一條路上？' },
    { key: 'manager', label: '按求救鈴', text: '請按電梯裡的緊急求救鈴通知管理員' },
    { key: 'calm', label: '勿自行扳門', text: '請待在裡面不要自己扳門，等消防隊過去' },
    {
      key: 'air',
      label: '安撫不會缺氧',
      text: '電梯不是密閉空間，有通風不會缺氧，請放心',
      showWhenEvent: 'e3',
    },
    {
      key: 'brace',
      label: '靠牆抓扶手',
      text: '請大家靠牆站穩、抓好扶手，不要跳動',
      showWhenEvent: 'e2',
    },
  ],
  c2: [
    { key: 'addr', label: '問地點', text: '請問車禍發生的地點在哪裡？' },
    {
      key: 'sign',
      label: '看路牌門牌',
      text: '你附近看得到路牌或門牌嗎？',
      showAfterKey: 'addr',
    },
    { key: 'count', label: '傷患人數', text: '現場有幾個人受傷？' },
    { key: 'trapped', label: '有無受困', text: '有沒有人被車子壓住或卡住？' },
    { key: 'conscious', label: '意識傷勢', text: '他們意識清楚嗎？哪裡受傷？' },
    { key: 'roadside', label: '移到路邊', text: '能自己走的人請先移到路邊避開車流' },
    { key: 'press', label: '加壓止血', text: '流血的地方請拿乾淨布直接加壓止血' },
    { key: 'hazard', label: '現場危害', text: '現場有沒有漏油或交通危險？' },
    {
      key: 'nosmoke',
      label: '熄菸遠離',
      text: '地上有漏油，請旁邊的人先把菸熄掉站遠一點',
      showAfterKey: 'hazard',
    },
    {
      key: 'blame',
      label: '先顧傷患',
      text: '請雙方先不要吵，先顧傷患，肇事責任交給警方處理',
      showWhenEvent: 'e4',
    },
  ],
  c3: [
    { key: 'addr', label: '問地址樓層', text: '請問現場的完整地址與幾樓？' },
    { key: 'conscious', label: '確認意識', text: '拍他肩膀叫他，有沒有反應？' },
    { key: 'breath', label: '確認呼吸', text: '他有沒有在呼吸？胸口有起伏嗎？' },
    {
      key: 'agonal',
      label: '呼吸正常嗎',
      text: '他的呼吸跟平常一樣正常規律嗎？',
      showAfterKey: 'breath',
    },
    { key: 'speaker', label: '請開擴音', text: '請先開擴音把手機放旁邊，空出雙手' },
    { key: 'cpr', label: '開始壓胸', text: '我現在線上教你做 CPR 壓胸' },
    {
      key: 'cprhow',
      label: '壓胸位置',
      text: '讓他平躺，雙手交疊壓在胸口中央，用力快速壓深 5 到 6 公分並讓胸口回彈',
      showAfterKey: 'cpr',
    },
    {
      key: 'keepgo',
      label: '繼續壓勿停',
      text: '沒關係，請繼續壓胸不要停下來！',
      showWhenEvent: 'e2',
    },
    { key: 'access', label: '請人先開門', text: '請家屬先下樓開大門並按住電梯接應救護車' },
    { key: 'aed', label: '詢問 AED', text: '請問大樓管理室或附近有 AED 嗎？請人去拿' },
    {
      key: 'aeduse',
      label: '指導用 AED',
      text: '打開 AED 電源，照語音指示貼上貼片',
      showWhenEvent: 'e3',
    },
  ],
};

function renderQuickAsk(): void {
  const container = getEl('quickAsk');
  const session = appState.session;
  if (!session || session.isDone || session.arrivalStage > 0) {
    container.classList.add('hide');
    container.textContent = '';
    return;
  }

  const allPrompts = QUICK_PROMPTS[session.caseData.id] ?? [];
  const visible = allPrompts.filter((item) => {
    if (item.showAfterKey && !session.askedKeys.has(item.showAfterKey)) return false;
    if (item.showWhenEvent && session.triggeredEvents[item.showWhenEvent] !== 2) return false;
    return true;
  });

  if (!visible.length) {
    container.classList.add('hide');
    return;
  }

  // 未問過且事件觸發的優先排前面，已問過的排到後方並淡化
  const sorted = [...visible].sort((a, b) => {
    const aAsked = session.askedKeys.has(a.key) ? 1 : 0;
    const bAsked = session.askedKeys.has(b.key) ? 1 : 0;
    if (aAsked !== bAsked) return aAsked - bAsked;
    const aUrgent = a.showWhenEvent ? 0 : 1;
    const bUrgent = b.showWhenEvent ? 0 : 1;
    return aUrgent - bUrgent;
  });

  container.textContent = '';
  for (const prompt of sorted) {
    const isAsked = session.askedKeys.has(prompt.key);
    const btn = createElement(
      'button',
      `qa-btn${isAsked ? ' asked' : prompt.showWhenEvent ? ' urgent' : ''}`,
      `${isAsked ? '✓ ' : ''}${prompt.label}`
    );
    btn.type = 'button';
    btn.disabled = session.isBusy;
    btn.title = prompt.text;
    btn.onclick = () => {
      if (!appState.session || appState.session.isBusy || appState.session.isDone) return;
      getInput('say').value = prompt.text;
      sendDispatcherMessage();
    };
    container.appendChild(btn);
  }
  container.classList.remove('hide');
}

/* ============ 應用程式狀態 ============ */

interface DispatchAppState {
  dispatcherName: string;
  callIndex: number;
  session: CallSession | null;
  results: Record<string, CaseResult>;
  selectedVehicles: Set<VehicleId>;
  tickInterval: ReturnType<typeof setInterval> | null;
  nextCallTimeout: ReturnType<typeof setTimeout> | null;
  lastRecordedEntryId: string | null;
  lastRecordedRank: number | null;
}

const appState: DispatchAppState = {
  dispatcherName: '',
  callIndex: -1,
  session: null,
  results: {},
  selectedVehicles: new Set(),
  tickInterval: null,
  nextCallTimeout: null,
  lastRecordedEntryId: null,
  lastRecordedRank: null,
};

let toastTimer: ReturnType<typeof setTimeout> | null = null;

function showScreen(screenId: 'start' | 'console'): void {
  for (const id of ['start', 'console']) {
    getEl(id).classList.toggle('hide', id !== screenId);
  }
}

function showView(viewId: string): void {
  getEl('bodyRow').classList.toggle('wide', viewId === 'vDeb');
  if (viewId === 'vDeb') {
    getEl('toast').classList.add('hide');
    getEl('vDeb').scrollTop = 0;
  }
  for (const id of ['vIdle', 'vRing', 'vCall', 'vDeb']) {
    getEl(id).classList.toggle('hide', id !== viewId);
  }
}

function showToast(text: string): void {
  const toastEl = getEl('toast');
  toastEl.textContent = text;
  toastEl.classList.remove('hide');
  if (toastTimer != null) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.add('hide'), 2200);
}

function renderSoundButton(): void {
  getEl('snd').textContent = isSoundOn() ? '🔔' : '🔕';
}

function clearPendingLifecycle(): void {
  if (appState.nextCallTimeout != null) {
    clearTimeout(appState.nextCallTimeout);
    appState.nextCallTimeout = null;
  }
  if (appState.tickInterval != null) {
    clearInterval(appState.tickInterval);
    appState.tickInterval = null;
  }
  ringStop();
  metroStop(getEl('tMet'));
  clearCallTimers(appState.session);
}

/** 建立新的一通電話工作階段 */
function createCallSession(caseData: CaseDefinition): CallSession {
  return {
    caseData,
    pickedAtMs: Date.now(),
    dispatchedAtSec: null,
    askedKeys: new Set(),
    log: [],
    isBusy: true,
    form: null,
    dispatchedVehicles: new Set(),
    dispatchWaves: [],
    askedAtSec: {},
    triggeredEvents: {},
    firstDispatchedAddress: '',
    usedTools: new Set(),
    urgeCount: 0,
    arrivalStage: 0,
    arrivalStageAtSec: 0,
    etaSec: 0,
    lastCallerMessageMs: 0,
    lastBgMs: 0,
    panicCount: 0,
    lastTurnWasPanic: false,
    isSoothed: false,
    lostCrewStage: 0,
    entranceSearchStage: 0,
    entranceSearchAtSec: 0,
    entranceStatus: '',
    sirenPlayed: false,
    addressAutoFilled: false,
    isFastForwarded: false,
    isDone: false,
    endReason: null,
    endSec: 0,
    hangConfirmPending: false,
    locationRequestedAtSec: null,
    locationCompleted: false,
    locatedByCellTower: false,
    locatedByKey: '',
    volunteerNotifiedAtSec: null,
    volunteerArrived: false,
    volunteerArrivedAtSec: 0,
    volunteerScriptIndex: 0,
    volunteerBlockedAtDoor: false,
    volunteerBlockedAtSec: 0,
    volunteerLostCount: 0,
    variant: caseData.id === 'c2' && Math.random() < 0.5 ? 'trap' : '',
    lastFormType: '',
    chatRepeatCounts: {},
    lostReplyCount: 0,
    completedBgCues: {},
    completedBgActions: {},
    easterEggs: new Map(),
    easterEggCounts: {},
    sentEggRadios: new Set(),
    sentEggBgs: new Set(),
    pendingTimers: new Set(),
  };
}

/* ============ 車輛列與工具列 ============ */

function renderVehicleRail(): void {
  const rail = getEl('rail');
  rail.querySelectorAll('.veh').forEach((node) => node.remove());
  const session = appState.session;

  for (const vehicle of VEHICLES) {
    const btn = createElement('button', 'veh');
    btn.type = 'button';
    btn.innerHTML = renderVehicleIcon(vehicle.iconKey);
    btn.appendChild(createElement('div', 'code', vehicle.code));
    const isOut = Boolean(session && session.dispatchedVehicles.has(vehicle.id));
    btn.appendChild(createElement('div', 'st', isOut ? '出勤' : '待命'));
    if (isOut) btn.classList.add('out');
    else if (appState.selectedVehicles.has(vehicle.id)) btn.classList.add('sel');
    btn.setAttribute('aria-label', `${vehicle.code} ${vehicle.name}`);
    btn.onclick = () => {
      showToast(`${vehicle.code}｜${vehicle.name}｜${vehicle.purpose}`);
      if (!appState.session || appState.session.dispatchedVehicles.has(vehicle.id)) return;
      if (appState.selectedVehicles.has(vehicle.id)) appState.selectedVehicles.delete(vehicle.id);
      else appState.selectedVehicles.add(vehicle.id);
      renderVehicleRail();
      renderSelectedVehicles();
    };
    rail.appendChild(btn);
  }
}

function renderSelectedVehicles(): void {
  const container = getEl('selV');
  container.textContent = '';
  const session = appState.session;
  const dispatched = session ? session.dispatchedVehicles : new Set<VehicleId>();

  if (!appState.selectedVehicles.size && !dispatched.size) {
    container.appendChild(createElement('span', 'note', '尚未選取車輛'));
  }
  for (const vehicle of VEHICLES) {
    if (dispatched.has(vehicle.id)) {
      container.appendChild(createElement('span', 'chip no', `${vehicle.code} 出勤中`));
    }
  }
  for (const vehicle of VEHICLES) {
    if (appState.selectedVehicles.has(vehicle.id)) {
      container.appendChild(createElement('span', 'chip am', `${vehicle.code} ${vehicle.name}`));
    }
  }

  const totalCount = appState.selectedVehicles.size + dispatched.size;
  getEl('tabF').textContent = totalCount ? `派遣單（${totalCount}車）` : '派遣單';
  if (session && session.dispatchedAtSec != null) {
    getEl('disp').classList.toggle('hide', !appState.selectedVehicles.size);
  }
}

function renderTools(): void {
  const session = appState.session;
  const isActive = Boolean(session && !session.isDone);
  for (const id of ['tMet', 'tPol', 'tLoc', 'tVol']) {
    getButton(id).disabled = !isActive;
  }
  getEl('tVol').classList.toggle(
    'on',
    Boolean(session && session.volunteerNotifiedAtSec != null && !session.volunteerArrived)
  );
  getEl('tVol').classList.toggle('done', Boolean(session && session.volunteerArrived));
  getEl('tMet').classList.toggle('on', isMetroRunning());
  getEl('tPol').classList.toggle('done', Boolean(session && session.usedTools.has('police')));
  getEl('tLoc').classList.toggle(
    'on',
    Boolean(session && session.locationRequestedAtSec != null && !session.locationCompleted)
  );
  getEl('tLoc').classList.toggle('done', Boolean(session && session.locationCompleted));
}

function switchTab(tab: 'chat' | 'form'): void {
  if (tab === 'chat') getEl('tabC').textContent = '通話';
  getEl('tabC').classList.toggle('on', tab === 'chat');
  getEl('tabF').classList.toggle('on', tab === 'form');
  getEl('pChat').classList.toggle('hide', tab !== 'chat');
  getEl('form').classList.toggle('hide', tab !== 'form');
}

/* ============ 聊天氣泡與背景聲 ============ */

const ROLE_LABELS: Readonly<Record<Exclude<MessageRole, 's'>, string>> = {
  d: '派遣員（你）',
  c: '報案人',
  r: '📻 無線電',
  f: '現場人員（電話中）',
  t: '系統',
  v: 'CPR 志願者',
  b: '🎙 背景聲（電話收到）',
};

function appendMessage(role: MessageRole, text: string): HTMLDivElement {
  const bubble = createElement('div', `msg ${role}`);
  if (role !== 's') {
    bubble.appendChild(createElement('small', null, ROLE_LABELS[role]));
  }
  bubble.appendChild(document.createTextNode(text));
  const chatEl = getEl('chat');
  chatEl.appendChild(bubble);
  chatEl.scrollTop = chatEl.scrollHeight;

  if (role !== 's' && appState.session) {
    appState.session.log.push({ role, text });
    if (role === 'c') appState.session.lastCallerMessageMs = Date.now();
  }
  if (role === 'c' && getEl('pChat').classList.contains('hide')) {
    getEl('tabC').textContent = '通話 ●';
  }
  return bubble;
}

function appendBackground(session: CallSession, text: string): void {
  appendMessage('b', text);
  session.lastBgMs = Date.now();
}

function playSirenBackground(session: CallSession): void {
  if (session.sirenPlayed) return;
  session.sirenPlayed = true;
  appendBackground(
    session,
    session.caseData.id === 'c1' ? '（消防車警笛聲由遠而近）' : '（救護車警笛聲越來越近）'
  );
}

function playArrivalBackground(session: CallSession): void {
  const eggWithBg = getSortedEasterEggs(session).find((egg) => Boolean(egg.arriveBg));
  if (eggWithBg?.arriveBg) {
    appendBackground(session, eggWithBg.arriveBg);
    return;
  }
  const caseId = session.caseData.id;
  if (caseId === 'c1') {
    appendBackground(
      session,
      session.askedKeys.has('manager')
        ? '管理員：消防隊在這邊！是這一部電梯，3 樓跟 4 樓中間！'
        : '（電梯外傳來敲門聲）裡面的人聽得到嗎？消防隊來了！'
    );
  } else if (caseId === 'c2') {
    appendBackground(session, '路人：這邊這邊！在這裡！');
  } else {
    appendBackground(
      session,
      session.askedKeys.has('access')
        ? '媽媽：在這邊在這邊！4 樓！快！'
        : '（樓下傳來喊聲）喂？是誰叫消防隊的？門怎麼鎖著…有人嗎？'
    );
  }
}

function tickBackgroundCues(session: CallSession, elapsedSec: number): void {
  if (session.arrivalStage > 0) return;
  if (session.lastBgMs && Date.now() - session.lastBgMs < 6000) return;
  if (Date.now() - session.lastCallerMessageMs < 2500) return;

  const cues = BACKGROUND_CUES[session.caseData.id] ?? [];
  for (let index = 0; index < cues.length; index += 1) {
    if (session.completedBgCues[index]) continue;
    const cue = cues[index];
    if (session.caseData.id === 'c3' && session.volunteerArrived && cue.after !== 'pick') {
      session.completedBgCues[index] = true;
      continue;
    }
    const baseSec =
      cue.after === 'pick'
        ? 0
        : cue.after === 'dispatch'
          ? session.dispatchedAtSec
          : session.askedAtSec[cue.after];
    if (baseSec == null || elapsedSec - baseSec < cue.delaySec) continue;
    session.completedBgCues[index] = true;
    appendBackground(session, cue.text);
    return;
  }

  if (
    session.dispatchedAtSec != null &&
    !session.sirenPlayed &&
    session.lostCrewStage !== 1 &&
    session.entranceSearchStage !== 1 &&
    elapsedSec >= session.etaSec - 12
  ) {
    playSirenBackground(session);
  }
}

function triggerActionBackground(session: CallSession, newlyAskedKeys: string[]): void {
  const actionMap = BACKGROUND_ACTIONS[session.caseData.id] ?? {};
  const key = newlyAskedKeys.find((item) => Boolean(actionMap[item]) && !session.completedBgActions[item]);
  if (!key) return;
  if (session.caseData.id === 'c3' && session.volunteerArrived && key !== 'aeduse') return;
  session.completedBgActions[key] = true;
  scheduleCallTimer(
    session,
    () => {
      if (appState.session === session) {
        appendBackground(session, resolveVariantText(session, actionMap[key]));
      }
    },
    1200
  );
}

/* ============ 通話輸入與回覆流程 ============ */

const isVolunteerOnPhone = (session: CallSession): boolean =>
  session.volunteerArrived && session.arrivalStage === 0;

function tryAutoFillAddress(session: CallSession): void {
  if (!session.addressAutoFilled && session.askedKeys.has(session.caseData.addressKey)) {
    session.addressAutoFilled = true;
    getInput('fAddr').value = session.caseData.addressText;
    showToast('📍 地址已自動帶入派遣單');
  }
}

function sendDispatcherMessage(): void {
  const session = appState.session;
  if (!session || session.isBusy || session.isDone) return;

  const inputEl = getInput('say');
  const text = inputEl.value.trim().slice(0, 200);
  if (!text) return;
  inputEl.value = '';
  appendMessage('d', text);
  session.isBusy = true;
  renderQuickAsk();

  const { caseData } = session;
  const instructionKeys = new Set(
    caseData.topics.filter((topic) => topic.isInstruction).map((topic) => topic.key)
  );
  let matchedKeys = matchCaseTopics(session, text);

  const eggHit = matchChatEasterEgg(session, text);
  const eggActive = Boolean(eggHit && (eggHit.override || !matchedKeys.length));
  if (eggHit?.override) matchedKeys = [];
  if (eggActive && eggHit) registerEasterEgg(session, eggHit);
  if (matchedKeys.includes('soothe')) session.isSoothed = true;

  const volunteerTalking = isVolunteerOnPhone(session);
  const shouldPanic =
    !eggActive &&
    !volunteerTalking &&
    !matchedKeys.some((key) => instructionKeys.has(key)) &&
    !session.isSoothed &&
    session.arrivalStage === 0 &&
    session.panicCount < 2 &&
    !session.lastTurnWasPanic &&
    Math.random() < caseData.panicChance;
  session.lastTurnWasPanic = shouldPanic;

  const typingBubble = createElement('div', `msg ${volunteerTalking ? 'v' : 'c'}`, '…');
  const chatEl = getEl('chat');
  chatEl.appendChild(typingBubble);
  chatEl.scrollTop = chatEl.scrollHeight;

  const delayMs = eggActive
    ? 450 + Math.random() * 300
    : shouldPanic
      ? 600
      : 500 + Math.random() * 500;
  scheduleCallTimer(
    session,
    () => {
      typingBubble.remove();
      if (appState.session !== session || session.isDone) return;

      let replyText = '';
      if (eggActive && eggHit) {
        const hitCount = (session.easterEggCounts[eggHit.id] =
          (session.easterEggCounts[eggHit.id] || 0) + 1);
        if (volunteerTalking) {
          replyText = VOLUNTEER_EGG_LINES[(hitCount - 1) % VOLUNTEER_EGG_LINES.length];
        } else if (Array.isArray(eggHit.reply)) {
          replyText = eggHit.reply[(hitCount - 1) % eggHit.reply.length];
        } else {
          replyText = eggHit.reply ?? '';
        }
      } else if (shouldPanic) {
        matchedKeys = [];
        replyText = caseData.panicLines[session.panicCount % caseData.panicLines.length];
        session.panicCount += 1;
      } else {
        replyText = volunteerTalking
          ? buildVolunteerReply(session, matchedKeys, text)
          : buildScriptedReply(session, matchedKeys, text);
      }

      const previouslyAsked = new Set(session.askedKeys);
      const topicByKey = new Map(caseData.topics.map((topic) => [topic.key, topic]));
      for (const key of matchedKeys) {
        const topic = topicByKey.get(key);
        if (topic && (isGateSatisfied(session, topic.requires) || matchedKeys.includes(topic.requires ?? ''))) {
          session.askedKeys.add(key);
        }
      }
      if (isMetroRunning() && session.askedKeys.has('cpr') && topicByKey.has('metro')) {
        session.askedKeys.add('metro');
      }

      const elapsedSec = Math.floor((Date.now() - session.pickedAtMs) / 1000);
      for (const key of session.askedKeys) {
        if (session.askedAtSec[key] == null) session.askedAtSec[key] = elapsedSec;
      }

      let lookupMatchedKey: string | null = null;
      if (caseData.locationLookupKeys && !session.askedKeys.has('sign')) {
        for (const key of Object.keys(caseData.locationLookupKeys)) {
          if (session.askedKeys.has(key)) {
            session.askedKeys.add('sign');
            session.askedAtSec.sign = elapsedSec;
            session.locatedByKey = key;
            lookupMatchedKey = key;
            break;
          }
        }
      }

      appendMessage(volunteerTalking ? 'v' : 'c', replyText);
      if (eggActive && eggHit?.bgLine && !volunteerTalking && !session.sentEggBgs.has(eggHit.id)) {
        session.sentEggBgs.add(eggHit.id);
        const eggBgLine = eggHit.bgLine;
        scheduleCallTimer(
          session,
          () => {
            if (appState.session === session) appendBackground(session, eggBgLine);
          },
          1100
        );
      }

      if (!shouldPanic) {
        const newlyAsked = [...session.askedKeys].filter((key) => !previouslyAsked.has(key));
        triggerActionBackground(session, newlyAsked);
      }
      if (lookupMatchedKey && caseData.locationLookupKeys) {
        appendMessage(
          't',
          `📍 系統以${caseData.locationLookupKeys[lookupMatchedKey]}查得位置：${caseData.addressText}`
        );
      }
      session.isBusy = false;
      tryAutoFillAddress(session);
      renderQuickAsk();
    },
    delayMs
  );
}

/* ============ 無線電、抵達與計時迴圈 ============ */

/** 格式化出勤無線電通報 */
function buildDispatchRadio(
  vehicleIds: VehicleId[],
  caseData: CaseDefinition,
  isAls: boolean
): string {
  const ambulances = vehicleIds.filter((id) => id === '91' || id === '92');
  if (ambulances.length === vehicleIds.length) {
    return ambulances.map((id) => `利民 ${getVehicleCode(id)}救護出勤`).join('\n');
  }
  const personnelCount = vehicleIds.reduce(
    (sum, id) => sum + (VEHICLE_CREW_SIZE[id] || 2) + (isAls && (id === '91' || id === '92') ? 1 : 0),
    0
  );
  return `利民 安和分隊 出動${vehicleIds.length}車${personnelCount}人 由${caseData.squadLeader}帶隊出動`;
}

/** 產生現場人員抵達後的接手台詞（含彩蛋優先吐槽） */
function buildCrewArrivalLine(session: CallSession): string {
  const eggWithCrew = getSortedEasterEggs(session).find((egg) => Boolean(egg.crewLine));
  if (eggWithCrew?.crewLine) {
    return typeof eggWithCrew.crewLine === 'function'
      ? eggWithCrew.crewLine(session)
      : eggWithCrew.crewLine;
  }
  const criticalTopics = session.caseData.topics.filter((topic) => topic.critical);
  const hitRatio =
    criticalTopics.filter((topic) => session.askedKeys.has(topic.key)).length / criticalTopics.length;
  const firstAddrOk = isAddressMatch(session.caseData, session.firstDispatchedAddress);
  if (hitRatio >= 0.75 && firstAddrOk) return '喂，沒事，我們到了，我們接手就可以了，感謝你！';
  if (hitRatio < 0.4 || !firstAddrOk) {
    return '喂？派遣台嗎？現場跟你報的差很多，我們找了半天…算了，我們接手，先這樣。';
  }
  return '喂，我們到了，這邊我們接手。下次現場狀況可以再問清楚一點。';
}

function tickCallLoop(): void {
  const session = appState.session;
  if (!session || session.isDone) return;
  const elapsedSec = Math.floor((Date.now() - session.pickedAtMs) / 1000);
  getEl('tm').textContent = formatDuration(elapsedSec);

  if (
    session.locationRequestedAtSec != null &&
    !session.locationCompleted &&
    elapsedSec - session.locationRequestedAtSec >= 20
  ) {
    session.locationCompleted = true;
    appendMessage('t', `📍 手機定位結果：${session.caseData.cellLocationText}`);
    if (!session.askedKeys.has('sign')) session.locatedByCellTower = true;
    if (session.caseData.topics.some((topic) => topic.key === 'sign')) {
      session.askedKeys.add('sign');
      if (session.askedAtSec.sign == null) session.askedAtSec.sign = elapsedSec;
    }
    renderTools();
    tryAutoFillAddress(session);
    renderQuickAsk();
  }

  if (
    session.volunteerNotifiedAtSec != null &&
    !session.volunteerArrived &&
    session.arrivalStage === 0 &&
    elapsedSec - session.volunteerNotifiedAtSec >= 40
  ) {
    const accessSec = session.askedAtSec.access;
    if (
      accessSec != null &&
      (!session.volunteerBlockedAtDoor ||
        elapsedSec - Math.max(accessSec, session.volunteerBlockedAtSec) >= 5)
    ) {
      session.volunteerArrived = true;
      session.volunteerArrivedAtSec = elapsedSec;
      session.volunteerScriptIndex = 0;
      appendMessage(
        't',
        '🦺 CPR 志願者已進到屋內，接手壓胸、帶來 AED，並協助安撫與指導家屬。之後由志願者接聽電話、回答你的問題'
      );
      renderTools();
    } else if (accessSec == null && !session.volunteerBlockedAtDoor) {
      session.volunteerBlockedAtDoor = true;
      session.volunteerBlockedAtSec = elapsedSec;
      appendMessage('t', '🦺 CPR 志願者已到樓下，但鐵門鎖著，進不來');
      appendBackground(session, '（樓下對講機一直響）…媽，是不是有人在按門鈴？');
    }
  }

  if (
    session.volunteerArrived &&
    session.arrivalStage === 0 &&
    session.volunteerScriptIndex < VOLUNTEER_SCRIPT.length &&
    elapsedSec - session.volunteerArrivedAtSec >= VOLUNTEER_SCRIPT[session.volunteerScriptIndex].delaySec
  ) {
    appendBackground(session, VOLUNTEER_SCRIPT[session.volunteerScriptIndex].text);
    session.volunteerScriptIndex += 1;
  }

  tickBackgroundCues(session, elapsedSec);

  if (session.dispatchedAtSec != null && session.dispatchWaves.length > 0) {
    const firstWaveVehicles = session.dispatchWaves[0].vehicles;
    if (session.arrivalStage === 0) {
      const addrOkNow = isAddressMatch(session.caseData, getInput('fAddr').value);
      if (session.lostCrewStage === 1) {
        if (addrOkNow) {
          session.lostCrewStage = 2;
          session.etaSec = elapsedSec + (session.isFastForwarded ? 3 : 25);
          appendMessage('s', '— 地址已更正，車隊轉往現場 —');
        } else {
          getEl('callNo').textContent = '⚠ 現場查無案件';
        }
      } else if (elapsedSec >= session.etaSec) {
        const markArrived = (): void => {
          playSirenBackground(session);
          session.arrivalStage = 1;
          session.arrivalStageAtSec = elapsedSec;
          appendMessage(
            'r',
            isAmbulanceOnly(firstWaveVehicles)
              ? `利民 ${firstWaveVehicles.map(getVehicleCode).join('、')} 到達救護現場`
              : '利民 安和人車抵達現場 下車察看'
          );
          getEl('callNo').textContent = '現場人員已抵達';
          getEl('ff').classList.add('hide');
          renderQuickAsk();
          playArrivalBackground(session);
        };

        if (!addrOkNow) {
          session.lostCrewStage = 1;
          appendMessage(
            'r',
            `利民 ${
              isAmbulanceOnly(firstWaveVehicles) ? getVehicleCode(firstWaveVehicles[0]) : '安和人車'
            } 到達現場查無案件 請再確認地址`
          );
        } else if (
          session.caseData.id === 'c1' &&
          session.entranceSearchStage === 0 &&
          !session.askedKeys.has('entrance')
        ) {
          session.entranceSearchStage = 1;
          session.entranceSearchAtSec = elapsedSec;
          appendMessage(
            'r',
            `利民 ${
              isAmbulanceOnly(firstWaveVehicles) ? getVehicleCode(firstWaveVehicles[0]) : '安和人車'
            }呼叫 請利民協助確認大廈入口位置 目前沿路搜尋中`
          );
          getEl('callNo').textContent = '🔎 尋找大樓入口中';
        } else if (session.entranceSearchStage === 1) {
          const entranceAskedSec = session.askedAtSec.entrance;
          const searchTimedOut =
            elapsedSec - session.entranceSearchAtSec >= (session.isFastForwarded ? 4 : 20);
          const entranceAnswered =
            entranceAskedSec != null &&
            elapsedSec - Math.max(entranceAskedSec, session.entranceSearchAtSec) >= 6;
          if (searchTimedOut || entranceAnswered) {
            session.entranceStatus = session.askedKeys.has('entrance') ? 'late' : 'no';
            session.entranceSearchStage = 2;
            markArrived();
          }
        } else {
          if (!session.entranceStatus) session.entranceStatus = 'pre';
          markArrived();
        }
      }

      if (session.arrivalStage === 0 && session.lostCrewStage !== 1 && session.entranceSearchStage !== 1) {
        getEl('callNo').textContent = `抵達倒數 ${formatDuration(Math.max(0, session.etaSec - elapsedSec))}`;
      }
    } else if (
      session.arrivalStage === 1 &&
      elapsedSec - session.arrivalStageAtSec >= (session.isFastForwarded ? 2 : 8)
    ) {
      session.arrivalStage = 2;
      session.arrivalStageAtSec = elapsedSec;
      appendMessage('f', buildCrewArrivalLine(session));
    } else if (
      session.arrivalStage === 2 &&
      elapsedSec - session.arrivalStageAtSec >= (session.isFastForwarded ? 3 : 4)
    ) {
      finishCall(session, 'crew');
      return;
    }
  }

  if (
    session.isBusy ||
    session.arrivalStage > 0 ||
    session.isFastForwarded ||
    Date.now() - session.lastCallerMessageMs < 5000
  ) {
    return;
  }

  if (session.dispatchedAtSec == null) {
    const { urge } = session.caseData;
    if (
      session.urgeCount < urge.lines.length &&
      elapsedSec >= urge.firstSec + urge.intervalSec * session.urgeCount
    ) {
      appendMessage('c', urge.lines[session.urgeCount]);
      session.urgeCount += 1;
    }
    return;
  }

  if (session.volunteerArrived) return;

  for (const event of session.caseData.events) {
    if (session.triggeredEvents[event.id]) continue;
    const baseSec =
      event.after === 'dispatch' ? session.dispatchedAtSec : session.askedAtSec[event.after];
    if (baseSec == null || elapsedSec - baseSec < event.delaySec) continue;
    const unlessList = event.unless ? (Array.isArray(event.unless) ? event.unless : [event.unless]) : [];
    if (unlessList.some((key) => session.askedKeys.has(key))) {
      session.triggeredEvents[event.id] = 1;
      continue;
    }
    session.triggeredEvents[event.id] = 2;
    appendMessage('c', resolveVariantText(session, event.say));
    renderQuickAsk();
    break;
  }
}

/* ============ 案件進線、接聽、結算與重開流程 ============ */

function renderStartLeaderboard(): void {
  const container = document.getElementById('startLb');
  if (!container) return;
  container.textContent = '';
  container.appendChild(
    buildDispatchLeaderboardCard({
      entries: loadDispatchLeaderboard(),
      onClear: renderStartLeaderboard,
    })
  );
}

function renderFinalWithLeaderboard(): void {
  renderFinalView({
    dispatcherName: appState.dispatcherName,
    results: appState.results,
    onRestart: restartShift,
    showView,
    leaderboard: {
      entries: loadDispatchLeaderboard(),
      currentEntryId: appState.lastRecordedEntryId,
      rank: appState.lastRecordedRank,
      onClearLeaderboard: () => {
        appState.lastRecordedEntryId = null;
        appState.lastRecordedRank = null;
        renderStartLeaderboard();
        renderFinalWithLeaderboard();
      },
    },
  });
}

function restartShift(): void {
  clearPendingLifecycle();
  storageSet('res119', '');
  appState.callIndex = -1;
  appState.session = null;
  appState.results = {};
  appState.selectedVehicles = new Set();
  appState.lastRecordedEntryId = null;
  appState.lastRecordedRank = null;
  renderStartLeaderboard();
  showScreen('start');
}

function advanceToNextCall(): void {
  clearPendingLifecycle();
  appState.callIndex += 1;
  appState.selectedVehicles = new Set();
  appState.session = null;
  renderVehicleRail();

  if (appState.callIndex >= CASES.length) {
    getEl('prog').textContent = '完成';
    storageSet('res119', '');
    if (!appState.lastRecordedEntryId) {
      const summary = calculateShiftSummary(appState.results);
      const uniqueEggIds = new Set<string>();
      for (const caseData of CASES) {
        for (const egg of appState.results[caseData.id]?.eggs ?? []) {
          uniqueEggIds.add(egg.id);
        }
      }
      const recorded = recordDispatchScore(
        appState.dispatcherName,
        summary.averageScore,
        appState.results,
        uniqueEggIds.size
      );
      appState.lastRecordedEntryId = recorded.entryId;
      appState.lastRecordedRank = recorded.rank;
      renderStartLeaderboard();
    }
    renderFinalWithLeaderboard();
    return;
  }

  getEl('prog').textContent = `${appState.callIndex + 1}/${CASES.length}`;
  showView('vIdle');
  getEl('idleNote').textContent = `第 ${appState.callIndex + 1} / ${CASES.length} 通即將進線`;
  appState.nextCallTimeout = setTimeout(() => {
    appState.nextCallTimeout = null;
    getEl('ringT').textContent = `119 進線（第 ${appState.callIndex + 1} 通）`;
    showView('vRing');
    ringStart();
  }, 1800);
}

function finishCall(session: CallSession, endReason: CallEndReason): void {
  if (session.isDone) return;
  session.isDone = true;
  session.endReason = endReason;
  session.endSec = Math.floor((Date.now() - session.pickedAtMs) / 1000);
  clearPendingLifecycle();
  renderTools();
  renderQuickAsk();
  getEl('hang').classList.add('hide');
  getEl('ff').classList.add('hide');

  session.form = {
    type: getSelect('fType').value,
    addr: getInput('fAddr').value.trim().slice(0, 80),
    phone: getInput('fPhone').value.trim().slice(0, 30),
    cnt: getInput('fCnt').value.trim().slice(0, 5),
    als: Boolean(getInput('fALS').checked),
    note: getTextarea('fNote').value.trim().slice(0, 200),
    veh: VEHICLES.filter((vehicle) => session.dispatchedVehicles.has(vehicle.id)).map(
      (vehicle) => vehicle.id
    ),
  };

  const result = endReason === 'nodispatch' ? gradeNoDispatch(session) : gradeCall(session);
  appState.results[session.caseData.id] = result;
  storageSet('res119', JSON.stringify({ name: appState.dispatcherName, results: appState.results }));
  renderDebriefView({
    caseData: session.caseData,
    result,
    callIndex: appState.callIndex,
    onNext: advanceToNextCall,
    showView,
  });
}

function startShift(): void {
  const nameInput = getInput('nm');
  const typedName = nameInput.value.trim();
  const name = typedName || DEFAULT_DISPATCHER_NAME;
  nameInput.classList.remove('err');
  ensureAudio();
  appState.dispatcherName = name;
  appState.lastRecordedEntryId = null;
  appState.lastRecordedRank = null;
  if (typedName) {
    storageSet('nm119', typedName);
  }
  appState.results = {};
  appState.callIndex = -1;

  try {
    const saved: unknown = JSON.parse(storageGet('res119') || 'null');
    if (isValidSavedShift(saved) && saved.name === name) {
      const completedCount = Object.keys(saved.results).length;
      if (
        completedCount > 0 &&
        completedCount < CASES.length &&
        CASES.slice(0, completedCount).every((caseData) => Boolean(saved.results[caseData.id]))
      ) {
        appState.results = saved.results;
        appState.callIndex = completedCount - 1;
        setTimeout(() => showToast(`歡迎回來，從第 ${completedCount + 1} 通繼續`), 300);
      }
    }
  } catch {
    // 忽略毀損或舊版本的本機存檔
  }

  showScreen('console');
  renderVehicleRail();
  advanceToNextCall();
}

/* ============ 事件綁定與初始化 ============ */

const nameInputEl = getInput('nm');
nameInputEl.value = storageGet('nm119') || '';
nameInputEl.addEventListener('input', () => nameInputEl.classList.remove('err'));
nameInputEl.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && !event.isComposing) {
    event.preventDefault();
    startShift();
  }
});
document.querySelectorAll<HTMLButtonElement>('.nick-chip').forEach((btn) => {
  btn.onclick = () => {
    const nick = btn.dataset.nick || DEFAULT_DISPATCHER_NAME;
    nameInputEl.value = nick;
    nameInputEl.classList.remove('err');
  };
});
getButton('go').onclick = startShift;
renderStartLeaderboard();

getButton('snd').onclick = () => {
  toggleSound();
  renderSoundButton();
};
renderSoundButton();

function updateClock(): void {
  getEl('clk').textContent = new Date().toTimeString().slice(0, 8);
}
updateClock();
setInterval(updateClock, 1000);

getButton('pick').onclick = () => {
  ringStop();
  const caseData = CASES[appState.callIndex];
  const session = createCallSession(caseData);
  appState.session = session;

  getEl('ff').classList.add('hide');
  renderTools();
  const hangBtn = getButton('hang');
  hangBtn.textContent = '結束通話';
  hangBtn.className = 'btn-s hang-btn';
  getButton('disp').textContent = '🚨 派遣';
  getEl('chat').textContent = '';

  getSelect('fType').value = '';
  getSelect('fType').disabled = false;
  getInput('fAddr').value = '';
  getInput('fAddr').disabled = false;
  getInput('fCnt').value = '';
  getInput('fCnt').disabled = false;
  getTextarea('fNote').value = '';
  getTextarea('fNote').disabled = false;

  const phoneInput = getInput('fPhone');
  phoneInput.value = `${caseData.callerName}　${caseData.phone.replace(/(\d{4})(\d{3})(\d{3})/, '$1-$2-$3')}`;
  phoneInput.disabled = true;

  getInput('fALS').checked = false;
  getEl('warn').textContent = '';
  getEl('sent').classList.add('hide');
  getEl('disp').classList.remove('hide');
  hangBtn.classList.remove('hide');
  getEl('callNo').textContent = `第 ${appState.callIndex + 1} 通`;

  showView('vCall');
  switchTab('chat');
  renderVehicleRail();
  renderSelectedVehicles();

  if (appState.tickInterval != null) clearInterval(appState.tickInterval);
  appState.tickInterval = setInterval(tickCallLoop, 500);

  if (appState.callIndex === 0) {
    appendMessage('s', '— 用打字和報案人對話；資訊夠了，就到「派遣單」派車 —');
  }
  appendMessage('d', '119您好！請問需要消防車還救護車？');
  scheduleCallTimer(
    session,
    () => {
      if (appState.session !== session) return;
      appendMessage('c', caseData.openingLine);
      session.isBusy = false;
      renderQuickAsk();
      getInput('say').focus();
    },
    900
  );
};

getButton('tabC').onclick = () => switchTab('chat');
getButton('tabF').onclick = () => switchTab('form');
getButton('send').onclick = sendDispatcherMessage;
getInput('say').addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && !event.isComposing) {
    event.preventDefault();
    sendDispatcherMessage();
  }
});

getButton('tMet').onclick = () => {
  const session = appState.session;
  if (!session || session.isDone) return;
  if (isMetroRunning()) {
    metroStop(getEl('tMet'));
    renderTools();
    return;
  }
  if (session.caseData.id !== 'c3') {
    const count = (session.easterEggCounts.metWrong = (session.easterEggCounts.metWrong || 0) + 1);
    if (count === 1) showToast('這通電話用不到 CPR 節拍器');
    else if (count === 2) showToast('真的不用壓胸啦，再按要開派對了！');
    else {
      showToast('🎵 本案不需壓胸，別把節拍器當 DJ 台！');
      if (
        registerEasterEgg(session, {
          id: 'tool_metro_spam',
          priority: 38,
          title: '派遣台 DJ',
          desc: '你在非 OHCA 案狂按節拍器，幫現場配了 110 BPM 電音。',
          tip: 'CPR 節拍器僅用於指導心跳停止患者每分鐘 100–120 下壓胸。',
        })
      ) {
        appendMessage('t', '🎵 系統：本案非心跳停止，請勿把節拍器當混音台。');
      }
    }
    return;
  }
  metroStart(() => getEl('tMet').classList.toggle('beat'));
  session.usedTools.add('metro');
  if (session.askedKeys.has('cpr')) {
    if (!session.askedKeys.has('metro')) {
      session.askedKeys.add('metro');
      appendMessage('c', '好，我跟著『答、答、答』的聲音壓！');
    }
  } else {
    showToast('節拍器開始了（每分鐘 110 下），但報案人還不知道要壓胸');
  }
  renderTools();
};

getButton('tPol').onclick = () => {
  const session = appState.session;
  if (!session || session.isDone) return;
  if (session.usedTools.has('police')) {
    showToast('已經通知過警方了');
    return;
  }
  session.usedTools.add('police');
  if (session.caseData.topics.some((topic) => topic.key === 'police')) {
    session.askedKeys.add('police');
  }
  appendMessage('t', '🚓 已通報 110，警方派員前往現場');
  renderTools();
};

getButton('ff').onclick = () => {
  const session = appState.session;
  if (!session || session.isDone || session.dispatchedAtSec == null || session.arrivalStage > 0) return;
  const elapsedSec = Math.floor((Date.now() - session.pickedAtMs) / 1000);
  const lastWaveSec = session.dispatchWaves[session.dispatchWaves.length - 1]?.dispatchedAtSec ?? elapsedSec;
  session.isFastForwarded = true;
  session.etaSec = Math.min(session.etaSec, Math.max(elapsedSec, lastWaveSec + 4));
  getEl('ff').classList.add('hide');
  appendMessage('s', '— 快轉：一段時間後，車隊到了 —');
  session.lastBgMs = 0;

  if (session.volunteerNotifiedAtSec != null && !session.volunteerArrived) {
    if (session.askedAtSec.access != null) {
      session.volunteerArrived = true;
      session.volunteerArrivedAtSec = elapsedSec;
      session.volunteerScriptIndex = VOLUNTEER_SCRIPT.length;
      appendMessage(
        't',
        '🦺 CPR 志願者已先進到屋內，接手壓胸、帶來 AED。之後由志願者接聽電話、回答你的問題'
      );
      renderTools();
    } else if (!session.volunteerBlockedAtDoor) {
      session.volunteerBlockedAtDoor = true;
      session.volunteerBlockedAtSec = elapsedSec;
      appendMessage('t', '🦺 CPR 志願者先到了樓下，但鐵門鎖著，進不來');
    }
  }
};

getButton('tVol').onclick = () => {
  const session = appState.session;
  if (!session || session.isDone) return;
  if (session.volunteerNotifiedAtSec != null) {
    showToast('已經通知過 CPR 志願者了');
    return;
  }
  if (session.caseData.id !== 'c3') {
    const count = (session.easterEggCounts.volWrong = (session.easterEggCounts.volWrong || 0) + 1);
    if (count === 1) showToast('CPR 志願者僅於疑似 OHCA 啟動');
    else if (count === 2) showToast('志願者扛 AED 準備跑了，但這通非 OHCA！');
    else {
      showToast('🦺 志願者群組已標記你為誤觸慣犯');
      registerEasterEgg(session, {
        id: 'tool_vol_spam',
        priority: 38,
        title: '先鋒狼來了',
        desc: '你在非 OHCA 案猛按志願者通知，害大家差點白跑。',
        tip: '急救先鋒僅於疑似心跳停止時啟動，搶在救護車前壓胸與電擊。',
      });
    }
    return;
  }
  session.volunteerNotifiedAtSec = Math.floor((Date.now() - session.pickedAtMs) / 1000);
  session.usedTools.add('pioneer');
  session.askedKeys.add('pioneer');
  appendMessage('t', '🦺 已透過「急救先鋒／聽見AED」通知附近的 CPR 志願者前往現場');
  renderTools();
};

getButton('tLoc').onclick = () => {
  const session = appState.session;
  if (!session || session.isDone) return;
  if (session.locationRequestedAtSec != null) {
    const count = (session.easterEggCounts.locSpam = (session.easterEggCounts.locSpam || 0) + 1);
    if (count >= 3) {
      showToast('📡 基地台已在查了，再按不會變軍用衛星！');
      registerEasterEgg(session, {
        id: 'tool_loc_spam',
        priority: 36,
        title: '定位催促狂',
        desc: '你狂按手機定位鍵，把電信工程師按到滿頭大汗。',
        tip: '手機定位約需 20 秒且有誤差，引導看門牌、路牌或電桿編號更快。',
      });
    } else {
      showToast(session.locationCompleted ? '已經定位過了' : '定位中，請稍候…');
    }
    return;
  }
  session.locationRequestedAtSec = Math.floor((Date.now() - session.pickedAtMs) / 1000);
  session.usedTools.add('locate');
  appendMessage('s', '— 向電信業者調閱手機定位中，約需 20 秒 —');
  renderTools();
};

getButton('disp').onclick = () => {
  const session = appState.session;
  if (!session || session.isDone) return;
  const isFirstWave = session.dispatchedAtSec == null;

  const missingFields: string[] = [];
  if (!getSelect('fType').value) missingFields.push('案件類別');
  if (!getInput('fAddr').value.trim()) missingFields.push('案發地址');
  if (!appState.selectedVehicles.size) missingFields.push('派遣車輛');
  if (missingFields.length) {
    getEl('warn').textContent = `系統無法派遣：缺少「${missingFields.join('」「')}」`;
    return;
  }
  getEl('warn').textContent = '';

  const elapsedSec = Math.round((Date.now() - session.pickedAtMs) / 1000);
  const waveVehicles = VEHICLES.filter((vehicle) => appState.selectedVehicles.has(vehicle.id)).map(
    (vehicle) => vehicle.id
  );
  if (isFirstWave) {
    session.dispatchedAtSec = elapsedSec;
    session.firstDispatchedAddress = getInput('fAddr').value.trim();
    session.etaSec = elapsedSec + session.caseData.etaSec;
  }
  session.dispatchWaves.push({ dispatchedAtSec: elapsedSec, vehicles: waveVehicles });
  for (const id of waveVehicles) session.dispatchedVehicles.add(id);
  appState.selectedVehicles = new Set();

  if (isFirstWave) getEl('ff').classList.remove('hide');
  getButton('disp').textContent = '🚨 加派';
  const hangBtn = getButton('hang');
  hangBtn.textContent = '結束通話';
  hangBtn.className = 'btn-r hang-btn';
  session.hangConfirmPending = false;

  const sentBanner = getEl('sent');
  sentBanner.textContent = `✅ 第一梯次已於 ${formatDuration(
    session.dispatchedAtSec ?? 0
  )} 派遣。你可以繼續通話、補充或修改派遣單、選車加派；現場人員抵達後會接手；你也可以隨時按上方「結束通話」。`;
  sentBanner.classList.remove('hide');
  renderVehicleRail();
  renderSelectedVehicles();
  appendMessage(
    's',
    `— ${isFirstWave ? '已派遣 ' : '已加派 '}${waveVehicles.map(getVehicleCode).join('、')}（${formatDuration(
      elapsedSec
    )}）—`
  );

  if (getSelect('fType').value === 'trauma' && !session.usedTools.has('police')) {
    session.usedTools.add('police');
    if (session.caseData.topics.some((topic) => topic.key === 'police')) {
      session.askedKeys.add('police');
    }
    appendMessage('t', '🚓 案件類別為車禍，系統已自動通知警方前往現場');
    renderTools();
  }

  const formSnapshot: DispatchFormSnapshot = {
    type: getSelect('fType').value,
    addr: getInput('fAddr').value.trim(),
    cnt: getInput('fCnt').value.trim(),
    note: getTextarea('fNote').value.trim(),
  };
  const alsChecked = Boolean(getInput('fALS').checked);
  const eggRadios = evaluateDispatchEasterEggs(session, waveVehicles, formSnapshot, isFirstWave, false);

  scheduleCallTimer(
    session,
    () => {
      if (appState.session === session) {
        appendMessage('r', buildDispatchRadio(waveVehicles, session.caseData, alsChecked));
      }
    },
    2500
  );
  if (eggRadios.length) {
    scheduleCallTimer(
      session,
      () => {
        if (appState.session === session) {
          appendMessage('r', eggRadios.slice(0, 2).join('\n'));
        }
      },
      4500
    );
  }
  if (isFirstWave) switchTab('chat');
};

getButton('hang').onclick = () => {
  const session = appState.session;
  if (!session || session.isDone) return;
  const isNoDispatch = session.dispatchedAtSec == null;
  if (!session.hangConfirmPending) {
    session.hangConfirmPending = true;
    getButton('hang').textContent = isNoDispatch ? '確定不派車？' : '再按一次結束';
    scheduleCallTimer(
      session,
      () => {
        if (appState.session !== session || !session.hangConfirmPending) return;
        session.hangConfirmPending = false;
        getButton('hang').textContent = '結束通話';
      },
      3000
    );
    return;
  }
  finishCall(session, isNoDispatch ? 'nodispatch' : 'hang');
};
