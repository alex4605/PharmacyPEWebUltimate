// @ts-check
/* ============ 純函式對話比對與報案人／志願者回覆引擎 ============ */
import {
  CHAT_RULES,
  GENERAL_CHAT_RULES,
  LOST_REPLIES,
  TOPIC_PATTERNS,
  VOLUNTEER_ANSWERS,
  VOLUNTEER_CHAT_RULES,
  VOLUNTEER_LOST_REPLIES
} from "./cases.js";
import { resolveVariantText } from "./utils.js";

/**
 * 檢查對話議題的前置條件（已詢問某議題，或已觸發某 `@eventId` 事件）
 * @param {import("./types.js").CallSession} session
 * @param {string | null | undefined} requires
 * @returns {boolean}
 */
export function isGateSatisfied(session, requires) {
  if (!requires) return true;
  if (requires.startsWith("@")) {
    return session.triggeredEvents[requires.slice(1)] === 2;
  }
  return session.askedKeys.has(requires);
}

/**
 * 比對派遣員輸入文字命中的案件議題代號
 * @param {import("./types.js").CallSession} session
 * @param {string} rawText
 * @returns {string[]}
 */
export function matchCaseTopics(session, rawText) {
  let normalized = rawText.replace(/人工呼吸|口對口/g, "");
  if (/肋骨|骨折|喀|斷/.test(normalized)) {
    normalized = normalized.replace(/正常|平常|呼吸/g, "");
  }

  const hits = session.caseData.topics.filter((topic) => {
    const pattern = topic.pattern ?? TOPIC_PATTERNS[topic.key];
    return Boolean(pattern && pattern.test(normalized));
  });

  const hitKeys = new Set(hits.map((topic) => topic.key));
  let matched = hits.filter((topic) => isGateSatisfied(session, topic.requires) || hitKeys.has(topic.requires ?? ""));

  if (matched.some((topic) => topic.isInstruction)) {
    matched = matched.filter((topic) => topic.isInstruction || !session.askedKeys.has(topic.key));
  }
  return matched.map((topic) => topic.key);
}

/**
 * 產生 CPR 志願者接聽電話後的回覆
 * @param {import("./types.js").CallSession} session
 * @param {string[]} matchedKeys
 * @param {string} text
 * @returns {string}
 */
export function buildVolunteerReply(session, matchedKeys, text) {
  if (/你是誰|哪位|你好|您好|^喂/.test(text)) {
    const firstReply = VOLUNTEER_CHAT_RULES[0].reply;
    return Array.isArray(firstReply) ? firstReply[0] : firstReply;
  }

  const instructionKeys = new Set(
    session.caseData.topics.filter((topic) => topic.isInstruction).map((topic) => topic.key)
  );

  if (matchedKeys.some((key) => key === "aed" || key === "aeduse")) {
    return session.volunteerScriptIndex >= 4
      ? "AED 剛剛分析建議電擊，已經電擊一次，現在繼續壓胸。"
      : "AED 拿到了，正在貼貼片，等一下就會分析。";
  }

  const infoKey = matchedKeys.find((key) => VOLUNTEER_ANSWERS[key] && !instructionKeys.has(key));
  if (infoKey) return VOLUNTEER_ANSWERS[infoKey];

  const chatMatch = VOLUNTEER_CHAT_RULES.find((rule) => rule.pattern.test(text));
  if (chatMatch) {
    return Array.isArray(chatMatch.reply) ? chatMatch.reply[0] : chatMatch.reply;
  }

  const fallbackKey = matchedKeys.find((key) => VOLUNTEER_ANSWERS[key]);
  if (fallbackKey) return VOLUNTEER_ANSWERS[fallbackKey];

  session.volunteerLostCount += 1;
  return VOLUNTEER_LOST_REPLIES[(session.volunteerLostCount - 1) % VOLUNTEER_LOST_REPLIES.length];
}

/**
 * 產生報案人依據劇本與閒聊規則的回覆
 * @param {import("./types.js").CallSession} session
 * @param {string[]} matchedKeys
 * @param {string} text
 * @returns {string}
 */
export function buildScriptedReply(session, matchedKeys, text) {
  const { caseData } = session;

  if (!matchedKeys.length) {
    /**
     * @param {readonly import("./types.js").ChatRule[]} rules
     * @param {string} prefix
     * @returns {string | null}
     */
    const pickChatReply = (rules, prefix) => {
      const index = rules.findIndex((rule) => rule.pattern.test(text));
      if (index < 0) return null;
      const candidate = rules[index].reply;
      if (!Array.isArray(candidate)) return candidate;
      const counterKey = `${prefix}${index}`;
      const count = (session.chatRepeatCounts[counterKey] = (session.chatRepeatCounts[counterKey] || 0) + 1);
      return candidate[(count - 1) % candidate.length];
    };

    const chatReply =
      pickChatReply(CHAT_RULES[caseData.id] ?? [], "c") || pickChatReply(GENERAL_CHAT_RULES, "g");
    if (chatReply) return chatReply;
    if (/^[\d\s!-/:-@[-`{-~。，、？！…～]+$/.test(text)) return "蛤？你打了什麼？";
    if (text.length <= 2) return "蛤？你說什麼？";

    const lostPool = [caseData.fallbackReply, ...LOST_REPLIES];
    session.lostReplyCount += 1;
    return lostPool[(session.lostReplyCount - 1) % lostPool.length];
  }

  const topicByKey = new Map(caseData.topics.map((topic) => [topic.key, topic]));
  const parentPrerequisites = new Set(
    matchedKeys
      .map((key) => topicByKey.get(key)?.requires)
      .filter((req) => typeof req === "string")
  );

  let selectedKeys = matchedKeys.filter((key) => !parentPrerequisites.has(key));
  if (selectedKeys.includes("what") && selectedKeys.length > 1) {
    selectedKeys = selectedKeys.filter((key) => key !== "what");
  }

  return selectedKeys
    .slice(0, 3)
    .map((key) => {
      const topic = topicByKey.get(key);
      return topic ? resolveVariantText(session, topic.reply) : "";
    })
    .join("");
}
