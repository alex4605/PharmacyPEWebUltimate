/**
 * 119 派遣模擬器集中式 TypeScript 型別定義
 */

export type VehicleId = '12' | '16' | '31' | '61' | '71' | '91' | '92' | 'P' | 'B';
export type VehicleIconKey = 'engine' | 'small' | 'ladder' | 'tank' | 'rescue' | 'amb' | 'cmd' | 'boat';
export type IncidentType = 'fire' | 'ems' | 'trauma' | 'rescue' | 'water' | 'other';
export type CaseId = 'c1' | 'c2' | 'c3';
export type CallVariant = '' | 'trap';
export type ToolId = 'metro' | 'police' | 'locate' | 'pioneer';
export type MessageRole = 'd' | 'c' | 'r' | 's' | 'f' | 'b' | 'v' | 't';
export type OutcomeLevel = 'good' | 'warn' | 'bad';
export type CallEndReason = 'crew' | 'hang' | 'nodispatch';
export type EntranceStatus = 'pre' | 'late' | 'no' | '';

export type VariantText = string | { defaultText: string; trap?: string };

export interface VehicleSpec {
  id: VehicleId;
  code: string;
  name: string;
  purpose: string;
  iconKey: VehicleIconKey;
}

export interface CaseTopic {
  key: string;
  label: string;
  reply: VariantText;
  critical: boolean;
  isInstruction?: boolean;
  requires?: string | null;
  pattern?: RegExp | null;
}

export interface CaseEvent {
  id: string;
  after: string;
  delaySec: number;
  unless?: string | string[];
  say: VariantText;
}

export interface UrgeConfig {
  firstSec: number;
  intervalSec: number;
  lines: string[];
}

export interface NoDispatchOutcome {
  heading: string;
  text: string;
}

export interface OutcomeLine {
  level: OutcomeLevel;
  text: string;
}

export interface CaseOutcome {
  heading: string;
  lines: OutcomeLine[];
}

export interface DispatchPlan {
  requiredGroups: VehicleId[][];
  recommendedVehicles: VehicleId[];
  allowedVehicles: VehicleId[];
  singlePreferredPair?: [VehicleId, VehicleId];
  allowMultipleAmbulances: boolean;
}

export interface CaseDefinition {
  id: CaseId;
  title: string;
  incidentType: IncidentType;
  patientCount: number;
  callerName: string;
  requiresAls: boolean | null;
  phone: string;
  squadLeader: string;
  addressPatterns: RegExp[];
  addressText: string;
  addressKey: string;
  openingLine: string;
  fallbackReply: string;
  topics: CaseTopic[];
  events: CaseEvent[];
  etaSec: number;
  panicChance: number;
  cellLocationText: string;
  urge: UrgeConfig;
  noDispatchOutcome: NoDispatchOutcome;
  panicLines: string[];
  locationLookupKeys?: Record<string, string>;
  getDispatchPlan: (variant: CallVariant, session: CallSession) => DispatchPlan;
  dispatcherInsight: string;
  dispatchRuleNote: string;
  callerTips: string[];
  buildStory: (result: CaseResult) => string;
  buildOutcome: (result: CaseResult) => CaseOutcome;
}

export interface ChatRule {
  pattern: RegExp;
  reply: string | string[];
}

export interface VolunteerScriptLine {
  delaySec: number;
  text: string;
}

export interface BackgroundCue {
  after: string;
  delaySec: number;
  text: string;
}

export interface EasterEggRule {
  id: string;
  priority: number;
  override?: boolean;
  blockIfNegated?: boolean;
  pattern?: RegExp;
  reply?: string | string[];
  bgLine?: string;
  crewLine?: string | ((session: CallSession) => string);
  arriveBg?: string;
  headTag?: string;
  title: string;
  desc: string;
  story?: string;
  outcome?: string;
  tip?: string;
}

export interface EasterEggSummary {
  id: string;
  title: string;
  desc: string;
  tip?: string;
}

export interface DispatchFormSnapshot {
  type: string;
  addr: string;
  phone?: string;
  cnt: string;
  als?: boolean;
  note: string;
  veh?: VehicleId[];
}

export interface DispatchWave {
  dispatchedAtSec: number;
  vehicles: VehicleId[];
}

export interface CallLogEntry {
  role: MessageRole;
  text: string;
}

export interface CallSession {
  caseData: CaseDefinition;
  pickedAtMs: number;
  dispatchedAtSec: number | null;
  askedKeys: Set<string>;
  log: CallLogEntry[];
  isBusy: boolean;
  form: DispatchFormSnapshot | null;
  dispatchedVehicles: Set<VehicleId>;
  dispatchWaves: DispatchWave[];
  askedAtSec: Record<string, number>;
  triggeredEvents: Record<string, number>;
  firstDispatchedAddress: string;
  usedTools: Set<ToolId>;
  urgeCount: number;
  arrivalStage: 0 | 1 | 2;
  arrivalStageAtSec: number;
  etaSec: number;
  lastCallerMessageMs: number;
  lastBgMs: number;
  panicCount: number;
  lastTurnWasPanic: boolean;
  isSoothed: boolean;
  lostCrewStage: 0 | 1 | 2;
  entranceSearchStage: 0 | 1 | 2;
  entranceSearchAtSec: number;
  entranceStatus: EntranceStatus;
  sirenPlayed: boolean;
  addressAutoFilled: boolean;
  isFastForwarded: boolean;
  isDone: boolean;
  endReason: CallEndReason | null;
  endSec: number;
  hangConfirmPending: boolean;
  locationRequestedAtSec: number | null;
  locationCompleted: boolean;
  locatedByCellTower: boolean;
  locatedByKey: string;
  volunteerNotifiedAtSec: number | null;
  volunteerArrived: boolean;
  volunteerArrivedAtSec: number;
  volunteerScriptIndex: number;
  volunteerBlockedAtDoor: boolean;
  volunteerBlockedAtSec: number;
  volunteerLostCount: number;
  variant: CallVariant;
  lastFormType: string;
  chatRepeatCounts: Record<string, number>;
  lostReplyCount: number;
  completedBgCues: Record<number, boolean>;
  completedBgActions: Record<string, boolean>;
  easterEggs: Map<string, EasterEggRule>;
  easterEggCounts: Record<string, number>;
  sentEggRadios: Set<string>;
  sentEggBgs: Set<string>;
  pendingTimers: Set<ReturnType<typeof setTimeout>>;
}

export interface FormCheckResult {
  type?: boolean;
  addr?: boolean;
  addrLate?: boolean;
  cnt?: boolean;
  als?: boolean;
}

export interface ScoreParts {
  info: number;
  form: number;
  veh: number;
  time: number;
}

export interface CaseResult {
  score: number;
  noDispatch: boolean;
  parts: ScoreParts;
  penalty: number;
  talkSec: number;
  timeScore: number;
  endReason: CallEndReason;
  endedEarly: boolean;
  tools: ToolId[];
  dispatchSec: number;
  messageCount: number;
  askedKeys: string[];
  formCheck: FormCheckResult;
  form: DispatchFormSnapshot;
  waves: DispatchWave[];
  variant: CallVariant;
  volunteerArrived?: boolean;
  volunteerBlocked?: boolean;
  allowMultipleAmbulances?: boolean;
  hadArgument?: boolean;
  missingRequired: string[];
  excessVehicles: VehicleId[];
  eggs: EasterEggSummary[];
  hasRecommended: boolean;
  recommendedLabel: string;
  log: CallLogEntry[];
  recordedAtMs: number;
  triggeredEventIds: string[];
  entranceStatus?: EntranceStatus;
  locatedByCellTower?: boolean;
  locatedByKey?: string;
  outcomeHeading: string;
  outcomeLines: OutcomeLine[];
  outcomeSummary: string;
  story?: string;
}

export interface ShiftSummary {
  averageScore: number;
}

export interface SavedShift {
  name: string;
  results: Record<string, CaseResult>;
}
