/* ============ 119 派遣模擬器主流程控制器 ============ */
import { sendDispatcherMessage } from './controllers/callRuntime.ts';
import {
  handleDispatchClick,
  handleFastForwardClick,
  handleHangupClick,
  handleLocateClick,
  handleMetronomeClick,
  handlePickCall,
  handlePoliceClick,
  handleVolunteerClick,
} from './controllers/consoleActions.ts';
import type { DispatchAppState, DispatchControllerContext } from './controllers/dispatchContext.ts';
import { CASES } from './data/cases.ts';
import { VEHICLES } from './data/vehicles.ts';
import {
  calculateShiftSummary,
  gradeCall,
  gradeNoDispatch,
  isValidSavedShift,
  renderDebriefView,
  renderFinalView,
} from './engine/grading.ts';
import {
  DISPATCH_NAME_STORAGE_KEY,
  DISPATCH_SHIFT_STORAGE_KEY,
} from '../../utils/storageKeys.ts';
import type { CallEndReason, CallSession, MessageRole } from './types/dispatch.ts';
import {
  appendChatMessage,
  renderQuickAskPanel,
  renderSelectedVehiclesPanel,
  renderToolsPanel,
  renderVehicleRailPanel,
} from './ui/consolePanels.ts';
import {
  getButton,
  getInput,
  getSelect,
  getTextarea,
  initFontScaleSync,
  renderSoundButton,
  showScreen,
  showToast,
  showView,
  switchTab,
} from './ui/domHelpers.ts';
import {
  clearCallTimers,
  ensureAudio,
  getEl,
  metroStop,
  ringStart,
  ringStop,
  storageGet,
  storageSet,
  toggleSound,
} from './utils/dispatch.ts';
import {
  buildDispatchLeaderboardCard,
  DEFAULT_DISPATCHER_NAME,
  loadDispatchLeaderboard,
  recordDispatchScore,
} from './utils/leaderboard.ts';

initFontScaleSync();

/* ============ 應用程式狀態與生命週期 ============ */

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

/* ============ 面板更新薄包裝與控制器上下文 ============ */

function renderQuickAsk(): void {
  renderQuickAskPanel(appState.session, (promptText) => {
    if (!appState.session || appState.session.isBusy || appState.session.isDone) return;
    getInput('say').value = promptText;
    sendDispatcherMessage(controllerCtx);
  });
}

function renderVehicleRail(): void {
  renderVehicleRailPanel(appState.session, appState.selectedVehicles, (vehicle) => {
    showToast(`${vehicle.code}｜${vehicle.name}｜${vehicle.purpose}`);
    if (!appState.session || appState.session.dispatchedVehicles.has(vehicle.id)) return;
    if (appState.selectedVehicles.has(vehicle.id)) appState.selectedVehicles.delete(vehicle.id);
    else appState.selectedVehicles.add(vehicle.id);
    renderVehicleRail();
    renderSelectedVehicles();
  });
}

function renderSelectedVehicles(): void {
  renderSelectedVehiclesPanel(appState.session, appState.selectedVehicles);
}

function renderTools(): void {
  renderToolsPanel(appState.session);
}

function appendMessage(role: MessageRole, text: string): HTMLDivElement {
  return appendChatMessage(appState.session, role, text);
}

const controllerCtx: DispatchControllerContext = {
  state: appState,
  appendMessage,
  renderQuickAsk,
  renderVehicleRail,
  renderSelectedVehicles,
  renderTools,
  finishCall,
};

/* ============ 案件進線、結算與重開流程 ============ */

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
  storageSet(DISPATCH_SHIFT_STORAGE_KEY, '');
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
    storageSet(DISPATCH_SHIFT_STORAGE_KEY, '');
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
  storageSet(DISPATCH_SHIFT_STORAGE_KEY, JSON.stringify({ name: appState.dispatcherName, results: appState.results }));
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
    storageSet(DISPATCH_NAME_STORAGE_KEY, typedName);
  }
  appState.results = {};
  appState.callIndex = -1;

  try {
    const saved: unknown = JSON.parse(storageGet(DISPATCH_SHIFT_STORAGE_KEY) || 'null');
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
nameInputEl.value = storageGet(DISPATCH_NAME_STORAGE_KEY) || '';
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

getButton('pick').onclick = () => handlePickCall(controllerCtx);
getButton('tabC').onclick = () => switchTab('chat');
getButton('tabF').onclick = () => switchTab('form');
getButton('send').onclick = () => sendDispatcherMessage(controllerCtx);
getInput('say').addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && !event.isComposing) {
    event.preventDefault();
    sendDispatcherMessage(controllerCtx);
  }
});

getButton('tMet').onclick = () => handleMetronomeClick(controllerCtx);
getButton('tPol').onclick = () => handlePoliceClick(controllerCtx);
getButton('ff').onclick = () => handleFastForwardClick(controllerCtx);
getButton('tVol').onclick = () => handleVolunteerClick(controllerCtx);
getButton('tLoc').onclick = () => handleLocateClick(controllerCtx);
getButton('disp').onclick = () => handleDispatchClick(controllerCtx);
getButton('hang').onclick = () => handleHangupClick(controllerCtx);
