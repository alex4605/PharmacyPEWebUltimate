/* ============ 119 派遣模擬器控制器共用型別 ============ */
import type { CallEndReason, CallSession, CaseResult, MessageRole, VehicleId } from '../types/dispatch.ts';

export interface DispatchAppState {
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

export interface DispatchControllerContext {
  state: DispatchAppState;
  appendMessage: (role: MessageRole, text: string) => HTMLDivElement;
  renderQuickAsk: () => void;
  renderVehicleRail: () => void;
  renderSelectedVehicles: () => void;
  renderTools: () => void;
  finishCall: (session: CallSession, endReason: CallEndReason) => void;
}
