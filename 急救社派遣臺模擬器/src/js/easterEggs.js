// @ts-check
/* ============ 彩蛋系統：離譜提問、不當急救建議、寫實兩階段派車與表單惡搞 ============ */
import { isAddressMatch, toHalfWidthDigits } from "./utils.js";

const NEGATION_PREFIX = /不要|別|千萬不要|不可|不行|勿|禁止|不能|切忌|沒必要|不用|別去|別讓/;

/**
 * 檢查命中關鍵字的同一子句前方是否帶有否定詞（如「千萬不要掐人中」）
 * @param {string} text
 * @param {RegExp} pattern
 * @returns {boolean}
 */
export function hasNegationBefore(text, pattern) {
  const match = text.match(pattern);
  if (!match || match.index == null) return false;
  const prefix = text.slice(Math.max(0, match.index - 8), match.index);
  const currentClause = prefix.split(/[，。！？、,.;；\n]/).pop() ?? "";
  return NEGATION_PREFIX.test(currentClause);
}

/** @type {readonly string[]} */
export const VOLUNTEER_EGG_LINES = [
  "我正在全力壓胸，這題等救護員接手再聊好嗎？",
  "我手不能停，請先給我急救相關指示就好！",
  "（邊壓胸邊問號）我們先專心把人救回來好嗎？"
];

/** @type {Readonly<Record<import("./types.js").CaseId, readonly import("./types.js").EasterEggRule[]>>} */
export const CASE_EASTER_EGGS = {
  c1: [
    {
      id: "c1_pry",
      priority: 82,
      override: true,
      blockIfNegated: true,
      pattern: /(扳開?|撬開?|硬開|踹開?|撞開?|拉開).{0,3}門|門.{0,2}(扳開?|撬開?|硬開|踹開?|撞開?|拉開)|爬.{0,4}(天花板|逃生口|通風口)|從上方爬/,
      reply: [
        "動作片看太多？卡三四樓間硬開會摔下去耶！",
        "阿姨正要扳門你還叫我們撬？！你是真 119 嗎！"
      ],
      bgLine: "小朋友：爬天花板會被電梯夾到啦！嗚嗚…",
      title: "硬撬電梯門",
      desc: "你叫受困者自行撬門或爬逃生口，全車廂差點崩潰。",
      tip: "自行撬門或爬逃生口恐因車廂滑動致死，應待專業人員斷電開啟。"
    },
    {
      id: "c1_jump",
      priority: 78,
      override: true,
      blockIfNegated: true,
      pattern: /(一起|用力|試著)?跳一跳|原地跳|往上跳|搖一搖|晃一晃|跺腳/,
      reply: [
        "在故障電梯裡跳？！你想送我們直達 B1 嗎！",
        "你認真嗎？我們連站穩都怕了還要我跳！"
      ],
      bgLine: "阿姨：你叫誰跳？！我氣喘快發作了！",
      title: "電梯原地跳",
      desc: "你叫受困者在故障電梯裡跳一跳，全車廂陷入恐慌。",
      tip: "故障電梯切忌跳躍晃動，應靠牆微蹲、抓緊扶手靜待救援。"
    },
    {
      id: "c1_fire",
      priority: 76,
      override: true,
      blockIfNegated: true,
      pattern: /點火|放火|燒開|打火機燒|(抽|點)(根|支)?[菸煙]/,
      reply: [
        "密閉電梯點火抽菸？！想順便升級成火警嗎！",
        "阿姨在氣喘耶，你還叫我們在裡面點火？！"
      ],
      bgLine: "（阿姨咳得更厲害了）",
      title: "密閉空間點火",
      desc: "你在受困電梯提議點火抽菸，差點幫分隊衝火警業績。",
      tip: "密閉空間嚴禁明火與吸菸，避免耗氧、誘發氣喘或釀成火災。"
    },
    {
      id: "c1_aunt_bad",
      priority: 75,
      override: true,
      blockIfNegated: true,
      pattern: /憋氣|忍住不呼吸|跑一跑|灌水|給阿姨喝(酒|咖啡|符水)|拍背就好/,
      reply: [
        "阿姨都喘不過氣了還這樣做？！比受困還危險！",
        "她氣喘發作耶！亂灌水會嗆到，快派救護車啦！"
      ],
      title: "氣喘反指標",
      desc: "面對氣喘發作的阿姨，你給出了讓報案人傻眼的偏方。",
      tip: "氣喘發作應採半坐臥休息、勿強灌水，確認吸入劑並儘速給氧。"
    },
    {
      id: "c1_ghost",
      priority: 42,
      override: false,
      pattern: /鬧鬼|有鬼|靈異|阿飄|鬼故事|恐怖片|七月|陰森|詛咒|紅衣小女孩/,
      reply: [
        "暗摸摸還講鬼故事？！小朋友哭得更大聲了！",
        "別再聊靈異事件了，我們只是電梯故障啦！"
      ],
      bgLine: "小朋友：嗚哇——真的有鬼嗎！？",
      title: "電梯講鬼故事",
      desc: "你在密閉電梯通話聊起鬼故事，把小朋友嚇到大哭。",
      tip: "受困密閉空間易引發恐慌，應溫和安撫並告知救援已在路上。"
    },
    {
      id: "c1_toilet",
      priority: 35,
      override: false,
      pattern: /直接尿|就地解決|尿在(裡面|角落|電梯)|脫褲子/,
      reply: [
        "電梯這麼小，就地解決要我們三個泡腳嗎！？",
        "你講得輕鬆，我們還要關在裡面十幾分鐘耶！"
      ],
      title: "電梯就地解決",
      desc: "你建議小朋友直接在電梯裡解決，遭全車廂一致否決。",
      tip: "可用聊天或數數轉移兒童注意力，比製造額外困擾更能穩定情緒。"
    }
  ],
  c2: [
    {
      id: "c2_pull_helmet",
      priority: 86,
      override: true,
      blockIfNegated: true,
      pattern: /(脫掉?|拔掉?|拿掉?|摘掉?|拆掉?).{0,4}安全帽|安全帽.{0,4}(脫掉?|拔掉?|拿掉?|摘掉?|拆掉?)/,
      reply: [
        "等等！急救課說車禍不能亂拔安全帽吧？傷脖子怎辦！",
        "她撞滿大力的，我不敢隨便拉她的頭脫安全帽…"
      ],
      bgLine: "路人：別亂拔安全帽！頸椎受傷會癱瘓！",
      title: "車禍拔安全帽",
      desc: "你指示路人拔車禍傷患安全帽，反被熱心路人上一課。",
      tip: "車禍恐合併頸椎損傷，除無呼吸且受過訓外，勿自行脫除安全帽。"
    },
    {
      id: "c2_bone",
      priority: 82,
      override: true,
      blockIfNegated: true,
      pattern: /喬骨|正骨|推拿|接回去|拉直|硬拉|硬扯|把腳(拉|抽)出來|幫她掰/,
      reply: [
        "幫她喬骨接回去？！我是上班族不是國術館啦！",
        "手腕都變形了還硬拉直？！她叫我別碰她！"
      ],
      bgLine: "女騎士：不要碰我的手！！好痛！！",
      title: "路邊喬骨師傅",
      desc: "你企圖遠端教路人硬拉骨折肢體，嚇得傷患連忙護手。",
      tip: "疑似骨折變形或肢體受壓切勿硬拉復位，應保持原位等專業處置。"
    },
    {
      id: "c2_smoke",
      priority: 82,
      override: true,
      blockIfNegated: true,
      pattern: /(抽|點)(根|支)?[菸煙]|打火機|點火|照亮/,
      reply: [
        "地上都在漏油耶！點火抽菸我們會上社會頭條！",
        "漏油旁點火？！你想順便測消防車多快嗎！"
      ],
      bgLine: "路人：靠！汽油旁邊誰拿打火機？快收起來！",
      title: "漏油現場點火",
      desc: "你在機車漏油現場提議點火抽菸，路人集體倒退十步。",
      tip: "車禍漏油應立刻遠離火源、禁菸與熄火，並通報相關單位警戒。"
    },
    {
      id: "c2_water",
      priority: 72,
      override: true,
      blockIfNegated: true,
      pattern: /灌水|喝點?水|喝飲料|買飲料|抹(牙膏|萬金油|綠油精|草藥|醬油)|塗(牙膏|醬油)/,
      reply: [
        "頭暈灌水、傷口抹牙膏？！超商店員都在搖頭了！",
        "他剛剛說頭暈想吐耶，我不敢亂給他喝東西！"
      ],
      title: "創傷亂給偏方",
      desc: "你建議給創傷頭暈騎士灌水抹牙膏，連超商店員都無言。",
      tip: "創傷且可能手術或意識變化者不宜飲水，傷口請用乾淨布直接加壓。"
    },
    {
      id: "c2_rps",
      priority: 42,
      override: false,
      pattern: /剪刀石頭布|猜拳|單挑|打一架|輸贏|決鬥/,
      reply: [
        "叫兩個流血的人猜拳定肇責？！她右手都舉不起來！",
        "完蛋，男生好像真想單挑了…拜託別出餿主意！"
      ],
      bgLine: "男騎士：猜就猜啊！（路人：你還在頭暈欸！）",
      title: "猜拳定肇責",
      desc: "你建議猜拳單挑決定肇責，差點把車禍變成街頭鬥毆。",
      tip: "119 不介入肇責判定，應優先安撫並保護傷患，肇責交由警方。"
    },
    {
      id: "c2_selfie",
      priority: 36,
      override: false,
      pattern: /打卡|發限動|ig|限時動態|開直播|自拍|帥不帥|改裝|排氣管/i,
      reply: [
        "都撞成這樣還發限動？！你是 119 還是網紅公司！",
        "滿地車殼碎片跟血，誰管機車帥不帥啦！"
      ],
      title: "事故打卡王",
      desc: "你在車禍報案時關心發限動與車帥不帥，報案人滿頭問號。",
      tip: "通話應聚焦地點、人數、受困與安全指引，勿浪費緊急線路。"
    }
  ],
  c3: [
    {
      id: "c3_folk",
      priority: 92,
      override: true,
      blockIfNegated: true,
      pattern: /掐人中|按人中|人中|刮痧|放血|刺手指|拍腳底|拔罐|收驚|喝符水|香灰|喊魂|叫魂|潑冷水|賞巴掌|打耳光/,
      reply: [
        "我爸都沒呼吸了還掐人中刮痧？！不是要做 CPR 嗎！",
        "放血收驚？！你確定是 119？快教我正確急救啦！"
      ],
      bgLine: "媽媽：別聽偏方啦！不是應該馬上壓胸嗎！？",
      title: "OHCA 民間偏方",
      desc: "面對無呼吸患者你開出掐人中或放血偏方，家屬急到崩潰。",
      tip: "心跳停止時偏方完全無效，唯一關鍵是立刻高品質壓胸與儘早 AED。"
    },
    {
      id: "c3_shock",
      priority: 92,
      override: true,
      blockIfNegated: true,
      pattern: /插座|電線|電蚊拍|電擊棒|電池|微波爐|吹風機|自己電/,
      reply: [
        "拿插座電我爸？！那是 110 伏特，要我們一起走嗎！",
        "電蚊拍哪能當 AED 用啦！我媽嚇到差點摔手機！"
      ],
      bgLine: "媽媽：他在講什麼瘋話？快去拿真正的 AED！",
      title: "土砲電器電擊",
      desc: "你建議拿插座或電蚊拍替代 AED，差點釀成雙人觸電。",
      tip: "絕不可用日常電器替代 AED，取得真正 AED 前請持續不中斷壓胸。"
    },
    {
      id: "c3_feed",
      priority: 88,
      override: true,
      blockIfNegated: true,
      pattern: /灌水|喝水|餵藥|塞藥|舌下錠|救心|喝牛奶|喝糖水|餵東西/,
      reply: [
        "我爸沒意識叫不醒，灌水餵藥會直接嗆氣管吧！",
        "他嘴巴張不開也沒吞嚥反應，硬塞會窒息啦！"
      ],
      title: "昏迷強行灌食",
      desc: "你叫家屬對無意識無呼吸患者灌水餵藥，所幸未照做。",
      tip: "意識不清或無呼吸者嚴禁經口給水或藥物，以免阻塞呼吸道。"
    },
    {
      id: "c3_taxi",
      priority: 84,
      override: true,
      blockIfNegated: true,
      pattern: /計程車|小黃|uber|自己載|自己送|騎車載|背下樓|扛下樓|抱下樓/i,
      reply: [
        "七十公斤沒呼吸怎扛下四樓坐小黃？車上也不能壓胸！",
        "小黃司機看到沒呼吸會嚇死啦！快派救護車來！"
      ],
      title: "叫小黃載 OHCA",
      desc: "你叫家屬把無呼吸父親扛下樓搭小黃，把搶救變搬家難題。",
      tip: "OHCA 切勿自行搬運搭車以免中斷 CPR，應原地平躺硬地立刻壓胸。"
    },
    {
      id: "c3_inherit",
      priority: 48,
      override: false,
      pattern: /遺產|財產|密碼|提款卡|受益人|遺囑|分家產|後事|棺材|塔位/,
      reply: [
        "現在問遺產跟提款卡密碼？！他還有救耶有沒有良心！",
        "救人時刻你在談後事？！掛掉我要投訴你！"
      ],
      bgLine: "媽媽：誰在電話裡亂講不吉利的話！！",
      title: "搶救問遺產",
      desc: "在搶救關鍵時刻問起遺產與後事，差點被家屬當場申訴。",
      tip: "面對危急家屬應穩住情緒，給予明確可執行的救命步驟。"
    },
    {
      id: "c3_dance",
      priority: 40,
      override: false,
      pattern: /抖音|tiktok|直播|跳舞|放音樂|唱首歌/i,
      reply: [
        "我爸倒在地上你叫我拍抖音？！別開這種玩笑好嗎！",
        "（哽咽）拜託認真一點…我爸臉越來越紫了…"
      ],
      title: "急救拍抖音",
      desc: "在生死交關的客廳提議拍短影音，讓家屬徹底崩潰。",
      tip: "想幫報案人抓壓胸節奏，請直接開啟右側「CPR 節拍器」。"
    }
  ]
};

/** @type {readonly import("./types.js").EasterEggRule[]} */
export const GENERAL_EASTER_EGGS = [
  {
    id: "gen_food",
    priority: 44,
    pattern: /外送|uber\s*eats|foodpanda|熊貓|珍奶|珍珠奶茶|手搖|飲料|雞排|便當|麥當勞|肯德基|披薩|漢堡|拉麵|宵夜|點餐|大冰奶|去冰|微糖/i,
    reply: [
      "這是 119 不是外送平台！沒心情點大冰奶啦！",
      "餓了嗎？先派車來，救完我請分隊喝飲料行不行！"
    ],
    title: "119 點外送",
    desc: "你在報案電話聊起外送手搖飲，報案人懷疑打錯訂餐專線。",
    tip: "緊急電話分秒必爭，應聚焦地點、人數、意識呼吸與危害。"
  },
  {
    id: "gen_zodiac",
    priority: 42,
    pattern: /星座|水逆|mbti|血型|算命|塔羅|紫微|八字|風水|運勢|流年|十二生肖/i,
    reply: [
      "現在問星座跟 MBTI？！我不管水逆，先派車來！",
      "什麼人格很重要嗎？我現在是「快崩潰型 HELP」啦！"
    ],
    title: "報案問星座",
    desc: "你在報案時打聽星座與 MBTI，順手發明了 HELP 人格。",
    tip: "與案件無關的個人背景不需詢問，避免佔用緊急通話時間。"
  },
  {
    id: "gen_scam",
    priority: 50,
    pattern: /貸款|借錢|匯款|轉帳|atm|解除分期|投資|飆股|靈骨塔|推銷|辦卡|買保險|刷卡/i,
    reply: [
      "打 119 求救你推銷貸款叫我按 ATM？！詐騙喔！",
      "命都快沒了還叫我匯款？等等我改打 165 檢舉你！"
    ],
    title: "119 兼差推銷",
    desc: "你在 119 值班台推銷或要人匯款，差點被反手報警 165。",
    tip: "119 為公部門免費緊急救援專線，應專注派車與線上急救指導。"
  },
  {
    id: "gen_diy",
    priority: 46,
    pattern: /自己(處理|解決|救|查|看|想辦法)|google|估狗|chatgpt|問\s*ai|維基|youtube|上網查/i,
    reply: [
      "叫我自己 Google？！能解決我還打 119 幹嘛！",
      "這麼急還叫我問 AI？！AI 又不會開救護車來！"
    ],
    title: "叫報案人自查",
    desc: "你叫驚慌失措的報案人自己上網查，貫徹極致放生哲學。",
    tip: "高壓現場報案人容易慌張，應給出簡短、單一、明確的指令。"
  },
  {
    id: "gen_superhero",
    priority: 40,
    pattern: /超人|鋼鐵人|蜘蛛人|奧特曼|蝙蝠俠|孫悟空|魔法|咒語|念經|外星人|哆啦a夢|柯南/i,
    reply: [
      "叫超人奧特曼來救？！分隊車庫沒停鋼鐵人裝甲啦！",
      "我打的是 119 不是復仇者熱線！拜託派真車過來！"
    ],
    title: "呼叫超級英雄",
    desc: "你試圖呼叫超人或魔法救災，可惜高醫分隊只有九台車。",
    tip: "善用分隊對應車輛與急救先鋒志願者，才是最可靠的戰力。"
  },
  {
    id: "gen_lottery",
    priority: 38,
    pattern: /樂透|威力彩|明牌|幾號會開|股票|台積電|比特幣|虛擬幣|加密貨幣|賭博/i,
    reply: [
      "現在聊台積電跟明牌？！先讓我活著看下一期開獎！",
      "明牌我不知道，再不派車明天頭條就是這裡了！"
    ],
    title: "119 問明牌",
    desc: "你在值班台關心股票與樂透明牌，報案人只想買救護車快到。",
    tip: "專注現場核心需求，別讓閒聊延誤第一梯次黃金 60 秒。"
  },
  {
    id: "gen_quit",
    priority: 48,
    pattern: /下班|午休|休息中|不想上班|不想救|改天|明天再|抽號碼牌|排隊|請按\s*\d|語音信箱|已讀不回|沒空|好懶|睡覺/,
    reply: [
      "119 哪有午休跟抽號碼牌？！叫我改天再救喔！",
      "別裝語音信箱了！我聽到你在打字了啦！"
    ],
    title: "119 宣稱下班",
    desc: "你在緊急報案時宣告午休下班或抽號碼牌，報案人血壓飆升。",
    tip: "119 全年無休，確認緊急狀況須立即受理派車，不可推託。"
  },
  {
    id: "gen_wrong_num",
    priority: 45,
    pattern: /打錯|打\s*110|打\s*113|打\s*1999|打\s*165|去打別支|自己掛/,
    reply: [
      "我沒打錯啦！這是救護消防案不是 1999，別叫我掛！",
      "拜託別踢皮球了，現場真的很緊急耶！"
    ],
    title: "踢皮球轉接",
    desc: "你試圖把緊急報案轉給 1999 或叫民眾掛電話，差點延誤救援。",
    tip: "確認有危急或受困應立即派車，需警力協助由派遣台通報 110。"
  },
  {
    id: "gen_mash",
    priority: 32,
    pattern: /(.)\1{4,}|^[asdfghjklqwertyuiopzxcvbnm]{5,}$/i,
    reply: [
      "你臉壓到鍵盤了，還是分隊的貓踩到鍵盤？！",
      "你傳一串外星文過來…到底有沒有要派車啦！"
    ],
    title: "鍵盤亂碼",
    desc: "你在通話中送出疑似貓踩鍵盤的亂碼，報案人一臉問號。",
    tip: "緊急通話用詞越簡短清晰越好，一句一問最能加快確認速度。"
  }
];

/**
 * 登錄彩蛋至當前通話（回傳是否為首次觸發）
 * @param {import("./types.js").CallSession | null} session
 * @param {import("./types.js").EasterEggRule | null} egg
 * @returns {boolean}
 */
export function registerEasterEgg(session, egg) {
  if (!session || !egg || !egg.id) return false;
  const isNew = !session.easterEggs.has(egg.id);
  if (isNew) session.easterEggs.set(egg.id, egg);
  return isNew;
}

/**
 * 依優先權由高到低取得本通所有彩蛋
 * @param {import("./types.js").CallSession | null} session
 * @returns {import("./types.js").EasterEggRule[]}
 */
export function getSortedEasterEggs(session) {
  if (!session) return [];
  return [...session.easterEggs.values()].sort((a, b) => b.priority - a.priority);
}

/**
 * 比對對話訊息是否觸發案件專屬或通用彩蛋
 * @param {import("./types.js").CallSession} session
 * @param {string} text
 * @returns {import("./types.js").EasterEggRule | null}
 */
export function matchChatEasterEgg(session, text) {
  const caseList = CASE_EASTER_EGGS[session.caseData.id] ?? [];
  for (const egg of caseList) {
    if (egg.pattern && egg.pattern.test(text) && (!egg.blockIfNegated || !hasNegationBefore(text, egg.pattern))) {
      return egg;
    }
  }
  for (const egg of GENERAL_EASTER_EGGS) {
    if (egg.pattern && egg.pattern.test(text)) return egg;
  }
  return null;
}

/**
 * 兩階段寫實派遣彩蛋判定：
 * 1. 出門當下（回傳無線電覆誦）：出勤人員尚未見到現場，僅針對「派遣單本身明顯矛盾／不合比例」覆誦確認。
 * 2. 抵達現場（crewLine / arriveBg）：到場發現實況與派遣單或車輛落差，才於現場吐槽。
 * @param {import("./types.js").CallSession} session
 * @param {import("./types.js").VehicleId[]} waveVehicles
 * @param {import("./types.js").DispatchFormSnapshot} form
 * @param {boolean} isFirstWave
 * @param {boolean} silent
 * @returns {string[]}
 */
export function evaluateDispatchEasterEggs(session, waveVehicles, form, isFirstWave, silent) {
  const caseId = session.caseData.id;
  /** @type {string[]} */
  const radios = [];
  const dispatched = session.dispatchedVehicles;
  if (form.type) session.lastFormType = form.type;

  const countRaw = toHalfWidthDigits(form.cnt).trim();
  const countNum = countRaw ? Number(countRaw) : NaN;

  /**
   * @param {import("./types.js").EasterEggRule} egg
   * @param {string | null} radioText
   */
  const recordEgg = (egg, radioText) => {
    registerEasterEgg(session, egg);
    if (!silent && radioText && !session.sentEggRadios.has(egg.id)) {
      session.sentEggRadios.add(egg.id);
      radios.push(radioText);
    }
  };

  if (dispatched.size >= 7) {
    // 僅當派遣單屬於一般規模（非火災／水域／大傷）卻派 7–9 車，出門才覆誦質疑比例
    const isLargeSlip = form.type === "fire" || form.type === "water" || (!Number.isNaN(countNum) && countNum >= 10);
    const radioText = isLargeSlip
      ? null
      : dispatched.size === 9
        ? "利民，一般案件派全分隊九車，確定沒按錯？"
        : `利民，一般案出動 ${dispatched.size} 車，隊部快空城了，確定？`;

    recordEgg(
      {
        id: "veh_all9",
        priority: 100,
        crewLine: (state) => {
          if (state.lastFormType === "fire") return "喂，全分隊衝到場根本沒起火，巷子被我們塞爆了！";
          if (state.lastFormType === "water") return "喂，全分隊到場根本沒淹水，整條路被我們塞爆！";
          return "喂，全分隊到場才發現是小案，整條路被我們塞爆！";
        },
        arriveBg: "路人：哇靠！整個高雄的消防車都來了喔？！",
        headTag: "（附帶分隊唱空城計）",
        title: "抄家式總動員",
        desc: "你把高醫分隊幾乎所有車全派出去，把現場周邊塞到水洩不通。",
        story: "高醫分隊車庫幾乎傾巢而出，把巷口塞爆，隊部一度唱空城計。",
        outcome: "過度派遣耗盡分隊量能又堵住巷口，必須留戰力給下件急案。",
        tip: "消防資源有限，派遣應「足夠但不浪費」，保留待命戰力。"
      },
      radioText
    );
  }

  if (dispatched.has("B")) {
    const radioText = form.type !== "water" ? "利民，非水域案派高醫艇，要陸上行舟嗎？" : null;
    /** @type {Record<import("./types.js").CaseId, string>} */
    const boatCrewByCase = {
      c1: "喂，拖救生艇到大樓門口了，根本沒淹水啊！",
      c2: "喂，大太陽拖救生艇來車禍現場，路人都在笑！",
      c3: "喂，我們拖救生艇來四樓民宅，沒淹水啦！"
    };
    recordEgg(
      {
        id: "veh_boat",
        priority: 96,
        crewLine: boatCrewByCase[caseId],
        arriveBg: "路人：欸你看！消防隊竟然拖一艘船來！",
        headTag: "（附帶陸上行舟奇觀）",
        title: "陸上行舟指揮",
        desc: "你在乾燥的市區案件派出救生艇，讓車隊上演陸上行舟。",
        story: "拖曳式救生艇只能在柏油路旁吹風，成了全區最高回頭率焦點。",
        outcome: "救生艇專用於水域救援，派去陸地案件徒佔牽引車與人力。",
        tip: "選車前可先點車輛看用途：高醫艇僅用於水域救援。"
      },
      radioText
    );
  }

  if (dispatched.has("31")) {
    const radioText = form.type === "ems" || form.type === "trauma" ? "利民，救護案派雲梯車，要高空吊掛嗎？" : null;
    /** @type {Record<import("./types.js").CaseId, string>} */
    const ladderCrewByCase = {
      c1: "喂，雲梯車到了，但電梯在室內根本伸不進去！",
      c2: "喂，平面車禍開雲梯車來，根本派不上用場！",
      c3: "喂，巷子太窄雲梯車卡住了，一般救護不用派啦！"
    };
    recordEgg(
      {
        id: "veh_ladder",
        priority: 85,
        crewLine: ladderCrewByCase[caseId],
        title: "亂派雲梯車",
        desc: "在不需高空外部救援的案件派雲梯車，差點在巷弄卡關。",
        story: "雲梯車到場無處伸展，司機在路人圍觀下苦倒十分鐘才退出巷口。",
        outcome: "雲梯車體積龐大，專用於高樓外部救援，非必要出勤易塞巷道。",
        tip: "高醫31 雲梯車僅用於高樓外部救生或高空火警。"
      },
      radioText
    );
  }

  if (dispatched.has("61")) {
    const radioText = form.type !== "fire" ? "利民，沒報火災派水庫車，要去沖地板？" : null;
    recordEgg(
      {
        id: "veh_tank",
        priority: 80,
        crewLine: "喂，開十噸水庫車進來才發現沒起火，還差點卡巷口！",
        title: "無火派水庫車",
        desc: "現場毫無火苗，你卻派了滿載十幾噸水的水庫車助陣。",
        story: "水庫車停在路邊毫無用武之地，只能閃燈提供心理安慰。",
        outcome: "水庫車專供大型火警大量水源，非火警出勤白佔重型戰力。",
        tip: "高醫61 水庫車僅於需大量水源之火警或洗消任務派遣。"
      },
      radioText
    );
  }

  if (isFirstWave && waveVehicles.length === 1 && waveVehicles[0] === "P") {
    recordEgg(
      {
        id: "veh_cmd_only",
        priority: 88,
        crewLine: "喂，警備車四人兩手空空到了，先陪聊等加派…",
        title: "單派警備車",
        desc: "第一梯次只派載人警備車，隊員到場無擔架也無器材。",
        story: "警備車人員到場兩手空空，只能先口頭安撫、苦等主力支援。",
        outcome: "警備車僅作人力支援，無法取代救護車或消防救助車輛。",
        tip: "高醫警僅為支援車，切勿單獨取代 91/92 或 12/16/71。"
      },
      "利民，第一梯只派警備車？沒擔架也沒器材耶！"
    );
  }

  if (isFirstWave && session.log.filter((entry) => entry.role === "d").length <= 1) {
    recordEgg(
      {
        id: "veh_blind",
        priority: 70,
        title: "盲狙通靈派車",
        desc: "電話剛接起來一題沒問就派車，車隊被迫靠第六感出勤。",
        tip: "快固然重要，至少確認確切地點與基本狀況再派第一梯次。"
      },
      "利民，半句沒問就派車？要我們通靈找人嗎？"
    );
  }

  if (session.dispatchWaves.length >= 3) {
    recordEgg(
      {
        id: "veh_drip",
        priority: 58,
        title: "擠牙膏加派",
        desc: "同案分三梯以上慢慢加派，分隊警鈴響到像防空演習。",
        tip: "掌握核心狀況後一次派出合適首梯，有新變化再精準加派。"
      },
      `利民，第 ${session.dispatchWaves.length} 梯了，鐵捲門快過熱，能一次派好嗎？`
    );
  }

  // 錯選水域／火災：出門當下隊員只看派遣單、照單穿裝備出門，到場見到乾燥／無火才吐槽
  if (form.type === "water") {
    recordEgg(
      {
        id: "form_type_water",
        priority: 78,
        crewLine: "喂，我們穿救生衣到門口，現場根本沒淹水啦！",
        arriveBg: "路人：大太陽穿救生衣來，這邊有淹水嗎？",
        title: "陸地選水域",
        desc: "你在陸地案勾選水域救援，害隊員穿救生衣拎拋繩袋白跑。",
        tip: "派遣單類別決定隊員攜帶的裝備與預案，務必如實勾選。"
      },
      null
    );
  } else if (form.type === "fire") {
    recordEgg(
      {
        id: "form_type_fire",
        priority: 76,
        crewLine: "喂，全套消防衣衝進來，現場根本沒起火冒煙！",
        arriveBg: "路人：沒失火啦！你們穿全套裝備不熱喔？",
        title: "無火報火災",
        desc: "你把非火警標成火災，害消防員大熱天白背 20 公斤裝備。",
        tip: "無起火冒煙時請依性質選救助或救護，避免錯啟火警編組。"
      },
      null
    );
  }

  if (countRaw && (Number.isNaN(countNum) || countNum <= 0 || countNum >= 20)) {
    const radioText = Number.isNaN(countNum)
      ? `利民，人數寫「${form.cnt.slice(0, 6)}」是什麼單位？請確認！`
      : countNum <= 0
        ? `利民，傷患填 ${countNum} 人，我們去救空氣嗎？`
        : `利民，人數填 ${countNum} 人？確定要啟動大傷嗎？`;
    recordEgg(
      {
        id: "form_cnt_absurd",
        priority: 73,
        crewLine: countNum >= 20 ? `喂，到場哪來 ${countNum} 人，差點白啟動大傷！` : undefined,
        title: "傷患人數異常",
        desc: `你在人數欄填寫了「${form.cnt}」，差點啟動大傷應變。`,
        tip: "人數決定救護車數與是否啟動大傷（MCI），請依實填寫。"
      },
      radioText
    );
  }

  const address = (form.addr || "").trim();
  if (
    address &&
    !isAddressMatch(session.caseData, address) &&
    /火星|月球|太空|外星|地獄|天堂|陰間|我家|你家|不知道|隨便|^無$|沒有|總統府|白宮|霍格華茲|木葉|高醫操場|學校|測試|test|abc|^123|87|哈哈|笑死|救命/i.test(
      address
    )
  ) {
    recordEgg(
      {
        id: "form_addr_absurd",
        priority: 74,
        title: "地址惡搞",
        desc: `你在地址欄填了「${address.slice(0, 14)}」，害車上導航當機。`,
        tip: "地址是最優先情資，哪怕只有路口、招牌或電桿編號也要如實寫。"
      },
      `利民，地址寫「${address.slice(0, 8)}」，導航直接當機啦！`
    );
  }

  const note = (form.note || "").trim();
  if (note) {
    const foodNote = /珍奶|奶茶|飲料|雞排|便當|麥當勞|星巴克|咖啡|宵夜|外送|順便買|帶一杯/;
    const trollNote = /自求多福|放生|加油|保重|靠你們|隨便|沒事|應該沒事|哈哈|笑死|好累|想下班|薪水小偷|摸魚|87|白痴|笨蛋|\bgg\b|\brip\b/i;
    if (foodNote.test(note) || trollNote.test(note)) {
      const radioText = foodNote.test(note)
        ? "利民，鳴笛出勤不能順路買手搖飲啦！"
        : "利民，備註寫這個沒用，給點現場情資好嗎？";
      recordEgg(
        {
          id: "form_note_prank",
          priority: 65,
          title: "備註欄塗鴉",
          desc: `你在現場備註欄留下了無關留言「${note.slice(0, 18)}」。`,
          tip: "備註欄供出勤人員快速掃視入口、樓層與傷勢，寫重點最省時。"
        },
        radioText
      );
    }
  }

  return radios;
}

/**
 * 依整班解鎖的彩蛋頒發隱藏稱號
 * @param {readonly import("./types.js").EasterEggSummary[]} allEggs
 * @returns {string | null}
 */
export function getEasterEggBadge(allEggs) {
  if (!allEggs.length) return null;
  /** @param {string} id */
  const has = (id) => allEggs.some((egg) => egg.id === id);
  if (has("veh_all9")) return "🥚 隱藏稱號：高醫分隊抄家總指揮";
  if (has("veh_boat")) return "🥚 隱藏稱號：三民區陸上行舟設計師";
  if (["c3_folk", "c3_shock", "c3_feed", "c2_pull_helmet", "c2_bone", "c1_pry", "c1_jump"].some(has)) {
    return "🥚 隱藏稱號：偏方與危險操作測試員";
  }
  if (["form_addr_absurd", "form_cnt_absurd", "form_note_prank", "form_type_water", "form_type_fire"].some(has)) {
    return "🥚 隱藏稱號：派遣單惡搞藝術家";
  }
  if (["veh_ladder", "veh_tank", "veh_cmd_only"].some(has)) return "🥚 隱藏稱號：車庫盲抽調度員";
  if (allEggs.length >= 4) return "🥚 隱藏稱號：119 資深彩蛋獵人";
  return "🥚 隱藏稱號：119 靈魂拷問師";
}
