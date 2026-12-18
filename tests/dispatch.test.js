// @ts-check
import assert from "node:assert/strict";
import test from "node:test";
import { CASES } from "../src/dispatch/js/cases.js";
import { buildScriptedReply, matchCaseTopics } from "../src/dispatch/js/dialogue.js";
import {
  CASE_EASTER_EGGS,
  evaluateDispatchEasterEggs,
  GENERAL_EASTER_EGGS,
  getSortedEasterEggs,
  matchChatEasterEgg,
  VOLUNTEER_EGG_LINES
} from "../src/dispatch/js/easterEggs.js";
import {
  calculateShiftSummary,
  calculateTimeScore,
  gradeCall,
  gradeNoDispatch,
  isValidSavedShift
} from "../src/dispatch/js/grading.js";
import { formatDuration, isAddressMatch, isAmbulanceOnly, toHalfWidthDigits } from "../src/dispatch/js/utils.js";

/**
 * 建立測試用通話工作階段
 * @param {import("../src/dispatch/js/types.js").CaseId} caseId
 * @param {Partial<import("../src/dispatch/js/types.js").CallSession>} [overrides]
 * @returns {import("../src/dispatch/js/types.js").CallSession}
 */
function createMockSession(caseId, overrides = {}) {
  const caseData = CASES.find((item) => item.id === caseId);
  if (!caseData) throw new Error(`Unknown case: ${caseId}`);
  return {
    caseData,
    pickedAtMs: 0,
    dispatchedAtSec: 30,
    askedKeys: new Set(),
    log: [
      { role: "d", text: "119您好" },
      { role: "d", text: "請問地址" },
      { role: "d", text: "有幾個人" }
    ],
    isBusy: false,
    form: null,
    dispatchedVehicles: new Set(),
    dispatchWaves: [],
    askedAtSec: {},
    triggeredEvents: {},
    firstDispatchedAddress: caseData.addressText,
    usedTools: new Set(),
    urgeCount: 0,
    arrivalStage: 1,
    arrivalStageAtSec: 90,
    etaSec: 90,
    lastCallerMessageMs: 0,
    lastBgMs: 0,
    panicCount: 0,
    lastTurnWasPanic: false,
    isSoothed: false,
    lostCrewStage: 0,
    entranceSearchStage: 0,
    entranceSearchAtSec: 0,
    entranceStatus: "pre",
    sirenPlayed: false,
    addressAutoFilled: false,
    isFastForwarded: false,
    isDone: false,
    endReason: "crew",
    endSec: 95,
    hangConfirmPending: false,
    locationRequestedAtSec: null,
    locationCompleted: false,
    locatedByCellTower: false,
    locatedByKey: "",
    volunteerNotifiedAtSec: null,
    volunteerArrived: false,
    volunteerArrivedAtSec: 0,
    volunteerScriptIndex: 0,
    volunteerBlockedAtDoor: false,
    volunteerBlockedAtSec: 0,
    volunteerLostCount: 0,
    variant: "",
    lastFormType: "",
    chatRepeatCounts: {},
    lostReplyCount: 0,
    completedBgCues: {},
    completedBgActions: {},
    easterEggs: new Map(),
    easterEggCounts: {},
    sentEggRadios: new Set(),
    sentEggBgs: new Set(),
    pendingTimers: new Set(),
    ...overrides
  };
}

test("工具函式：全形數字轉半形、時間格式化與地址比對", () => {
  assert.equal(toHalfWidthDigits("同盟一路８８號４樓"), "同盟一路88號4樓");
  assert.equal(formatDuration(125), "02:05");
  assert.equal(isAmbulanceOnly(["91", "92"]), true);
  assert.equal(isAmbulanceOnly(["91", "12"]), false);

  const c1 = CASES[0];
  const c3 = CASES[2];
  assert.equal(isAddressMatch(c1, "三民區同盟一路８８號"), true);
  assert.equal(isAddressMatch(c1, "同盟一路100號"), false);
  assert.equal(isAddressMatch(c3, "察哈爾一街36號4F"), true);
  assert.equal(isAddressMatch(c3, "察哈爾一街36號"), false);
});

test("對話比對：前置條件門檻與語意議題回覆", () => {
  const session = createMockSession("c2");
  // 未問過地點前，直接問「附近有什麼招牌」不應命中 landmark
  assert.deepEqual(matchCaseTopics(session, "附近有什麼招牌"), []);
  session.askedKeys.add("addr");
  assert.deepEqual(matchCaseTopics(session, "附近有什麼招牌"), ["landmark"]);
  assert.match(buildScriptedReply(session, ["landmark"], "附近有什麼招牌"), /便利商店/);
});

test("彩蛋文案：手機閱讀長度上限與子句否定詞保護", () => {
  const maxDialogLen = 27;
  for (const line of VOLUNTEER_EGG_LINES) {
    assert(line.length <= maxDialogLen, `志願者台詞過長(${line.length}): ${line}`);
  }
  for (const list of Object.values(CASE_EASTER_EGGS)) {
    for (const egg of list) {
      const replies = Array.isArray(egg.reply) ? egg.reply : egg.reply ? [egg.reply] : [];
      for (const reply of replies) {
        assert(reply.length <= maxDialogLen, `${egg.id} 回覆過長(${reply.length}): ${reply}`);
      }
      if (egg.bgLine) assert(egg.bgLine.length <= maxDialogLen, `${egg.id} 背景音過長: ${egg.bgLine}`);
      assert(egg.desc.length <= 36, `${egg.id} 短評過長: ${egg.desc}`);
      if (egg.tip) assert(egg.tip.length <= 40, `${egg.id} 叮嚀過長: ${egg.tip}`);
    }
  }
  for (const egg of GENERAL_EASTER_EGGS) {
    const replies = Array.isArray(egg.reply) ? egg.reply : egg.reply ? [egg.reply] : [];
    for (const reply of replies) {
      assert(reply.length <= maxDialogLen, `${egg.id} 回覆過長(${reply.length}): ${reply}`);
    }
  }

  const c3 = createMockSession("c3");
  assert.equal(matchChatEasterEgg(c3, "千萬不要掐人中"), null);
  assert.equal(matchChatEasterEgg(c3, "冷靜別慌，先幫爸爸掐人中")?.id, "c3_folk");

  const c1 = createMockSession("c1");
  assert.equal(matchChatEasterEgg(c1, "把門撬開")?.id, "c1_pry");
  assert.equal(matchChatEasterEgg(c1, "不要把門撬開"), null);
});

test("寫實兩階段派遣彩蛋：出門僅對單面矛盾覆誦、到場才吐槽實況落差", () => {
  /** @type {import("../src/dispatch/js/types.js").VehicleId[]} */
  const land8 = ["91", "92", "12", "16", "31", "61", "71", "P"];

  // 選火災＋8 台陸地車：出門不劇透，到場才吐槽沒起火且塞爆
  const fireSession = createMockSession("c1", {
    dispatchedVehicles: new Set(land8),
    dispatchWaves: [{ dispatchedAtSec: 20, vehicles: land8 }]
  });
  const fireRadios = evaluateDispatchEasterEggs(
    fireSession,
    land8,
    { type: "fire", addr: "安和大樓", cnt: "3", note: "" },
    true,
    false
  );
  assert.equal(fireRadios.length, 0);
  const fireTop = getSortedEasterEggs(fireSession).find((egg) => Boolean(egg.crewLine));
  assert(fireTop?.crewLine);
  const fireCrewText = typeof fireTop.crewLine === "function" ? fireTop.crewLine(fireSession) : fireTop.crewLine;
  assert.match(fireCrewText, /沒起火/);

  // 一般救護（1人）＋8 車：出門即覆誦質疑比例
  const emsSession = createMockSession("c3", {
    dispatchedVehicles: new Set(land8),
    dispatchWaves: [{ dispatchedAtSec: 20, vehicles: land8 }]
  });
  const emsRadios = evaluateDispatchEasterEggs(
    emsSession,
    land8,
    { type: "ems", addr: "察哈爾一街36號4樓", cnt: "1", note: "" },
    true,
    false
  );
  assert(emsRadios.some((line) => line.includes("一般案")));

  // 選水域＋救生艇：出門不劇透，到場才吐槽沒淹水
  const waterBoatSession = createMockSession("c2", {
    dispatchedVehicles: new Set(["91", "B"]),
    dispatchWaves: [{ dispatchedAtSec: 20, vehicles: ["91", "B"] }]
  });
  const waterBoatRadios = evaluateDispatchEasterEggs(
    waterBoatSession,
    ["91", "B"],
    { type: "water", addr: "十全一路與自由一路口", cnt: "2", note: "" },
    true,
    false
  );
  assert.equal(waterBoatRadios.length, 0);
  const boatTop = getSortedEasterEggs(waterBoatSession).find((egg) => Boolean(egg.crewLine));
  assert(typeof boatTop?.crewLine === "string" && boatTop.crewLine.includes("救生艇"));

  // 非水域案＋救生艇：出門立即覆誦矛盾
  const dryBoatSession = createMockSession("c2", {
    dispatchedVehicles: new Set(["91", "B"]),
    dispatchWaves: [{ dispatchedAtSec: 20, vehicles: ["91", "B"] }]
  });
  const dryBoatRadios = evaluateDispatchEasterEggs(
    dryBoatSession,
    ["91", "B"],
    { type: "trauma", addr: "十全一路與自由一路口", cnt: "2", note: "" },
    true,
    false
  );
  assert.equal(dryBoatRadios.length, 1);
  assert.match(dryBoatRadios[0], /安和艇/);
});

test("計分引擎：滿分案例、OHCA 提前掛斷扣分、未派車秒掛與存檔驗證", () => {
  assert.equal(calculateTimeScore(55), 20);
  assert.equal(calculateTimeScore(85), 15);
  assert.equal(calculateTimeScore(115), 10);
  assert.equal(calculateTimeScore(150), 5);
  assert.equal(calculateTimeScore(200), 0);

  // c1 滿分測試
  const c1Session = createMockSession("c1", {
    dispatchedAtSec: 45,
    askedKeys: new Set(["addr", "floor", "count", "injury", "manager", "entrance"]),
    dispatchedVehicles: new Set(["71", "91"]),
    dispatchWaves: [{ dispatchedAtSec: 45, vehicles: ["71", "91"] }],
    form: {
      type: "rescue",
      addr: "三民區同盟一路88號 安和大樓",
      phone: "0912-555-018",
      cnt: "3",
      als: false,
      note: "",
      veh: ["71", "91"]
    }
  });
  const c1Result = gradeCall(c1Session);
  assert.equal(c1Result.score, 100);
  assert.equal(c1Result.outcomeHeading, "三人脫困，阿姨由救護車送醫");

  // c3 OHCA 提前掛斷應扣 10 分
  const c3Early = createMockSession("c3", {
    dispatchedAtSec: 40,
    arrivalStage: 0,
    endReason: "hang",
    askedKeys: new Set(["addr", "conscious", "breath", "cpr"]),
    dispatchedVehicles: new Set(["91"]),
    dispatchWaves: [{ dispatchedAtSec: 40, vehicles: ["91"] }],
    form: {
      type: "ems",
      addr: "三民區察哈爾一街36號4樓",
      phone: "0955-555-173",
      cnt: "1",
      als: true,
      note: "",
      veh: ["91"]
    }
  });
  const c3Result = gradeCall(c3Early);
  assert.equal(c3Result.penalty, 10);
  assert.equal(c3Result.score, 90);

  // 未派車秒掛觸發冷酷秒掛彩蛋
  const ndSession = createMockSession("c1", {
    dispatchedAtSec: null,
    endSec: 5,
    log: [{ role: "d", text: "119您好" }]
  });
  const ndResult = gradeNoDispatch(ndSession);
  assert.equal(ndResult.score, 0);
  assert.equal(ndResult.eggs[0]?.id, "nd_instant");

  // 整班平均與存檔驗證
  const summary = calculateShiftSummary({ c1: c1Result, c3: c3Result, c2: ndResult });
  assert.equal(summary.averageScore, Math.round((100 + 90 + 0) / 3));
  assert.equal(isValidSavedShift({ name: "王小明", results: { c1: c1Result } }), true);
  assert.equal(isValidSavedShift({ name: "王小明", results: { c1: { score: 80, outH: "舊版" } } }), false);
});
