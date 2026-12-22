/* ============ 119 派遣模擬器主控台按鈕與工具事件 ============ */
import { CASES, VOLUNTEER_SCRIPT } from '../data/cases.ts';
import { getVehicleCode, VEHICLES } from '../data/vehicles.ts';
import { buildDispatchRadio, createCallSession } from '../engine/callSession.ts';
import { evaluateDispatchEasterEggs, registerEasterEgg } from '../engine/easterEggs.ts';
import type { DispatchFormSnapshot } from '../types/dispatch.ts';
import {
  getButton,
  getInput,
  getSelect,
  getTextarea,
  showToast,
  showView,
  switchTab,
} from '../ui/domHelpers.ts';
import {
  formatDuration,
  getEl,
  isMetroRunning,
  metroStart,
  metroStop,
  ringStop,
  scheduleCallTimer,
} from '../utils/dispatch.ts';
import { tickCallLoop } from './callRuntime.ts';
import type { DispatchControllerContext } from './dispatchContext.ts';

export function handlePickCall(ctx: DispatchControllerContext): void {
  ringStop();
  const caseData = CASES[ctx.state.callIndex];
  const session = createCallSession(caseData);
  ctx.state.session = session;

  getEl('ff').classList.add('hide');
  ctx.renderTools();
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
  getEl('callNo').textContent = `第 ${ctx.state.callIndex + 1} 通`;

  showView('vCall');
  switchTab('chat');
  ctx.renderVehicleRail();
  ctx.renderSelectedVehicles();

  if (ctx.state.tickInterval != null) clearInterval(ctx.state.tickInterval);
  ctx.state.tickInterval = setInterval(() => tickCallLoop(ctx), 500);

  if (ctx.state.callIndex === 0) {
    ctx.appendMessage('s', '— 用打字和報案人對話；資訊夠了，就到「派遣單」派車 —');
  }
  ctx.appendMessage('d', '119您好！請問需要消防車還救護車？');
  scheduleCallTimer(
    session,
    () => {
      if (ctx.state.session !== session) return;
      ctx.appendMessage('c', caseData.openingLine);
      session.isBusy = false;
      ctx.renderQuickAsk();
      getInput('say').focus();
    },
    900
  );
}

export function handleMetronomeClick(ctx: DispatchControllerContext): void {
  const session = ctx.state.session;
  if (!session || session.isDone) return;
  if (isMetroRunning()) {
    metroStop(getEl('tMet'));
    ctx.renderTools();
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
        ctx.appendMessage('t', '🎵 系統：本案非心跳停止，請勿把節拍器當混音台。');
      }
    }
    return;
  }
  metroStart(() => getEl('tMet').classList.toggle('beat'));
  session.usedTools.add('metro');
  if (session.askedKeys.has('cpr')) {
    if (!session.askedKeys.has('metro')) {
      session.askedKeys.add('metro');
      ctx.appendMessage('c', '好，我跟著『答、答、答』的聲音壓！');
    }
  } else {
    showToast('節拍器開始了（每分鐘 110 下），但報案人還不知道要壓胸');
  }
  ctx.renderTools();
}

export function handlePoliceClick(ctx: DispatchControllerContext): void {
  const session = ctx.state.session;
  if (!session || session.isDone) return;
  if (session.usedTools.has('police')) {
    showToast('已經通知過警方了');
    return;
  }
  session.usedTools.add('police');
  if (session.caseData.topics.some((topic) => topic.key === 'police')) {
    session.askedKeys.add('police');
  }
  ctx.appendMessage('t', '🚓 已通報 110，警方派員前往現場');
  ctx.renderTools();
}

export function handleFastForwardClick(ctx: DispatchControllerContext): void {
  const session = ctx.state.session;
  if (!session || session.isDone || session.dispatchedAtSec == null || session.arrivalStage > 0) return;
  const elapsedSec = Math.floor((Date.now() - session.pickedAtMs) / 1000);
  const lastWaveSec = session.dispatchWaves[session.dispatchWaves.length - 1]?.dispatchedAtSec ?? elapsedSec;
  session.isFastForwarded = true;
  session.etaSec = Math.min(session.etaSec, Math.max(elapsedSec, lastWaveSec + 4));
  getEl('ff').classList.add('hide');
  ctx.appendMessage('s', '— 快轉：一段時間後，車隊到了 —');
  session.lastBgMs = 0;

  if (session.volunteerNotifiedAtSec != null && !session.volunteerArrived) {
    if (session.askedAtSec.access != null) {
      session.volunteerArrived = true;
      session.volunteerArrivedAtSec = elapsedSec;
      session.volunteerScriptIndex = VOLUNTEER_SCRIPT.length;
      ctx.appendMessage(
        't',
        '🦺 CPR 志願者已先進到屋內，接手壓胸、帶來 AED。之後由志願者接聽電話、回答你的問題'
      );
      ctx.renderTools();
    } else if (!session.volunteerBlockedAtDoor) {
      session.volunteerBlockedAtDoor = true;
      session.volunteerBlockedAtSec = elapsedSec;
      ctx.appendMessage('t', '🦺 CPR 志願者先到了樓下，但鐵門鎖著，進不來');
    }
  }
}

export function handleVolunteerClick(ctx: DispatchControllerContext): void {
  const session = ctx.state.session;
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
  ctx.appendMessage('t', '🦺 已透過「急救先鋒／聽見AED」通知附近的 CPR 志願者前往現場');
  ctx.renderTools();
}

export function handleLocateClick(ctx: DispatchControllerContext): void {
  const session = ctx.state.session;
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
  ctx.appendMessage('s', '— 向電信業者調閱手機定位中，約需 20 秒 —');
  ctx.renderTools();
}

export function handleDispatchClick(ctx: DispatchControllerContext): void {
  const session = ctx.state.session;
  if (!session || session.isDone) return;
  const isFirstWave = session.dispatchedAtSec == null;

  const missingFields: string[] = [];
  if (!getSelect('fType').value) missingFields.push('案件類別');
  if (!getInput('fAddr').value.trim()) missingFields.push('案發地址');
  if (!ctx.state.selectedVehicles.size) missingFields.push('派遣車輛');
  if (missingFields.length) {
    getEl('warn').textContent = `系統無法派遣：缺少「${missingFields.join('」「')}」`;
    return;
  }
  getEl('warn').textContent = '';

  const elapsedSec = Math.round((Date.now() - session.pickedAtMs) / 1000);
  const waveVehicles = VEHICLES.filter((vehicle) => ctx.state.selectedVehicles.has(vehicle.id)).map(
    (vehicle) => vehicle.id
  );
  if (isFirstWave) {
    session.dispatchedAtSec = elapsedSec;
    session.firstDispatchedAddress = getInput('fAddr').value.trim();
    session.etaSec = elapsedSec + session.caseData.etaSec;
  }
  session.dispatchWaves.push({ dispatchedAtSec: elapsedSec, vehicles: waveVehicles });
  for (const id of waveVehicles) session.dispatchedVehicles.add(id);
  ctx.state.selectedVehicles = new Set();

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
  ctx.renderVehicleRail();
  ctx.renderSelectedVehicles();
  ctx.appendMessage(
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
    ctx.appendMessage('t', '🚓 案件類別為車禍，系統已自動通知警方前往現場');
    ctx.renderTools();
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
      if (ctx.state.session === session) {
        ctx.appendMessage('r', buildDispatchRadio(waveVehicles, session.caseData, alsChecked));
      }
    },
    2500
  );
  if (eggRadios.length) {
    scheduleCallTimer(
      session,
      () => {
        if (ctx.state.session === session) {
          ctx.appendMessage('r', eggRadios.slice(0, 2).join('\n'));
        }
      },
      4500
    );
  }
  if (isFirstWave) switchTab('chat');
}

export function handleHangupClick(ctx: DispatchControllerContext): void {
  const session = ctx.state.session;
  if (!session || session.isDone) return;
  const isNoDispatch = session.dispatchedAtSec == null;
  if (!session.hangConfirmPending) {
    session.hangConfirmPending = true;
    getButton('hang').textContent = isNoDispatch ? '確定不派車？' : '再按一次結束';
    scheduleCallTimer(
      session,
      () => {
        if (ctx.state.session !== session || !session.hangConfirmPending) return;
        session.hangConfirmPending = false;
        getButton('hang').textContent = '結束通話';
      },
      3000
    );
    return;
  }
  ctx.finishCall(session, isNoDispatch ? 'nodispatch' : 'hang');
}
