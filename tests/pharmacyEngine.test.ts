import assert from 'node:assert/strict';
import test from 'node:test';
import type { DrugSpec, PrescriptionItem } from '../src/games/pharmacy/types/game.ts';
import {
  buildExactTray,
  resolveTrayEntries,
  validateTrayAgainstRx,
} from '../src/games/pharmacy/utils/pharmacy.ts';
import {
  applyStatsDelta,
  resolveHardFinalOutcome,
  resolveHardFreebieDecision,
  resolveHardOrderChoice,
  resolveMissingStripComplaint,
  resolveNormalFinalOutcome,
} from '../src/games/pharmacy/engine/outcomes.ts';

const SAMPLE_DRUGS: readonly DrugSpec[] = [
  {
    id: 'drug_a_10',
    name: '好會降',
    strength: '10 mg',
    genericName: 'Atorvastatin',
    category: '降血脂',
    packSize: 14,
    boxBg: '#fff',
    stripeColor: '#14533C',
    accentText: '#14533C',
    isSpecial: false,
  },
  {
    id: 'drug_b_50',
    name: '護甲寧',
    strength: '50 mcg',
    genericName: 'Levothyroxine',
    category: '甲狀腺',
    packSize: 10,
    boxBg: '#fff',
    stripeColor: '#14533C',
    accentText: '#14533C',
    isSpecial: false,
  },
  {
    id: 'drug_extra',
    name: '好壓降',
    strength: '160 mg',
    genericName: 'Valsartan',
    category: '降血壓',
    packSize: 15,
    boxBg: '#fff',
    stripeColor: '#991B1B',
    accentText: '#991B1B',
    isSpecial: false,
  },
];

const SAMPLE_RX: readonly PrescriptionItem[] = [
  {
    targetDrugId: 'drug_a_10',
    displayName: '好會降',
    strength: '10 mg',
    dosageText: '每日一次，每次 1 顆',
    requiredQty: 28,
  },
  {
    targetDrugId: 'drug_b_50',
    displayName: '護甲寧',
    strength: '50 mcg',
    dosageText: '每日早上空腹 1 顆',
    requiredQty: 14,
  },
];

test('配藥核對：buildExactTray、resolveTrayEntries 與 validateTrayAgainstRx', () => {
  const exact = buildExactTray(SAMPLE_DRUGS, SAMPLE_RX);
  assert.deepEqual(exact, {
    drug_a_10: { packs: 2, loose: 0 },
    drug_b_50: { packs: 1, loose: 4 },
  });
  assert.deepEqual(validateTrayAgainstRx(SAMPLE_DRUGS, SAMPLE_RX, exact), []);

  const resolved = resolveTrayEntries(SAMPLE_DRUGS, exact);
  assert.equal(resolved.length, 2);
  assert.equal(resolved[0].total, 28);
  assert.equal(resolved[1].total, 14);

  const faultyErrors = validateTrayAgainstRx(SAMPLE_DRUGS, SAMPLE_RX, {
    drug_a_10: { packs: 1, loose: 0 },
    drug_extra: { packs: 1, loose: 0 },
  });
  assert.equal(faultyErrors.length, 3);
  assert.ok(faultyErrors.some((e) => e.includes('顆數不符')));
  assert.ok(faultyErrors.some((e) => e.includes('漏拿處方藥')));
  assert.ok(faultyErrors.some((e) => e.includes('誤拿非處方藥')));
});

test('數值邊界：applyStatsDelta 正確夾限現金、資本與好感度', () => {
  assert.deepEqual(
    applyStatsDelta(
      { money: 50, capital: 580, affection: 95 },
      { money: -120, capital: 100, affection: 20 }
    ),
    { money: 0, capital: 600, affection: 100 }
  );
  assert.deepEqual(
    applyStatsDelta(
      { money: 200, capital: 20, affection: 10 },
      { capital: -50, affection: -30 }
    ),
    { money: 200, capital: 0, affection: 0 }
  );
});

test('一般模式結算：現金充裕達成結局 A，進貨過量導致現金緊繃轉為結局 1B', () => {
  const cleanA = resolveNormalFinalOutcome(
    { money: 210, capital: 400, affection: 60 },
    { didCounsel: true, hadShortage: false }
  );
  assert.equal(cleanA.ending.endingId, 'A');
  assert.equal(cleanA.nextStats.affection, 70);

  const tightCash1B = resolveNormalFinalOutcome(
    { money: 110, capital: 520, affection: 60 },
    { didCounsel: true, hadShortage: false }
  );
  assert.equal(tightCash1B.ending.endingId, '1B');
  assert.ok(tightCash1B.ending.endingReason?.includes('110 元'));
});

test('困難模式關鍵分支：湊免運資金凍結結局 E、漏點客訴賠償與打烊結局判定', () => {
  const bulkBankrupt = resolveHardOrderChoice(
    { money: 140, capital: 400, affection: 70 },
    'bulk'
  );
  assert.equal(bulkBankrupt.ending?.endingId, 'E');

  const stripComplaint = resolveMissingStripComplaint({
    money: 120,
    capital: 380,
    affection: 30,
  });
  assert.equal(stripComplaint.ending?.endingId, 'D');

  const freebieBankrupt = resolveHardFreebieDecision(
    { money: 15, capital: 380, affection: 50 },
    'patch'
  );
  assert.equal(freebieBankrupt.ending?.endingId, 'E');

  const frozenBulkEnding = resolveHardFinalOutcome(
    { money: 90, capital: 500, affection: 65 },
    { didCounsel: true, hardOrderChoice: 'bulk' }
  );
  assert.equal(frozenBulkEnding.ending.endingId, 'E');

  const healthyHardA = resolveHardFinalOutcome(
    { money: 180, capital: 420, affection: 65 },
    { didCounsel: true, hardOrderChoice: 'shipping' }
  );
  assert.equal(healthyHardA.ending.endingId, 'A');
  assert.equal(healthyHardA.nextStats.money, 165);
});
