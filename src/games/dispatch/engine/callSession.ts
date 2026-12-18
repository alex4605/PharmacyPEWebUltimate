/* ============ 119 通話工作階段工廠與無線電／現場台詞產生器 ============ */
import { getVehicleCode, VEHICLE_CREW_SIZE } from '../data/vehicles.ts';
import { getSortedEasterEggs } from './easterEggs.ts';
import type { CallSession, CaseDefinition, VehicleId } from '../types/dispatch.ts';
import { isAddressMatch, isAmbulanceOnly } from '../utils/dispatch.ts';

/** 建立新的一通電話工作階段 */
export function createCallSession(caseData: CaseDefinition): CallSession {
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

export const isVolunteerOnPhone = (session: CallSession): boolean =>
  session.volunteerArrived && session.arrivalStage === 0;

/** 格式化出勤無線電通報 */
export function buildDispatchRadio(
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
export function buildCrewArrivalLine(session: CallSession): string {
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

export function getSirenBackgroundLine(session: CallSession): string {
  return session.caseData.id === 'c1' ? '（消防車警笛聲由遠而近）' : '（救護車警笛聲越來越近）';
}

export function getArrivalBackgroundLine(session: CallSession): string {
  const eggWithBg = getSortedEasterEggs(session).find((egg) => Boolean(egg.arriveBg));
  if (eggWithBg?.arriveBg) return eggWithBg.arriveBg;

  const caseId = session.caseData.id;
  if (caseId === 'c1') {
    return session.askedKeys.has('manager')
      ? '管理員：消防隊在這邊！是這一部電梯，3 樓跟 4 樓中間！'
      : '（電梯外傳來敲門聲）裡面的人聽得到嗎？消防隊來了！';
  }
  if (caseId === 'c2') {
    return '路人：這邊這邊！在這裡！';
  }
  return session.askedKeys.has('access')
    ? '媽媽：在這邊在這邊！4 樓！快！'
    : '（樓下傳來喊聲）喂？是誰叫消防隊的？門怎麼鎖著…有人嗎？';
}

export function buildArrivalRadioLine(firstWaveVehicles: VehicleId[]): string {
  return isAmbulanceOnly(firstWaveVehicles)
    ? `利民 ${firstWaveVehicles.map(getVehicleCode).join('、')} 到達救護現場`
    : '利民 安和人車抵達現場 下車察看';
}

export function buildLostCrewRadioLine(firstWaveVehicles: VehicleId[]): string {
  const unit = isAmbulanceOnly(firstWaveVehicles) ? getVehicleCode(firstWaveVehicles[0]) : '安和人車';
  return `利民 ${unit} 到達現場查無案件 請再確認地址`;
}

export function buildEntranceSearchRadioLine(firstWaveVehicles: VehicleId[]): string {
  const unit = isAmbulanceOnly(firstWaveVehicles) ? getVehicleCode(firstWaveVehicles[0]) : '安和人車';
  return `利民 ${unit}呼叫 請利民協助確認大廈入口位置 目前沿路搜尋中`;
}
