/* ============ 119 派遣台各面板渲染（快捷提問、車輛列、工具列、通話氣泡） ============ */
import { QUICK_PROMPTS } from '../data/quickPrompts.ts';
import { renderVehicleIcon, VEHICLES } from '../data/vehicles.ts';
import type { CallSession, MessageRole, VehicleId, VehicleSpec } from '../types/dispatch.ts';
import { createElement, getEl, isMetroRunning } from '../utils/dispatch.ts';
import { getButton } from './domHelpers.ts';

const ROLE_LABELS: Readonly<Record<Exclude<MessageRole, 's'>, string>> = {
  d: '派遣員（你）',
  c: '報案人',
  r: '📻 無線電',
  f: '現場人員（電話中）',
  t: '系統',
  v: 'CPR 志願者',
  b: '🎙 背景聲（電話收到）',
};

export function appendChatMessage(
  session: CallSession | null,
  role: MessageRole,
  text: string
): HTMLDivElement {
  const bubble = createElement('div', `msg ${role}`);
  if (role !== 's') {
    bubble.appendChild(createElement('small', null, ROLE_LABELS[role]));
  }
  bubble.appendChild(document.createTextNode(text));
  const chatEl = getEl('chat');
  chatEl.appendChild(bubble);
  chatEl.scrollTop = chatEl.scrollHeight;

  if (role !== 's' && session) {
    session.log.push({ role, text });
    if (role === 'c') session.lastCallerMessageMs = Date.now();
  }
  if (role === 'c' && getEl('pChat').classList.contains('hide')) {
    getEl('tabC').textContent = '通話 ●';
  }
  return bubble;
}

export function renderQuickAskPanel(
  session: CallSession | null,
  onSelectPrompt: (promptText: string) => void
): void {
  const container = getEl('quickAsk');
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
    btn.onclick = () => onSelectPrompt(prompt.text);
    container.appendChild(btn);
  }
  container.classList.remove('hide');
}

export function renderVehicleRailPanel(
  session: CallSession | null,
  selectedVehicles: ReadonlySet<VehicleId>,
  onToggleVehicle: (vehicle: VehicleSpec) => void
): void {
  const rail = getEl('rail');
  rail.querySelectorAll('.veh').forEach((node) => node.remove());

  for (const vehicle of VEHICLES) {
    const btn = createElement('button', 'veh');
    btn.type = 'button';
    btn.innerHTML = renderVehicleIcon(vehicle.iconKey);
    btn.appendChild(createElement('div', 'code', vehicle.code));
    const isOut = Boolean(session && session.dispatchedVehicles.has(vehicle.id));
    btn.appendChild(createElement('div', 'st', isOut ? '出勤' : '待命'));
    if (isOut) btn.classList.add('out');
    else if (selectedVehicles.has(vehicle.id)) btn.classList.add('sel');
    btn.setAttribute('aria-label', `${vehicle.code} ${vehicle.name}`);
    btn.onclick = () => onToggleVehicle(vehicle);
    rail.appendChild(btn);
  }
}

export function renderSelectedVehiclesPanel(
  session: CallSession | null,
  selectedVehicles: ReadonlySet<VehicleId>
): void {
  const container = getEl('selV');
  container.textContent = '';
  const dispatched = session ? session.dispatchedVehicles : new Set<VehicleId>();

  if (!selectedVehicles.size && !dispatched.size) {
    container.appendChild(createElement('span', 'note', '尚未選取車輛'));
  }
  for (const vehicle of VEHICLES) {
    if (dispatched.has(vehicle.id)) {
      container.appendChild(createElement('span', 'chip no', `${vehicle.code} 出勤中`));
    }
  }
  for (const vehicle of VEHICLES) {
    if (selectedVehicles.has(vehicle.id)) {
      container.appendChild(createElement('span', 'chip am', `${vehicle.code} ${vehicle.name}`));
    }
  }

  const totalCount = selectedVehicles.size + dispatched.size;
  getEl('tabF').textContent = totalCount ? `派遣單（${totalCount}車）` : '派遣單';
  if (session && session.dispatchedAtSec != null) {
    getEl('disp').classList.toggle('hide', !selectedVehicles.size);
  }
}

export function renderToolsPanel(session: CallSession | null): void {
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
