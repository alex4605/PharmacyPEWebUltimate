/* ============ 119 派遣模擬器通話迴圈、背景聲與對話分派 ============ */
import { BACKGROUND_ACTIONS, BACKGROUND_CUES, VOLUNTEER_SCRIPT } from '../data/cases.ts';
import {
  buildArrivalRadioLine,
  buildCrewArrivalLine,
  buildEntranceSearchRadioLine,
  buildLostCrewRadioLine,
  getArrivalBackgroundLine,
  getSirenBackgroundLine,
  isVolunteerOnPhone,
} from '../engine/callSession.ts';
import { buildScriptedReply, buildVolunteerReply, isGateSatisfied, matchCaseTopics } from '../engine/dialogue.ts';
import { matchChatEasterEgg, registerEasterEgg, VOLUNTEER_EGG_LINES } from '../engine/easterEggs.ts';
import type { CallSession } from '../types/dispatch.ts';
import { getInput, showToast } from '../ui/domHelpers.ts';
import {
  createElement,
  formatDuration,
  getEl,
  isAddressMatch,
  isMetroRunning,
  resolveVariantText,
  scheduleCallTimer,
} from '../utils/dispatch.ts';
import type { DispatchControllerContext } from './dispatchContext.ts';

function appendBackground(
  ctx: DispatchControllerContext,
  session: CallSession,
  text: string
): void {
  ctx.appendMessage('b', text);
  session.lastBgMs = Date.now();
}

function playSirenBackground(ctx: DispatchControllerContext, session: CallSession): void {
  if (session.sirenPlayed) return;
  session.sirenPlayed = true;
  appendBackground(ctx, session, getSirenBackgroundLine(session));
}

function playArrivalBackground(ctx: DispatchControllerContext, session: CallSession): void {
  appendBackground(ctx, session, getArrivalBackgroundLine(session));
}

function tickBackgroundCues(
  ctx: DispatchControllerContext,
  session: CallSession,
  elapsedSec: number
): void {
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
    appendBackground(ctx, session, cue.text);
    return;
  }

  if (
    session.dispatchedAtSec != null &&
    !session.sirenPlayed &&
    session.lostCrewStage !== 1 &&
    session.entranceSearchStage !== 1 &&
    elapsedSec >= session.etaSec - 12
  ) {
    playSirenBackground(ctx, session);
  }
}

function triggerActionBackground(
  ctx: DispatchControllerContext,
  session: CallSession,
  newlyAskedKeys: string[]
): void {
  const actionMap = BACKGROUND_ACTIONS[session.caseData.id] ?? {};
  const key = newlyAskedKeys.find((item) => Boolean(actionMap[item]) && !session.completedBgActions[item]);
  if (!key) return;
  if (session.caseData.id === 'c3' && session.volunteerArrived && key !== 'aeduse') return;
  session.completedBgActions[key] = true;
  scheduleCallTimer(
    session,
    () => {
      if (ctx.state.session === session) {
        appendBackground(ctx, session, resolveVariantText(session, actionMap[key]));
      }
    },
    1200
  );
}

function tryAutoFillAddress(session: CallSession): void {
  if (!session.addressAutoFilled && session.askedKeys.has(session.caseData.addressKey)) {
    session.addressAutoFilled = true;
    getInput('fAddr').value = session.caseData.addressText;
    showToast('📍 地址已自動帶入派遣單');
  }
}

export function sendDispatcherMessage(ctx: DispatchControllerContext): void {
  const session = ctx.state.session;
  if (!session || session.isBusy || session.isDone) return;

  const inputEl = getInput('say');
  const text = inputEl.value.trim().slice(0, 200);
  if (!text) return;
  inputEl.value = '';
  ctx.appendMessage('d', text);
  session.isBusy = true;
  ctx.renderQuickAsk();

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
      if (ctx.state.session !== session || session.isDone) return;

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

      ctx.appendMessage(volunteerTalking ? 'v' : 'c', replyText);
      if (eggActive && eggHit?.bgLine && !volunteerTalking && !session.sentEggBgs.has(eggHit.id)) {
        session.sentEggBgs.add(eggHit.id);
        const eggBgLine = eggHit.bgLine;
        scheduleCallTimer(
          session,
          () => {
            if (ctx.state.session === session) appendBackground(ctx, session, eggBgLine);
          },
          1100
        );
      }

      if (!shouldPanic) {
        const newlyAsked = [...session.askedKeys].filter((key) => !previouslyAsked.has(key));
        triggerActionBackground(ctx, session, newlyAsked);
      }
      if (lookupMatchedKey && caseData.locationLookupKeys) {
        ctx.appendMessage(
          't',
          `📍 系統以${caseData.locationLookupKeys[lookupMatchedKey]}查得位置：${caseData.addressText}`
        );
      }
      session.isBusy = false;
      tryAutoFillAddress(session);
      ctx.renderQuickAsk();
    },
    delayMs
  );
}

export function tickCallLoop(ctx: DispatchControllerContext): void {
  const session = ctx.state.session;
  if (!session || session.isDone) return;
  const elapsedSec = Math.floor((Date.now() - session.pickedAtMs) / 1000);
  getEl('tm').textContent = formatDuration(elapsedSec);

  if (
    session.locationRequestedAtSec != null &&
    !session.locationCompleted &&
    elapsedSec - session.locationRequestedAtSec >= 20
  ) {
    session.locationCompleted = true;
    ctx.appendMessage('t', `📍 手機定位結果：${session.caseData.cellLocationText}`);
    if (!session.askedKeys.has('sign')) session.locatedByCellTower = true;
    if (session.caseData.topics.some((topic) => topic.key === 'sign')) {
      session.askedKeys.add('sign');
      if (session.askedAtSec.sign == null) session.askedAtSec.sign = elapsedSec;
    }
    ctx.renderTools();
    tryAutoFillAddress(session);
    ctx.renderQuickAsk();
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
      ctx.appendMessage(
        't',
        '🦺 CPR 志願者已進到屋內，接手壓胸、帶來 AED，並協助安撫與指導家屬。之後由志願者接聽電話、回答你的問題'
      );
      ctx.renderTools();
    } else if (accessSec == null && !session.volunteerBlockedAtDoor) {
      session.volunteerBlockedAtDoor = true;
      session.volunteerBlockedAtSec = elapsedSec;
      ctx.appendMessage('t', '🦺 CPR 志願者已到樓下，但鐵門鎖著，進不來');
      appendBackground(ctx, session, '（樓下對講機一直響）…媽，是不是有人在按門鈴？');
    }
  }

  if (
    session.volunteerArrived &&
    session.arrivalStage === 0 &&
    session.volunteerScriptIndex < VOLUNTEER_SCRIPT.length &&
    elapsedSec - session.volunteerArrivedAtSec >= VOLUNTEER_SCRIPT[session.volunteerScriptIndex].delaySec
  ) {
    appendBackground(ctx, session, VOLUNTEER_SCRIPT[session.volunteerScriptIndex].text);
    session.volunteerScriptIndex += 1;
  }

  tickBackgroundCues(ctx, session, elapsedSec);

  if (session.dispatchedAtSec != null && session.dispatchWaves.length > 0) {
    const firstWaveVehicles = session.dispatchWaves[0].vehicles;
    if (session.arrivalStage === 0) {
      const addrOkNow = isAddressMatch(session.caseData, getInput('fAddr').value);
      if (session.lostCrewStage === 1) {
        if (addrOkNow) {
          session.lostCrewStage = 2;
          session.etaSec = elapsedSec + (session.isFastForwarded ? 3 : 25);
          ctx.appendMessage('s', '— 地址已更正，車隊轉往現場 —');
        } else {
          getEl('callNo').textContent = '⚠ 現場查無案件';
        }
      } else if (elapsedSec >= session.etaSec) {
        const markArrived = (): void => {
          playSirenBackground(ctx, session);
          session.arrivalStage = 1;
          session.arrivalStageAtSec = elapsedSec;
          ctx.appendMessage('r', buildArrivalRadioLine(firstWaveVehicles));
          getEl('callNo').textContent = '現場人員已抵達';
          getEl('ff').classList.add('hide');
          ctx.renderQuickAsk();
          playArrivalBackground(ctx, session);
        };

        if (!addrOkNow) {
          session.lostCrewStage = 1;
          ctx.appendMessage('r', buildLostCrewRadioLine(firstWaveVehicles));
        } else if (
          session.caseData.id === 'c1' &&
          session.entranceSearchStage === 0 &&
          !session.askedKeys.has('entrance')
        ) {
          session.entranceSearchStage = 1;
          session.entranceSearchAtSec = elapsedSec;
          ctx.appendMessage('r', buildEntranceSearchRadioLine(firstWaveVehicles));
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
      ctx.appendMessage('f', buildCrewArrivalLine(session));
    } else if (
      session.arrivalStage === 2 &&
      elapsedSec - session.arrivalStageAtSec >= (session.isFastForwarded ? 3 : 4)
    ) {
      ctx.finishCall(session, 'crew');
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
      ctx.appendMessage('c', urge.lines[session.urgeCount]);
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
    ctx.appendMessage('c', resolveVariantText(session, event.say));
    ctx.renderQuickAsk();
    break;
  }
}
