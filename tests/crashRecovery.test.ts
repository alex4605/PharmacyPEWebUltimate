import assert from 'node:assert/strict';
import test from 'node:test';
import { planRecovery } from '../src/utils/crashRecovery.ts';

test('載入失敗的重試間隔逐次拉長，且不會快速重複重整', () => {
  assert.deepEqual([1, 2, 3, 50].map((n) => planRecovery(n).delayMs), [2000, 30000, 300000, 300000]);
});

test('首次失敗留在原畫面，第二次起離開出錯的遊戲', () => {
  assert.equal(planRecovery(1).shouldLeaveGame, false);
  assert.equal(planRecovery(2).shouldLeaveGame, true);
});
