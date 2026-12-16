// @ts-check
/* ============ 案件劇本、閒聊台詞、志願者與背景音設定（語意化具名物件） ============ */
import { formatDuration } from "./utils.js";
import { getVehicleCode } from "./vehicles.js";

/** @type {Readonly<Record<string, RegExp>>} */
export const TOPIC_PATTERNS = {
  addr: /地址|哪裡|哪里|位置|在哪|地點|什麼路|哪條路|在幾號|住幾號|幾號幾樓|路口|門牌|哪邊|哪棟|哪一棟|住址/,
  phone: /電話|號碼|手機|聯絡|回撥/,
  what: /怎麼了|發生|什麼事|什麼狀況|什麼情況|怎麼回事|情形|狀況/,
  count: /幾個|幾位|多少人|幾人|人數|幾名|多少個|多少位/,
  conscious: /意識|清醒|叫得醒|叫的醒|反應|回應|昏迷|醒著|醒的|會講話|會說話|拍.*肩/,
  breath: /呼吸|起伏|喘|有氣/,
  injury: /受傷|傷勢|傷到|流血|骨折|哪裡痛|不舒服|外傷|傷/,
  name: /貴姓|大名|姓名|怎麼稱呼|你是誰|什麼名字|您貴/,
  floor: /幾樓|樓層|卡在哪|哪一層|哪層/,
  manager: /管理員|警衛|電梯公司|維修|廠商|保全/,
  hazard: /漏油|起火|冒煙|危險|車道|交通|擋到|阻塞|安全嗎/,
  age: /幾歲|年紀|年齡|多大|性別|男的|女的|男生|女生|男性|女性/,
  history: /病史|疾病|慢性病|吃藥|用藥|過敏|心臟病|以前有/,
  when: /多久|什麼時候|何時|幾分鐘|怎麼倒|目擊|看到他倒/,
  access: /電梯|大門|鐵門|怎麼上去|開門|開鎖|門鎖|門.*(開|鎖)|接應|樓下/,
  cpr: /cpr|壓胸|按壓|心肺復甦|壓他的胸|胸部中央/i,
  aed: /aed|電擊器|去顫/i,
  calm: /冷靜|不要緊張|別緊張|不要.*(扳|撬|硬開)|不要亂動|待在原地|不要自己|不可以|不行|千萬不要|等.*(救援|我們|消防)/,
  nomove: /不要.*移動|不要動|別動|加壓|止血|不要搬|不要讓|先不要|不可以|不行|原地/
};

/** @type {Readonly<Record<string, string>>} */
export const TOPIC_EXAMPLES = {
  entrance: "大樓的門口開在哪一條路上？",
  trapped: "有沒有人被車子壓住或卡住？",
  sign: "你附近有沒有路牌或門牌？或是路燈桿、變電箱上的編號？",
  addr: "請問現場的地址是？",
  floor: "電梯停在幾樓？",
  count: "總共有幾個人？",
  injury: "有沒有人受傷或不舒服？",
  conscious: "他叫得醒嗎？拍他有沒有反應？",
  breath: "他有沒有在呼吸？胸口有沒有起伏？",
  cpr: "請開擴音、把手機放旁邊。我教你做 CPR：讓他平躺，雙手交疊壓胸口中央，用力快速地壓…"
};

/** @type {Readonly<Record<import("./types.js").ToolId, string>>} */
export const TOOL_NAMES = {
  metro: "CPR 節拍器",
  police: "通知警方",
  locate: "手機定位",
  pioneer: "急救先鋒／聽見AED"
};

/** @type {ReadonlySet<string>} */
export const HIDDEN_CHECKLIST_KEYS = new Set(["phone", "name", "history", "aunt", "calm", "brace"]);

const SOOTHE_PATTERN =
  /冷靜|深呼吸|慢慢(說|講)|不要緊張|別緊張|不要慌|別慌|聽我說|我會幫你|我在這裡|先不要急/;

/** @type {import("./types.js").CaseTopic} */
const SOOTHE_TOPIC = {
  key: "soothe",
  label: "安撫報案人情緒",
  reply: "（吸一口氣）好…好，我冷靜，你說。",
  critical: false,
  isInstruction: true,
  requires: null,
  pattern: SOOTHE_PATTERN
};

const NEVER_MATCH = /$^/;

/* ---- 閒聊台詞：不影響評分，讓報案人在一般閒聊時有自然回應 ---- */

/** @type {Readonly<Record<import("./types.js").CaseId, readonly import("./types.js").ChatRule[]>>} */
export const CHAT_RULES = {
  c1: [
    { pattern: /消防車還是?救護車|要什麼車|哪種車/, reply: "我不知道要叫什麼車…反正我們被關在電梯裡，還有人很喘！" },
    { pattern: /訊號|收訊|斷斷續續/, reply: "電梯裡收訊不太好，斷斷續續的，你講慢一點。" },
    { pattern: /廁所|尿尿/, reply: "小朋友說想上廁所…拜託你們快一點。" },
    { pattern: /小朋友|小孩|小學生|弟弟|妹妹/, reply: ["小朋友是鄰居的小孩，一直在哭，我在哄他。", "小朋友還好，就是嚇到了。"] },
    { pattern: /開門鍵|按.*(樓層|按鈕)|按了.*沒/, reply: "開門鍵我按到手都痛了，完全沒反應。" },
    { pattern: /電梯.*(牌子|品牌|廠牌|載重|新|舊|老|壞)|常常壞|保養/, reply: "這部電梯很舊了，常常怪怪的，上個月才修過。" },
    { pattern: /卡多久|關多久|困多久|多久了|什麼時候(卡|停|開始)/, reply: "大概卡了五分鐘了吧，感覺像過了一個小時。" },
    { pattern: /喝水|有水|食物|吃的/, reply: "我包包裡有一瓶水，先給阿姨喝了一口。" },
    { pattern: /熱不熱|溫度|流汗|很熱/, reply: "裡面又悶又熱，大家都在流汗。" },
    { pattern: /撞門|踢門|敲門|拍門|喊|叫救命/, reply: "我們有拍門大喊，外面好像沒人聽到。" },
    { pattern: /樓梯|逃生口|天花板|爬出/, reply: "天花板有一塊板子，可是我們搆不到，也不敢亂爬。" },
    { pattern: /幾部電梯|哪一部|哪部|左邊|右邊|貨梯|客梯/, reply: "這棟有兩部電梯，我們是靠裡面的那一部。" },
    { pattern: /害怕|怕不怕|嚇到/, reply: "當然怕啊！小朋友都嚇哭了。" },
    { pattern: /要去幾樓|去哪一樓|住幾樓|回家/, reply: "我要回 7 樓的家，結果坐到一半就停了。" },
    { pattern: /門縫|看得到外面|外面.*(有人|聲音)/, reply: "門縫只有一點點，看出去黑黑的，是牆壁。" },
    { pattern: /有人經過|鄰居|腳步聲/, reply: "剛剛好像有腳步聲，可是我們喊了沒人回。" },
    { pattern: /站著|站多久|腳痠|坐在地上/, reply: "我跟小朋友站著，阿姨靠著牆坐在地上。" },
    { pattern: /包包|行李|推車|寵物|帶.*東西/, reply: "就我們三個人，沒有帶什麼大東西。" },
    { pattern: /電梯.*(晃|聲音)|怪聲|有聲音嗎/, reply: "剛剛『喀』了一聲就不動了，現在很安靜。" },
    { pattern: /誰的手機|幾支手機|用.*手機打/, reply: "是用我的手機打的，阿姨跟小朋友都沒帶。" },
    { pattern: /你先生|你老公|你家人|家裡有人/, reply: "我先生在家，我等一下打給他。" },
    { pattern: /趕時間|遲到|本來要/, reply: "我本來要回家煮飯的…現在都不重要了。" },
    { pattern: /唱歌|講故事|聊聊天|轉移注意/, reply: "好，我跟小朋友講講話，讓他不要一直哭。" },
    { pattern: /口罩/, reply: "阿姨把口罩拿下來了，她說這樣比較好呼吸。" },
    { pattern: /超重|擠|太多人/, reply: "沒有超重啦，才三個人而已。" },
    { pattern: /地震|停電|跳電/, reply: "沒有地震，外面好像也沒停電，就電梯自己停了。" }
  ],
  c2: [
    { pattern: /消防車還是?救護車|要什麼車|哪種車/, reply: "救護車啦！有人受傷了！" },
    { pattern: /誰.*(錯|對)|闖紅燈|怎麼撞|肇事|車速|超速|誰撞誰/, reply: "我沒看清楚怎麼撞的，我騎過來的時候他們已經倒在地上了。" },
    { pattern: /車牌|車號|車型|什麼顏色|哪一牌/, reply: "一台白色、一台黑色的機車，車牌我沒注意看。" },
    { pattern: /認識|朋友|你的家人|你是誰/, reply: "我不認識他們，我只是剛好路過。" },
    { pattern: /家屬|家人|通知.*家|聯絡.*家/, reply: "他們自己在打電話給家人了。" },
    { pattern: /喝酒|酒味|酒駕/, reply: "我沒聞到酒味…不確定啦。" },
    { pattern: /車流|車多|塞車|紅綠燈|號誌/, reply: "車滿多的，紅綠燈是正常的，大家都繞過去。" },
    { pattern: /三角|警示|擋車|指揮|雙黃燈|閃燈/, reply: "有路人把機車停在後面打雙黃燈擋著。" },
    { pattern: /行車紀錄|監視器|錄到/, reply: "路口有監視器，我自己沒有行車紀錄器。" },
    { pattern: /你先走|可以走|留在現場|不要走|不要離開|等我們/, reply: "我會留在這裡等你們來，不會走。" },
    { pattern: /下雨|路滑|路面/, reply: "沒下雨，路面是乾的。" },
    { pattern: /在哭|情緒|嚇到|罵/, reply: "女生在哭，男生一直在唸。" },
    { pattern: /幾歲|年紀|年輕|學生/, reply: "看起來都二十幾歲，像是學生。" },
    { pattern: /證件|健保卡|身分證|名字|叫什麼/, reply: "我不知道他們叫什麼，等你們來再問啦。" },
    { pattern: /機車.*(壞|爛|損|扶)|車子.*(移|牽|扶)/, reply: "兩台車都倒在地上，車殼碎了一地，我先不去動它。" },
    { pattern: /救護車.*(到了|來了)|鳴笛|警笛|看到.*救護車/, reply: "還沒看到耶…遠遠好像有聲音，不知道是不是。" },
    { pattern: /圍觀|看熱鬧|路人.*(多|幾個)/, reply: "旁邊圍了五六個人，有人在幫忙擋車。" },
    { pattern: /紗布|急救箱|衛生紙|毛巾|包紮/, reply: "有路人去便利商店買了紗布，先幫他蓋著。" },
    { pattern: /喝水|給.*水/, reply: "要給他們喝水嗎？…好，我先不給。" },
    { pattern: /東西掉|手機掉|錢包|物品|安全帽在/, reply: "他們的東西散了一地，我幫忙撿到旁邊了。" },
    { pattern: /你.*(騎車|開車|怎麼來)|你的車/, reply: "我騎機車經過，車先停在路邊了。" },
    { pattern: /店員|店裡/, reply: "便利商店的店員也跑出來看了。" },
    { pattern: /行人|斑馬線/, reply: "沒有撞到行人，就這兩台機車。" },
    { pattern: /公車|汽車|貨車|第三台|其他車/, reply: "沒有其他車，就這兩台機車。" },
    { pattern: /保險|賠|和解/, reply: "這個我不知道啦，等警察來再說吧。" },
    { pattern: /痛不痛|很痛嗎|喊痛/, reply: "他們一直喊痛…" },
    { pattern: /昏倒|暈過去|睡著/, reply: "沒有昏倒，兩個都醒著。" },
    { pattern: /大車|很危險嗎|會不會被撞/, reply: "車都從旁邊繞過去，有人在後面擋著，暫時還好。" }
  ],
  c3: [
    { pattern: /消防車還是?救護車|要什麼車|哪種車/, reply: "救護車！我爸叫不醒！" },
    { pattern: /媽媽|其他家人|家裡.*(有誰|還有)|幾個人在|旁邊.*有人/, reply: "我媽也在，她在旁邊一直哭。" },
    { pattern: /臉色|嘴唇|發紫|發黑|蒼白|冒汗|體溫|冰冰|冷冷/, reply: "他臉色發白，嘴唇有點紫，摸起來冷冷的。" },
    { pattern: /脈搏|心跳|摸.*(脖子|手腕)/, reply: "我不會摸脈搏啦！我摸不出來！" },
    { pattern: /噎到|嗆到|嘔吐|有沒有吐|吃.*(什麼|東西)/, reply: "晚餐吃完一陣子了，沒有噎到，也沒有吐。" },
    { pattern: /撞到頭|跌倒|摔|流血|外傷/, reply: "他是從沙發滑下來的，沒有撞到，也沒有流血。" },
    { pattern: /抽搐|抖|癲癇|痙攣/, reply: "剛倒下去的時候手腳抖了幾下，現在完全不動了。" },
    { pattern: /胸痛|胸悶|之前.*不舒服|今天.*(不舒服|怎樣)|倒下.*前/, reply: "他下午有說胸口悶悶的，我們以為休息一下就好…" },
    { pattern: /喝酒|安眠藥|毒/, reply: "他沒喝酒，就吃平常的藥而已。" },
    { pattern: /躺平|平躺|地板|硬的|沙發|床上/, reply: "他現在仰躺在客廳的地板上。" },
    { pattern: /手痠|沒力|壓不動|換人|換手|累不累/, reply: "我手好痠…我叫我媽來換一下可以嗎？" },
    { pattern: /會不會死|救得回來|有救|還有救/, reply: "他會不會死掉…拜託你們一定要救他…" },
    { pattern: /燈|光線|空間|茶几|搬開|移開/, reply: "客廳燈開著，我把茶几推開了，位置夠。" },
    { pattern: /衣服|扣子|皮帶|解開/, reply: "好，我把他的上衣扣子解開了。" },
    { pattern: /眼睛|瞳孔|睜開/, reply: "眼睛半開半閉的，叫他都不會動。" },
    { pattern: /救護車.*(到了|來了)|鳴笛|警笛/, reply: "還沒…我沒聽到聲音，還要多久！" },
    { pattern: /鄰居|隔壁|找人幫忙/, reply: "去敲隔壁的門嗎？…好，我叫我媽去。" },
    { pattern: /寵物|狗|貓/, reply: "家裡有一隻狗，我先把牠關進房間了。" },
    { pattern: /枕頭|墊高/, reply: "枕頭要拿掉嗎？好，我拿掉了。" },
    { pattern: /翻過來|側躺|翻身/, reply: "要把他翻過來嗎？他很重…" },
    { pattern: /假牙|嘴巴.*(東西|異物)|口腔/, reply: "嘴巴裡沒有東西，假牙我拿出來了。" },
    { pattern: /人工呼吸|吹氣|口對口/, reply: "要吹氣嗎？我不會…" },
    { pattern: /別哭|不要哭|堅強/, reply: "（吸鼻子）好…我不哭…" },
    { pattern: /健保卡|證件|藥袋/, reply: "好，我叫我媽把他的健保卡跟藥袋準備好。" },
    { pattern: /好找|巷子|怎麼走/, reply: "巷子口有一間早餐店，轉進來第三棟。" },
    { pattern: /上次|發生過|第幾次/, reply: "以前沒有這樣過，這是第一次。" },
    { pattern: /體重|多重|幾公斤/, reply: "他大概七十幾公斤。" },
    { pattern: /看電視|那時候在|倒下.*時候/, reply: "他那時候在看電視，突然就歪過去了。" },
    { pattern: /摸.*(額頭|手)|發燒/, reply: "沒有發燒，手腳冰冰的。" }
  ]
};

/** @type {readonly string[]} */
export const LOST_REPLIES = [
  "你在說什麼我聽不太懂…可以先派人來嗎？",
  "拜託快一點好不好！",
  "這個我不知道啦…",
  "蛤？這跟現在有什麼關係？",
  "我現在很慌，你問重點好不好…"
];

/** @type {readonly import("./types.js").ChatRule[]} */
export const GENERAL_CHAT_RULES = [
  { pattern: /^(你好|您好|喂+|哈囉|hello|hi|嗨)[!！。，?？\s]*$/i, reply: ["喂？119 嗎？你們快點來啦！", "喂喂？有聽到嗎？"] },
  { pattern: /再(說|講)一(次|遍)|重複|沒聽清楚|聽不清楚|聽不到|大聲一點|^(什麼|蛤|啊)[?？!！]*$/, reply: ["我說——你們趕快派人來啦！", "收訊不好嗎？你要問什麼，我再講一次。"] },
  { pattern: /等一下|稍等|請稍候|等我一下|馬上好/, reply: ["好…你快一點…", "還要等喔？拜託快一點啦。"] },
  { pattern: /這裡是\s*119|我是\s*119|我是派遣/, reply: "對對對，我要報案！" },
  { pattern: /謝謝|感謝|辛苦/, reply: ["不會…拜託你們快點到。", "好，謝謝你們。"] },
  { pattern: /抱歉|對不起|不好意思/, reply: "沒關係啦，你們快點就好。" },
  { pattern: /會沒事|沒事的|加油|撐住|放心|別擔心|不用擔心|不要怕|別怕/, reply: ["真的嗎…好…", "希望啦…你們快點來。"] },
  { pattern: /開玩笑|惡作劇|騙人|真的假的|確定嗎|有沒有搞錯/, reply: "我沒有在開玩笑！是真的啦！" },
  { pattern: /你很煩|吵死|閉嘴|安靜一點|不要吵/, reply: "你怎麼這樣講話！我是打來求救的耶！" },
  { pattern: /你(現在)?在(做|幹)(什麼|嘛)/, reply: "我就在旁邊顧著啊，不然咧？" },
  { pattern: /拍照|錄影|照片|影片|視訊/, reply: "現在哪有空拍照啦！…好啦，需要的話我等一下拍。" },
  { pattern: /你(今年)?幾歲|你住哪|你的職業|你做什麼工作/, reply: "這個很重要嗎？先救人好不好！" },
  { pattern: /電量|沒電|電池/, reply: "手機還有電，可以繼續講。" },
  { pattern: /要錢|費用|收費|多少錢|健保/, reply: "現在不是問這個的時候吧…" },
  { pattern: /哪(一)?(家|間)醫院|送去哪|送到哪/, reply: "送哪裡都好，近的就好…你們決定。" },
  { pattern: /聽我說|照我說的|我教你|跟著我/, reply: "好，你說，我在聽。" },
  { pattern: /天氣|天色|很暗|晚上|白天/, reply: "現在天有點暗了，沒下雨。" },
  { pattern: /深呼吸|慢慢來/, reply: "（吸一口氣）好…" },
  { pattern: /有聽到嗎|聽得到嗎|還在嗎|在線上嗎/, reply: "有，我有在聽，你說。" },
  { pattern: /我知道了|我了解|我明白|原來如此/, reply: "嗯…那你們什麼時候會到？" },
  { pattern: /幾點|現在時間/, reply: "我沒看時間啦，現在不是看時間的時候！" },
  { pattern: /問你幾個問題|需要了解|了解一下|請教/, reply: "好，你問，快一點。" },
  { pattern: /白痴|智障|笨蛋|王八|他媽|靠北|靠腰/, reply: "你…你怎麼罵人！我要找你們主管！" },
  { pattern: /哈哈|呵呵|好笑|笑死/, reply: "你在笑什麼？這很嚴重耶！" },
  { pattern: /吃飽|吃飯了嗎|午餐|晚餐吃/, reply: "你現在問我吃飽沒？？" },
  { pattern: /星期幾|今天幾號|日期/, reply: "我哪知道今天幾號，我現在腦袋一片空白！" },
  { pattern: /愛你|喜歡你|交往|單身|約會/, reply: "…你是認真的嗎？這是 119 耶。" },
  { pattern: /機器人|模擬器|這是遊戲|測試/, reply: "什麼測試？我是真的需要幫忙！" },
  { pattern: /主管|長官|換人接|投訴|客訴/, reply: "我不要換人，你快點處理就好！" },
  { pattern: /英文|english|台語|客語/i, reply: "我講國語就好…你聽得懂吧？" },
  { pattern: /先別掛|別掛/, reply: "好，我不掛。" },
  { pattern: /你叫什麼|你貴姓/, reply: "我姓什麼不重要啦，先派人來！" },
  { pattern: /保重|小心|注意安全/, reply: "好…你們也是，快點來。" },
  { pattern: /我(也)?不知道|我不確定|我不會/, reply: "蛤？你是 119 耶，你不知道我怎麼辦！" },
  { pattern: /可以嗎|好嗎|行嗎|ok嗎/i, reply: "好啦好啦，你說怎樣就怎樣，快一點。" },
  { pattern: /^(好|ok|了解|收到|嗯|知道了)[的了啦。！!，, ]*$/i, reply: "好…那你們快一點喔！" },
  { pattern: /多久.*(到|來)|什麼時候.*(到|來)|幾分鐘.*到/, reply: "我怎麼知道！是我要問你們多久會到吧！" },
  { pattern: /你(還)?好嗎|你有沒有(怎樣|受傷)|你沒事吧/, reply: "我沒事，我沒事…" },
  { pattern: /派出|出發|在路上|已經派|馬上到|趕過去|出勤/, reply: "好、好，謝謝！拜託快一點！" },
  { pattern: /不要掛|保持通話|保持電話|電話不要/, reply: "好，我不會掛電話。" }
];

/* ---- 後果描述輔助 ---- */

/**
 * @param {import("./types.js").CaseResult} result
 */
function createOutcomeHelpers(result) {
  const vehicles = result.form.veh ?? [];
  return {
    /** @param {string} key */
    hasAsked: (key) => result.askedKeys.includes(key),
    /** @param {import("./types.js").VehicleId} vehicleId */
    hasVehicle: (vehicleId) => vehicles.includes(vehicleId),
    /** @param {string} eventId */
    hasEvent: (eventId) => result.triggeredEventIds.includes(eventId),
    /** @param {import("./types.js").ToolId} toolId */
    hasTool: (toolId) => result.tools.includes(toolId)
  };
}

/**
 * @param {import("./types.js").OutcomeLevel} level
 * @param {string} text
 * @returns {import("./types.js").OutcomeLine}
 */
function line(level, text) {
  return { level, text };
}

/**
 * @param {import("./types.js").CaseResult} result
 * @param {string} lateSuffix
 * @returns {import("./types.js").OutcomeLine}
 */
function buildTimingOutcome(result, lateSuffix) {
  const formatted = formatDuration(result.dispatchSec);
  if (result.dispatchSec <= 60) {
    return line("good", `接聽後 ${formatted} 就派出第一梯次，出勤沒有耽誤。`);
  }
  if (result.dispatchSec <= 120) {
    return line("warn", `第一梯次在 ${formatted} 派出。拿到地點和案件類別就可以先派車，其他資訊派遣後再補問。`);
  }
  return line("bad", `你問了 ${formatted} 才派車，${lateSuffix}`);
}

/**
 * @param {import("./types.js").CaseResult} result
 * @param {import("./types.js").OutcomeLine[]} lines
 */
function appendExcessVehicleOutcome(result, lines) {
  const nonAmbExcess = result.excessVehicles.filter((id) => id !== "91" && id !== "92");
  if (nonAmbExcess.length) {
    lines.push(
      line(
        "warn",
        `多派的${nonAmbExcess.map(getVehicleCode).join("、")}在現場沒有任務；這段時間轄區若有別的案子，只能請鄰近分隊支援。`
      )
    );
  }
}

/** @type {readonly import("./types.js").CaseDefinition[]} */
export const CASES = [
  {
    id: "c1",
    title: "電梯受困",
    incidentType: "rescue",
    patientCount: 3,
    callerName: "林小姐",
    requiresAls: null,
    phone: "0912555018",
    squadLeader: "小隊長王建宏",
    addressPatterns: [/同盟一路/, /88/],
    addressText: "三民區同盟一路88號 安和大樓",
    addressKey: "addr",
    openingLine: "呃…消防車吧？我們卡在電梯裡面了，門打不開！",
    fallbackReply: "你們快點派人來好不好，我們卡在裡面啦！",
    topics: [
      { key: "what", label: "發生什麼事", reply: "電梯突然停住不動，門打不開，我們都嚇到了。", critical: false },
      { key: "addr", label: "地址", reply: "三民區同盟一路88號，安和大樓。", critical: true },
      { key: "floor", label: "受困樓層", reply: "面板顯示3，應該是卡在3樓跟4樓中間。", critical: true },
      { key: "count", label: "受困人數", reply: "連我3個人：我、一位阿姨，還有一個小學生。", critical: true },
      { key: "injury", label: "有無傷病", reply: "沒有人受傷，可是有一位阿姨氣喘發作了！喘得很厲害，話都講不完整。", critical: true },
      {
        key: "aunt",
        label: "追問阿姨的狀況／病史",
        reply: "她說她本來就有氣喘，吸入器放在家裡沒帶，嘴唇有點發白。",
        critical: false,
        requires: "injury",
        pattern: /阿姨|氣喘|病史|疾病|吃藥|慢性|喘|吸入|她.*(怎|狀況|還好)/
      },
      {
        key: "env",
        label: "車廂內環境",
        reply: "燈還亮著，可是風扇停了，裡面越來越悶。",
        critical: false,
        pattern: /燈|停電|通風|空氣|風扇|冷氣|環境/
      },
      { key: "phone", label: "回撥電話", reply: "0912-555-018。", critical: false },
      { key: "name", label: "報案人姓名", reply: "我姓林。", critical: false },
      {
        key: "manager",
        label: "管理員通知（請受困者按緊急求救鈴）",
        reply: "對喔，裡面有求救鈴！…我按了，夜間管理員有回應，他說知道是哪一部電梯了，會到門口等消防隊。",
        critical: false,
        isInstruction: true,
        pattern: /管理員|警衛|保全|管理室|緊急.*(鈕|鈴|電話|按)|求救(鈕|鈴)|警鈴|對講機|電梯公司|維修|廠商/
      },
      {
        key: "entrance",
        label: "確認大樓入口在哪一側",
        reply: "這棟四面都靠馬路，可是同盟一路這邊沒有門，大門要繞到旁邊的 86 巷才有；一進門右手邊是管理室，電梯在管理室後面。",
        critical: false,
        pattern: /入口|大門|門口|側門|怎麼進|進得去|進得來|從哪.*進|哪.*(條|邊|側).*(進|門)|電梯在哪|管理室.*(哪|位置)/
      },
      {
        key: "calm",
        label: "提醒勿自行扳門",
        reply: "好…好，我們會待在裡面等，不會亂動門。",
        critical: false,
        isInstruction: true,
        pattern: /不要.*(扳|撬|硬開|開門)|不要亂動|待在原地|不要自己|不可以|不行|千萬不要|等.*(救援|我們|消防)/
      },
      {
        key: "air",
        label: "回應「會不會沒空氣」的擔心",
        reply: "真的嗎…好，我跟他們說不會悶死。",
        critical: false,
        isInstruction: true,
        requires: "@e3",
        pattern: /不會|有通風|有空氣|空氣.*(夠|流通)|不是密閉|不用擔心|放心|通風孔|縫/
      },
      SOOTHE_TOPIC,
      {
        key: "brace",
        label: "電梯滑動時的指示（靠牆、抓扶手）",
        reply: "好，我們都靠著牆、抓好扶手了…",
        critical: false,
        isInstruction: true,
        requires: "@e2",
        pattern: /蹲|靠牆|貼牆|扶手|抓好|抓緊|不要跳|壓低/
      }
    ],
    events: [
      { id: "e1", after: "dispatch", delaySec: 10, unless: "calm", say: "阿姨說她受不了了，想自己把電梯門扳開，這樣可以嗎？" },
      { id: "e3", after: "dispatch", delaySec: 32, unless: "air", say: "小朋友一直哭，問說電梯裡面會不會沒空氣…我們會不會悶死在裡面？" },
      { id: "e2", after: "dispatch", delaySec: 62, unless: "brace", say: "啊！電梯剛剛突然往下滑了一下！會不會掉下去！？現在怎麼辦！" }
    ],
    etaSec: 100,
    panicChance: 0.12,
    cellLocationText: "三民區同盟一路 80–100 號一帶（誤差約 150 公尺）",
    urge: {
      firstSec: 40,
      intervalSec: 30,
      lines: ["喂？有人要來了嗎？阿姨一直在喘耶！", "她喘得越來越厲害了，你們到底派人了沒？"]
    },
    noDispatchOutcome: {
      heading: "延誤派遣，阿姨緊急送醫",
      text: "你判斷這通電話不緊急，沒有派車就掛斷了。十分鐘後同一支電話再打進來：阿姨氣喘發作，已經說不出話。這時才派出車輛，三個人多受困了二十分鐘，阿姨送醫時血氧偏低。電梯受困看起來不急，但車廂裡可能有真正的傷病患，一定要問「有沒有人受傷或不舒服」。"
    },
    panicLines: ["蛤？你說什麼？這裡收訊不好…", "我、我不知道啦…你們快點來！"],
    getDispatchPlan() {
      return {
        requiredGroups: [
          ["71", "12", "16"],
          ["91", "92"]
        ],
        recommendedVehicles: [],
        allowedVehicles: ["P"],
        singlePreferredPair: ["91", "92"],
        allowMultipleAmbulances: false
      };
    },
    dispatcherInsight:
      "接電話的人最先要的是「在哪裡」和「發生什麼事」，有這兩樣車子就能先出門；所以他會打斷你、一直追問地址，並不是不關心你。接著他會問卡在哪一層、幾個人、有沒有人不舒服。這通電話裡真正緊急的是氣喘發作的阿姨，沒有問到，就不會有救護車；只要知道有人不舒服就會派車，至於不舒服的細節，交給到場的救護人員評估。大樓常常四面臨路、卻只有一側有門口，多問一句入口，是幫消防隊省下繞路的時間；請你按求救鈴，是讓夜間管理員知道是哪一部電梯，能帶人直接上樓。",
    dispatchRuleNote:
      "派遣端的做法：電梯受困派一台消防車輛即可（高醫71 器材最齊全，但 12 或 16 也能處理）；車廂裡有傷病患，所以再加一台救護車。",
    callerTips: [
      "先講地址（幾號、哪一棟），再講發生什麼事。",
      "主動說有幾個人、有沒有人不舒服。",
      "告訴對方大樓的門口開在哪一條路上。",
      "按求救鈴通知管理員，待在車廂裡，不要自己扳門。"
    ],
    buildStory(result) {
      const { hasAsked, hasVehicle } = createOutcomeHelpers(result);
      const hasFire = hasVehicle("71") || hasVehicle("12") || hasVehicle("16");
      const hasAmb = hasVehicle("91") || hasVehicle("92");
      let text =
        result.dispatchSec <= 60
          ? "電話接起來不到一分鐘，車子就出門了。"
          : result.dispatchSec <= 120
            ? "電話講了一兩分鐘，車子才出門。"
            : "電話講了好一陣子，車子才出門。";
      if (!hasFire) {
        return (
          text +
          "可是出勤的不是消防車輛，到了現場沒有辦法開門，只能再等加派；車廂裡的三個人足足困了四十分鐘" +
          (hasAmb
            ? "，救護人員只能隔著電梯門陪著氣喘發作的阿姨，門一開才把她送醫。"
            : "，阿姨喘到說不出話，最後才由加派的救護車送醫。")
        );
      }
      text +=
        result.entranceStatus === "pre"
          ? "消防車直接開到 86 巷的大門口，"
          : result.entranceStatus === "late"
            ? "車隊在同盟一路這一側找不到門，回頭問了派遣台才繞到 86 巷，"
            : "車隊繞著大樓找了一圈，才找到 86 巷的大門，";
      text += hasAsked("manager")
        ? "夜間管理員已經在門口等著，帶著消防人員直奔出事的那部電梯"
        : "進了大樓還得先找管理員，確認是哪一部電梯";
      text +=
        hasAsked("floor") || hasAsked("manager")
          ? "，沒多久就把卡在 3、4 樓之間的電梯門打開了。"
          : "，再一層一層找車廂，花了不少時間才把門打開。";
      return (
        text +
        (hasAmb
          ? "門一開，救護人員立刻接手氣喘發作的阿姨，評估處置後送醫；另外兩個人平安回家。"
          : "門開了，現場卻沒有救護車；阿姨喘著等到加派的救護車才送醫，另外兩個人平安回家。")
      );
    },
    buildOutcome(result) {
      const { hasAsked, hasVehicle, hasEvent } = createOutcomeHelpers(result);
      /** @type {import("./types.js").OutcomeLine[]} */
      const lines = [];
      const hasFire = hasVehicle("71") || hasVehicle("12") || hasVehicle("16");
      const hasAmb = hasVehicle("91") || hasVehicle("92");

      lines.push(buildTimingOutcome(result, "三個人在悶熱的車廂裡多等了這段時間。"));
      if (!result.formCheck.addr) {
        lines.push(line("bad", "第一梯次照派遣單到了錯誤的地點，重新確認後才轉往安和大樓。"));
      }
      if (!hasFire) {
        lines.push(line("bad", "到場的不是消防車輛，沒有開門的器材，只能在現場請求加派，受困時間拉長到四十分鐘。"));
      } else {
        lines.push(
          hasVehicle("71")
            ? line("good", "高醫71 帶著救助器材到場，處理起來游刃有餘。")
            : line("good", "到場的消防車用隨車器材和電梯鑰匙就足以處理，不必動用救助器材車。")
        );
        lines.push(
          result.entranceStatus === "pre"
            ? line("good", "你事先問到大門開在 86 巷那一側，車隊直接開到門口。")
            : result.entranceStatus === "late"
              ? line("warn", "車隊到了才發現同盟一路這一側沒有門，用無線電回頭問你；你當下向報案人問到入口，耽誤不到一分鐘。")
              : line("bad", "同盟一路這一側沒有門，車隊沿著大樓四周找了一圈，最後才在 86 巷找到大門。")
        );
        lines.push(
          hasAsked("manager")
            ? line("good", "受困者按了求救鈴，夜間管理員知道是哪一部電梯，在門口接到消防人員就直接帶上樓。")
            : line("bad", "沒有人按求救鈴，夜間管理員不知道有人受困，也不知道是哪一部電梯；消防人員到場後才把他找來一起確認。")
        );
        lines.push(
          hasAsked("floor")
            ? line("good", "你問到車廂卡在 3、4 樓之間，出勤途中人員就知道要上哪一層。")
            : hasAsked("manager")
              ? line("warn", "你沒有問卡在哪一層，還好管理員從面板看得到位置，帶著人員上樓。")
              : line("bad", "不知道車廂卡在哪一層，人員只能一層一層敲電梯門確認。")
        );
      }
      if (hasAsked("air")) {
        lines.push(line("good", "你解釋電梯不是密閉空間、不會缺氧，車廂裡的小朋友慢慢不哭了。"));
      } else if (hasEvent("e3")) {
        lines.push(line("bad", "「會不會沒空氣」的擔心沒有得到回應，車廂裡越來越慌，阿姨也喘得更厲害。"));
      }
      lines.push(
        hasAmb
          ? line(
              "good",
              `${hasAsked("injury") ? "你問到車廂裡有人不舒服，" : ""}救護車跟著消防車一起到場；阿姨一脫困，就由救護人員在現場評估、處置。`
            )
          : hasAsked("injury")
            ? line("bad", "你問到有人不舒服，卻沒有派救護車；阿姨脫困後，現場才加叫救護車。")
            : line("bad", "沒有人問車廂裡有沒有人不舒服。消防人員開門後才發現阿姨氣喘發作，現場再加叫救護車送醫。")
      );
      appendExcessVehicleOutcome(result, lines);
      return {
        heading: !hasFire ? "三人受困長達四十分鐘" : hasAmb ? "三人脫困，阿姨由救護車送醫" : "三人脫困，阿姨延誤送醫",
        lines
      };
    }
  },
  {
    id: "c2",
    title: "機車對機車車禍",
    incidentType: "trauma",
    patientCount: 2,
    callerName: "張先生（路人）",
    requiresAls: false,
    phone: "0933555204",
    squadLeader: "小隊長李國豪",
    addressKey: "sign",
    addressPatterns: [/十全/, /自由/],
    addressText: "十全一路與自由一路口",
    openingLine: "救護車！這邊兩台機車撞在一起，有人倒在地上！",
    fallbackReply: "蛤？反正有人受傷了，你們趕快來啦！",
    topics: [
      { key: "what", label: "發生什麼事", reply: "兩台機車在路口對撞，兩個騎士都摔車了。", critical: false },
      { key: "addr", label: "詢問地點", reply: "我不知道這是哪裡耶…我是外地來的，剛好騎車經過！", critical: false },
      {
        key: "landmark",
        label: "引導：附近的地標／招牌",
        reply: "旁邊有一間便利商店跟一間藥局，對面好像是一所大學的大門。",
        critical: false,
        requires: "addr",
        pattern: /附近|旁邊|招牌|商店|建築|地標|看到什麼|看得到|店家|便利商店|明顯|周圍/
      },
      {
        key: "sign",
        label: "問出地點（路牌、門牌、路燈編號、變電箱座標，或手機定位）",
        reply: "我看一下…路牌寫『十全一路』，另一條是『自由一路』，我就在路口這邊。",
        critical: true,
        requires: "addr",
        pattern: /路牌|路名|門牌|路標|牌子|google|地圖|定位|導航/i
      },
      {
        key: "lamp",
        label: "引導：路燈桿上的編號",
        reply: "我旁邊這支路燈上有一塊小牌子，寫『三民 28417』。",
        critical: false,
        requires: "addr",
        pattern: /路燈|燈桿|電線桿|電桿|燈柱/
      },
      {
        key: "tpc",
        label: "引導：變電箱上的台電座標",
        reply: "路邊有一個綠色的變電箱，上面有一排字：『G2845 FE31』。",
        critical: false,
        requires: "addr",
        pattern: /變電箱|電箱|台電|電力座標|座標|配電/
      },
      {
        key: "mile",
        label: "引導：里程碑",
        reply: "這裡是市區的路口，我沒看到里程碑耶。",
        critical: false,
        requires: "addr",
        pattern: /里程|公里數|幾k|k數|公里牌/i
      },
      { key: "count", label: "傷患人數", reply: "兩個人，兩台車各一個騎士。", critical: true },
      {
        key: "trapped",
        label: "確認有無人員受困",
        reply: {
          defaultText: "沒有，兩個人都在車子外面，沒有被壓住。",
          trap: "有！那個女生的腳被機車壓在下面，抽不出來！"
        },
        critical: true,
        pattern: /受困|卡住|壓住|壓到|壓在|夾住|夾到|困在|車底|車下|脫困|出得來|出不來/
      },
      { key: "conscious", label: "意識狀態", reply: "兩個都醒著，都會講話。", critical: false },
      {
        key: "injury",
        label: "傷勢",
        reply: {
          defaultText: "男生腳擦傷在流血、自己坐起來了；女生說右手很痛不能動，手腕看起來變形，不過她也坐起來了。",
          trap: "男生腳擦傷在流血、自己坐起來了；女生躺在地上起不來，一直說右腳很痛。"
        },
        critical: false
      },
      { key: "breath", label: "呼吸", reply: "看起來呼吸都正常。", critical: false },
      {
        key: "head",
        label: "追問頭部外傷",
        reply: "男生說頭有點暈，剛剛怎麼撞的他說記不太清楚。",
        critical: false,
        pattern: /頭|暈|想吐|記得|記不/
      },
      {
        key: "helmet",
        label: "安全帽",
        reply: "男生的安全帽裂開了，女生的還戴著…要幫她脫掉嗎？",
        critical: false,
        pattern: /安全帽/
      },
      {
        key: "nohelmet",
        label: "指示勿自行脫安全帽",
        reply: "好，我不動她的安全帽。",
        critical: false,
        isInstruction: true,
        requires: "helmet",
        pattern: /不要脫|不用脫|別脫|不要拿|不要動|先不要|不用/
      },
      {
        key: "hazard",
        label: "現場危害",
        reply: "他們還在機車道上，後面的車一直繞過去；地上有漏油，旁邊還有人在抽菸。",
        critical: false
      },
      {
        key: "nosmoke",
        label: "指示遠離漏油、熄菸",
        reply: "好，我叫他把菸熄掉，大家站遠一點。",
        critical: false,
        isInstruction: true,
        requires: "hazard",
        pattern: /熄|菸|煙|遠離|站遠|不要靠近/
      },
      {
        key: "roadside",
        label: "指示能行動的人移到路邊、避開車流",
        reply: {
          defaultText: "好，我扶他們慢慢走到路邊坐著。",
          trap: "好，我先扶男生到路邊；女生的腳還被壓著，我請路人幫忙擋車。"
        },
        critical: false,
        isInstruction: true,
        pattern: /路邊|人行道|安全的地方|避開|離開車道|騎樓|可以(走|動|移)|慢慢(走|移)/
      },
      {
        key: "press",
        label: "指示直接加壓止血",
        reply: "好，我拿乾淨的衣服幫他壓著傷口。",
        critical: false,
        isInstruction: true,
        pattern: /加壓|止血|壓住傷|壓著傷/
      },
      { key: "phone", label: "回撥電話", reply: "0933-555-204。", critical: false },
      { key: "name", label: "報案人身分", reply: "我是路過的，姓張。", critical: false },
      { key: "police", label: "通知警方到場", reply: "", critical: false, isInstruction: true, pattern: NEVER_MATCH },
      {
        key: "callpolice",
        label: "回應「要不要自己報警」",
        reply: "喔好，那我就不另外打了。",
        critical: false,
        isInstruction: true,
        requires: "@e3",
        pattern: /不用|我們會|幫你|警察.*(會到|會來|會過去)|已經通知|已經.*報/
      },
      {
        key: "blame",
        label: "處理現場爭執（先顧傷患，肇責交給警方）",
        reply: "好啦，我叫他們先不要吵。",
        critical: false,
        isInstruction: true,
        requires: "@e4",
        pattern: /不要吵|不要爭|別吵|警察|警方|肇事|責任|先顧|先處理|之後再/
      },
      SOOTHE_TOPIC
    ],
    events: [
      {
        id: "e1",
        after: "dispatch",
        delaySec: 10,
        unless: "roadside",
        say: {
          defaultText: "那個女生說想自己站起來走去路邊，要讓她動嗎？",
          trap: "那個男生說想自己走去路邊，可以讓他動嗎？"
        }
      },
      { id: "e3", after: "dispatch", delaySec: 28, unless: ["callpolice", "police"], say: "欸，那我還要另外打 110 給警察嗎？" },
      { id: "e2", after: "dispatch", delaySec: 45, unless: "head", say: "那個男生說他頭有點暈、想吐。" },
      { id: "e4", after: "dispatch", delaySec: 62, unless: "blame", say: "那個男生一直喊都是對方的錯、是她闖紅燈，兩邊快吵起來了啦！" }
    ],
    etaSec: 90,
    panicChance: 0.15,
    cellLocationText: "三民區十全一路與自由一路口附近（誤差約 150 公尺）",
    urge: {
      firstSec: 35,
      intervalSec: 25,
      lines: ["你們車子派了沒？他們還在路中間耶！", "拜託快一點！血一直流！", "到底要問到什麼時候啦！"]
    },
    panicLines: ["我、我不知道…地上都是血…", "蛤？你說什麼？這邊車子好吵我聽不到！"],
    locationLookupKeys: { lamp: "路燈編號", tpc: "變電箱上的台電座標" },
    noDispatchOutcome: {
      heading: "兩名傷患延誤送醫",
      text: "你判斷這通電話不緊急，沒有派車就掛斷了。路人和其他用路人又打了好幾通 119，救護車晚了十多分鐘才出勤；兩名傷患一直留在機車道上，車流在旁邊繞行。車禍有人受傷，就需要派車。"
    },
    getDispatchPlan(variant, session) {
      /** @param {import("./types.js").VehicleId} id */
      const waveIndexOf = (id) => session.dispatchWaves.findIndex((wave) => wave.vehicles.includes(id));
      const wave91 = waveIndexOf("91");
      const wave92 = waveIndexOf("92");
      const allowMultipleAmbulances = wave91 >= 0 && wave92 >= 0 && wave91 !== wave92 && session.triggeredEvents.e4 === 2;
      /** @type {import("./types.js").VehicleId[][]} */
      const requiredGroups = [["91", "92"]];
      if (variant === "trap") requiredGroups.push(["12", "16", "71"]);
      return {
        requiredGroups,
        recommendedVehicles: [],
        allowedVehicles: ["P"],
        singlePreferredPair: ["91", "92"],
        allowMultipleAmbulances
      };
    },
    dispatcherInsight:
      "報案人不知道自己在哪裡，是接電話的人最頭痛的狀況：沒有地點，車子出不了門。他會帶著你找路牌、門牌、招牌，或是路燈桿上的編號、變電箱上的台電座標、公路上的里程碑；真的都沒有，才花時間調手機定位。接著他最在意兩件事：幾個人受傷、有沒有人被壓住。前者決定救護車，後者決定要不要派消防車。車禍通常不會在線上細問傷勢，因為線路要留給下一通報案；他很快掛電話，並不是敷衍。漏油和交通由警方處理；案件一旦確認是車禍，派車的同時系統就會自動通知警方，不需要報案人另外打 110。",
    dispatchRuleNote:
      "派遣端的做法：高雄市常規是兩人受傷先派一台救護車，確認兩人都需要擔架或現場起爭執才加派；有人受困才加派消防車（12／16／71 擇一）。",
    callerTips: [
      "打電話前先看路牌、門牌或明顯的招牌；都沒有的話，找路燈桿上的編號、變電箱上的台電座標，或公路的里程碑。",
      "說清楚幾個人受傷、有沒有人被壓住或卡住。",
      "能自己走的傷患可以帶到路邊避開車流；倒地不起的不要搬動。",
      "不必另外打 110，也不要在現場爭論誰對誰錯。"
    ],
    buildStory(result) {
      const { hasAsked, hasVehicle, hasEvent } = createOutcomeHelpers(result);
      const ambCount = (hasVehicle("91") ? 1 : 0) + (hasVehicle("92") ? 1 : 0);
      const hasFire = hasVehicle("12") || hasVehicle("16") || hasVehicle("71");
      const isTrapped = result.variant === "trap";
      let text = hasAsked("sign")
        ? `${
            result.locatedByCellTower
              ? "靠著手機定位，"
              : result.locatedByKey === "lamp"
                ? "靠著報案人唸出的路燈編號，"
                : result.locatedByKey === "tpc"
                  ? "靠著報案人唸出的變電箱座標，"
                  : "靠著報案人唸出來的路牌，"
          }車子找到了十全一路、自由一路口。`
        : "因為始終不知道確切地點，車子在附近繞了好幾個路口才找到現場。";
      if (isTrapped) {
        text += hasFire
          ? "消防人員把壓在女騎士腳上的機車頂起來，她才脫困上了擔架。"
          : "女騎士的腳一直被機車壓著，等加派的消防車到場才脫困，比原本多等了十幾分鐘。";
      }
      text +=
        ambCount === 0
          ? "到場的車上沒有救護人員，兩名騎士只能再等加派的救護車。"
          : ambCount === 1
            ? "一台救護車把兩名騎士一起載往醫院。"
            : "兩台救護車各載一名騎士離開。";
      text += hasAsked("police")
        ? `警察到場指揮交通、處理漏油${hasEvent("e4") ? "，也把雙方的爭執接了過去。" : "。"}`
        : `現場沒有警察，車流打結，漏油沒人處理${hasEvent("e4") ? "，兩邊還為了誰對誰錯吵了起來。" : "。"}`;
      return `${text}這通電話前後佔線 ${formatDuration(result.talkSec || 0)}。`;
    },
    buildOutcome(result) {
      const { hasAsked, hasVehicle, hasEvent } = createOutcomeHelpers(result);
      /** @type {import("./types.js").OutcomeLine[]} */
      const lines = [];
      const ambCount = (hasVehicle("91") ? 1 : 0) + (hasVehicle("92") ? 1 : 0);
      const hasFire = hasVehicle("12") || hasVehicle("16") || hasVehicle("71");
      const isTrapped = result.variant === "trap";

      lines.push(buildTimingOutcome(result, "兩名傷患在機車道上多等了這段時間。"));
      lines.push(
        !hasAsked("sign")
          ? line("bad", "直到結束都沒有問出確切地點，車隊只能在附近的路口逐一尋找。")
          : result.locatedByCellTower
            ? line("warn", "你用手機定位找到大概位置，但多等了 20 秒；引導報案人看路牌、門牌通常更快。")
            : line(
                "good",
                `報案人不知道自己在哪裡，你引導他${
                  result.locatedByKey === "lamp"
                    ? "唸出路燈桿上的編號，系統查到了位置"
                    : result.locatedByKey === "tpc"
                      ? "唸出變電箱上的台電座標，系統查到了位置"
                      : "找路牌，問出了十全一路、自由一路口"
                }。`
              )
      );
      if (hasAsked("sign") && !result.formCheck.addr) {
        lines.push(line("bad", "第一梯次出勤時派遣單上的地點還不對，車隊先跑錯了路口。"));
      }
      lines.push(
        ambCount === 0
          ? line("bad", "現場沒有救護車，出勤人員只能先做初步處置並請求加派，兩名傷患都延誤送醫。")
          : ambCount === 1
            ? line("good", "依高雄市的常規先派一台救護車，兩名傷患同車送醫。")
            : result.allowMultipleAmbulances
              ? line("good", "現場雙方起了爭執，你這時才加派第二台救護車，兩人分開送醫。")
              : line("warn", "一開始就派了兩台救護車，但兩人其實同車就能送醫，第二台原本可以留給下一件案子。")
      );
      if (isTrapped) {
        lines.push(
          hasFire
            ? hasAsked("trapped")
              ? line("good", "你問出女騎士的腳被機車壓住並派了消防車，消防人員頂起機車，她順利脫困。")
              : line("warn", "你沒有問有沒有人受困，消防車是碰巧派對了；消防人員頂起機車，女騎士順利脫困。")
            : hasAsked("trapped")
              ? line("bad", "你問到了有人受困卻沒有派消防車，救護人員到場後才請求加派，女騎士多被壓了十幾分鐘。")
              : line("bad", "沒有人問到女騎士的腳被機車壓住，救護人員到場後才請求加派消防車，她多被壓了十幾分鐘。")
        );
      } else {
        lines.push(
          hasFire
            ? hasAsked("trapped")
              ? line("warn", "你已經問到沒有人受困，卻還是派了消防車，白跑一趟。")
              : line("warn", "沒有確認有無受困就派了消防車，結果現場沒有人受困，白跑一趟。")
            : hasAsked("trapped")
              ? line("good", "你確認沒有人受困，沒有多派消防車。")
              : line("warn", "你沒有問有沒有人受困。這次剛好沒有，但這是決定要不要派消防車的關鍵問題。")
        );
      }
      lines.push(
        hasAsked("roadside")
          ? line(
              "good",
              isTrapped
                ? "男騎士照你說的先到路邊，路人在後方幫忙擋車，保護還被壓住的女騎士。"
                : "兩人照你說的慢慢移到路邊，沒有再暴露在車流中。"
            )
          : line("warn", "傷患留在原地等救護車。能自己行動的人，其實可以先到路邊避開車流。")
      );
      if (hasAsked("press")) lines.push(line("good", "報案人照你說的直接加壓，男騎士腳上的出血在救護車到場前就止住了。"));
      if (hasAsked("nohelmet")) lines.push(line("good", "女騎士的安全帽留到救護人員評估後才脫。"));
      else if (hasAsked("helmet")) lines.push(line("bad", "報案人問要不要幫她脫安全帽卻沒有得到回答，路人自己把安全帽扯了下來。"));
      lines.push(
        hasAsked("police")
          ? line("good", "警方到場管制交通，並通報處理地上的漏油。")
          : line("bad", "沒有人通知警方，車流一度打結，地上的漏油也沒人處理。")
      );
      if (hasAsked("nosmoke")) lines.push(line("good", "在漏油旁抽菸的路人被請到遠處。"));
      else if (hasAsked("hazard")) lines.push(line("warn", "你問到有人在漏油旁抽菸卻沒有處理，所幸沒有起火。"));
      if (hasEvent("e4")) {
        lines.push(
          hasAsked("blame")
            ? line("good", "你請報案人轉達「先顧傷患、肇責交給警方」，現場安靜了下來。")
            : hasAsked("police")
              ? line("warn", "雙方為了誰對誰錯吵個不停，直到警方到場才分開。")
              : line("bad", "雙方越吵越兇，男騎士激動起身，又是一陣暈眩。")
        );
      }
      if (hasAsked("head")) lines.push(line("good", "你補問到男騎士頭暈、記不清楚經過，救護人員到場就以頭部外傷處置。"));
      lines.push(
        result.endedEarly
          ? line("good", "問完重點、給完指示就結束通話，把線路讓給下一通報案。")
          : line(
              "warn",
              `這通電話你一路講到現場人員抵達，佔線 ${formatDuration(result.talkSec || 0)}。車禍救護通常不在線上詳細評估傷勢，問完地點、人數、有無受困並給完必要指示，就可以掛斷。`
            )
      );
      if (ambCount > 0 && result.form.als) {
        lines.push(line("warn", "兩人意識清楚、生命徵象穩定，不算危急個案；勾了 ALS 多調了一名救護人員。"));
      }
      appendExcessVehicleOutcome(result, lines);
      return {
        heading: ambCount === 0 ? "兩名傷患延誤送醫" : isTrapped && !hasFire ? "女騎士多受困了十幾分鐘" : "兩名傷患送醫",
        lines
      };
    }
  },
  {
    id: "c3",
    title: "內科 OHCA",
    incidentType: "ems",
    patientCount: 1,
    callerName: "陳先生",
    requiresAls: true,
    phone: "0955555173",
    squadLeader: "小隊長張文彥",
    addressPatterns: [/察哈爾/, /36/, /(4|四)\s*(樓|f)/i],
    addressText: "三民區察哈爾一街36號4樓",
    addressKey: "addr",
    openingLine: "救護車！快點！我爸爸倒在客廳，怎麼叫都叫不醒！",
    fallbackReply: "我不知道啦！你們快點來，我爸都沒反應！",
    topics: [
      { key: "what", label: "發生什麼事", reply: "我爸看電視看到一半突然倒下去。", critical: false },
      { key: "addr", label: "地址", reply: "三民區察哈爾一街36號4樓。", critical: true },
      { key: "conscious", label: "意識", reply: "我叫他、拍他肩膀都沒有反應。", critical: true },
      { key: "breath", label: "呼吸", reply: "他…好像有在喘？很久才吸一口，聲音像在打呼。", critical: true },
      {
        key: "agonal",
        label: "追問呼吸是否正常（辨識瀕死式呼吸）",
        reply: "不正常！很久才一下，跟平常完全不一樣！",
        critical: false,
        requires: "breath",
        pattern: /正常|規律|平常|多久.*一|打呼|瀕死|真的有/
      },
      {
        key: "speaker",
        label: "開始指導 CPR 前，先請對方開擴音",
        reply: "好，我開擴音了，手機放在他旁邊。",
        critical: false,
        isInstruction: true,
        pattern: /擴音|免持|喇叭|手機放/
      },
      { key: "cpr", label: "線上指導 CPR", reply: "好…可是我沒學過，要壓哪裡？怎麼壓？", critical: true, isInstruction: true },
      {
        key: "cprhow",
        label: "說明壓胸位置與方式",
        reply: "好，我在壓了！一下、兩下、三下、四下…",
        critical: false,
        isInstruction: true,
        requires: "cpr",
        pattern: /胸口中央|兩乳頭|乳頭|胸骨|掌根|交疊|手打直|手肘|每分鐘|100|120|公分|用力|快|深/
      },
      {
        key: "keepgo",
        label: "指示持續壓胸不要停",
        reply: "好…好，我繼續壓！",
        critical: false,
        isInstruction: true,
        requires: "cpr",
        pattern: /繼續|不要停|別停|不能停|不用停|肋骨|骨折|喀|斷掉|斷了|壓斷|沒關係|不要怕|別怕/
      },
      { key: "aed", label: "詢問／指示取得 AED", reply: "家裡沒有，樓下管理室好像有一台，我叫我媽去拿！", critical: false, isInstruction: true },
      {
        key: "aeduse",
        label: "指導使用 AED",
        reply: "好，打開了，它在講話…我照它說的貼！",
        critical: false,
        isInstruction: true,
        requires: "aed",
        pattern: /打開|電源|開機|貼片|語音|照.*指示|跟著|開關/
      },
      { key: "metro", label: "使用 CPR 節拍器帶節奏", reply: "好，我跟著『答、答、答』的聲音壓！", critical: false, isInstruction: true, pattern: NEVER_MATCH },
      { key: "pioneer", label: "通知急救先鋒／聽見AED（CPR 志願者）", reply: "", critical: false, isInstruction: true, pattern: NEVER_MATCH },
      SOOTHE_TOPIC,
      { key: "phone", label: "回撥電話", reply: "0955-555-173。", critical: false },
      { key: "count", label: "患者人數", reply: "就我爸一個人。", critical: false },
      { key: "age", label: "年齡性別", reply: "68歲，男的。", critical: false },
      { key: "history", label: "病史", reply: "他有心臟病跟高血壓，平常有在吃藥。", critical: false },
      { key: "when", label: "倒下多久", reply: "大概兩三分鐘前。", critical: false },
      { key: "access", label: "確認進出動線／請家屬先開門", reply: "有電梯。樓下鐵門是鎖的…好，我叫我媽現在下去開門等他們。", critical: false },
      { key: "name", label: "報案人姓名", reply: "我姓陳，我是他兒子。", critical: false }
    ],
    events: [
      { id: "e1", after: "dispatch", delaySec: 8, unless: "cpr", say: "他嘴唇越來越紫了…救護車到之前，我可以做什麼嗎？" },
      { id: "e2", after: "cpr", delaySec: 20, unless: "keepgo", say: "我壓下去聽到『喀』一聲，是不是肋骨斷了？我要停下來嗎？" },
      { id: "e5", after: "cpr", delaySec: 6, unless: "speaker", say: "可是我一手要拿手機，這樣沒辦法壓啊！" },
      { id: "e3", after: "aed", delaySec: 30, unless: "aeduse", say: "我媽把 AED 拿上來了！現在要怎麼用？" }
    ],
    etaSec: 110,
    panicChance: 0.3,
    cellLocationText: "三民區察哈爾一街 30–40 號一帶（誤差約 150 公尺，無法判斷樓層）",
    urge: {
      firstSec: 20,
      intervalSec: 18,
      lines: ["拜託快一點！我爸臉都發紫了！", "你們到底派車了沒有！！", "（哭喊）快點啦！他都沒在動了！"]
    },
    panicLines: ["（哭）爸！爸你醒醒啊！", "我不知道、我不知道啦！你們快點來！", "蛤？你問什麼？我現在腦袋一片空白…"],
    noDispatchOutcome: {
      heading: "患者未能恢復心跳",
      text: "你沒有派車就掛斷了電話。兒子再次撥打 119 時已經又過了四分鐘，這段時間沒有人為患者壓胸。救護車到場急救後，患者未能恢復心跳。「叫不醒」就是最緊急的案件。"
    },
    getDispatchPlan() {
      return {
        requiredGroups: [["91", "92"]],
        recommendedVehicles: [],
        allowedVehicles: ["P"],
        singlePreferredPair: ["91", "92"],
        allowMultipleAmbulances: false
      };
    },
    dispatcherInsight:
      "對接電話的人來說，「叫不醒、沒有正常呼吸」就是最緊急的案件。報案人常說「好像有在喘」，但很久才一口、像打呼的喘是瀕死式呼吸，不算正常呼吸，所以他會追問「呼吸正常嗎」。地址一到手，車子就出門了；他還留在線上不是在拖時間，而是要教你壓胸、陪你撐到救護人員接手；他會先請你開擴音，讓你空出雙手。他會請你先去開門，因為志願者和救護人員如果被鎖在樓下，前面的努力就白費了。",
    dispatchRuleNote:
      "派遣端的做法：OHCA 派一台救護車並勾選 ALS（車上多一名救護人員）；高雄目前不會常規加派消防車。通知 CPR 志願者通常能比救護車早到。指示取得 AED 不是常規，有講很好，沒講沒關係。",
    callerTips: [
      "先講地址，再說「叫不醒、沒有呼吸」。",
      "不要掛電話，開擴音，照著指示壓胸；聽到喀一聲也不要停。",
      "請另一個人去開門、按住電梯、拿 AED。",
      "有志願者或其他人來幫忙時，讓接電話的人知道。"
    ],
    buildStory(result) {
      const { hasAsked, hasVehicle } = createOutcomeHelpers(result);
      const hasCpr = hasAsked("cpr");
      const hasAmb = hasVehicle("91") || hasVehicle("92");
      let text = !hasAmb
        ? "出勤的車上沒有救護人員。"
        : result.dispatchSec <= 60
          ? "地址一到手，救護車就出門了。"
          : result.dispatchSec <= 120
            ? "問了一兩分鐘，救護車才出門。"
            : "問了好一陣子，救護車才出門。";
      text += hasCpr
        ? hasAsked("speaker")
          ? "兒子開了擴音，跟著你的口令一下一下壓胸"
          : "兒子在你的指導下開始壓胸"
        : "電話這頭沒有人教兒子該怎麼辦，他只能守在父親旁邊";
      text += result.volunteerArrived
        ? "；CPR 志願者比救護車早一步進門接手，還帶來了 AED。"
        : result.volunteerBlocked
          ? "；CPR 志願者到了樓下，卻被鐵門擋在外面。"
          : "。";
      text += !hasAmb
        ? "到場人員一邊急救，一邊等加派的救護車，"
        : result.form.als
          ? "救護車上多了一名救護人員，三個人接手急救，"
          : "救護車上只有兩名救護員，接手後忙得不可開交，";
      text += result.outcomeHeading.startsWith("患者在現場恢復心跳")
        ? "患者在現場恢復了心跳，送往醫院。"
        : /到院後/.test(result.outcomeHeading)
          ? "一路急救到醫院，患者在急診恢復心跳，住進加護病房。"
          : "一路急救到醫院，患者仍然沒有恢復心跳。";
      return text + (result.endedEarly ? "而你在救護車抵達前就掛了電話，這些都是事後才知道的。" : "");
    },
    buildOutcome(result) {
      const { hasAsked, hasVehicle, hasEvent, hasTool } = createOutcomeHelpers(result);
      /** @type {import("./types.js").OutcomeLine[]} */
      const lines = [];
      const hasAmb = hasVehicle("91") || hasVehicle("92");
      const hasCpr = hasAsked("cpr");
      const hasVolunteer = !!result.volunteerArrived;

      lines.push(
        hasAsked("agonal")
          ? line("good", "你追問呼吸是否正常，辨識出瀕死式呼吸，沒有被「好像有在喘」誤導。")
          : !hasAsked("breath")
            ? line("warn", "你沒有確認患者的呼吸狀況。")
            : hasCpr
              ? line("warn", "報案人說「好像有在喘」，你沒有追問就開始指導 CPR。判斷是對的，不過多問一句「呼吸正常嗎」會更確定。")
              : line("bad", "報案人說「好像有在喘」，你就沒有再往下處理；那其實是瀕死式呼吸，不算正常呼吸。")
      );
      lines.push(buildTimingOutcome(result, "而心臟停止後每多等一分鐘，存活機會就再下降一截。"));
      if (!hasAmb) {
        lines.push(line("bad", "沒有救護車出勤，到場人員只能等待加派，錯過了黃金時間。"));
        appendExcessVehicleOutcome(result, lines);
        return { heading: "患者未能恢復心跳", lines };
      }
      if (!result.formCheck.addr) {
        lines.push(line("bad", "救護車先到了錯誤的地址，多花了幾分鐘才找到現場。"));
      }
      lines.push(
        hasCpr
          ? hasAsked("cprhow")
            ? line("good", "你在線上教兒子壓胸，位置和壓法都講清楚了。")
            : line("warn", "你要兒子開始壓胸，卻沒說壓哪裡、怎麼壓；他一開始壓得太淺，位置也偏了。")
          : hasVolunteer
            ? line("warn", "你沒有指導 CPR，在志願者趕到之前，沒有人為患者壓胸。")
            : line("bad", "救護車到場之前，沒有任何人為患者壓胸。")
      );
      if (hasEvent("e2")) {
        lines.push(
          hasAsked("keepgo")
            ? line("good", "聽到『喀』一聲時你要他繼續壓，按壓沒有中斷。")
            : line("bad", "兒子聽到『喀』一聲後不敢再壓，停了一分多鐘。")
        );
      }
      if (hasAsked("metro")) lines.push(line("good", "節拍器讓按壓速度穩定在每分鐘 110 下左右。"));
      if (hasAsked("speaker")) lines.push(line("good", "你先請他開擴音，他才能空出雙手壓胸，同時聽得到你的指導。"));
      else if (hasEvent("e5")) lines.push(line("bad", "沒有人請他開擴音，兒子一手拿著手機、單手壓胸，按壓又淺又慢。"));

      lines.push(
        hasVolunteer
          ? line("good", "CPR 志願者比救護車早到，進屋接手壓胸、帶來 AED，也幫忙安撫並指導家屬。")
          : result.volunteerBlocked
            ? line("bad", "CPR 志願者比救護車早到，卻被鎖在樓下鐵門外進不來；沒有人先請家屬下樓開門。")
            : hasTool("pioneer")
              ? line("warn", "你通知了 CPR 志願者，但通知得晚，志願者趕到時救護車也到了。")
              : line("warn", "你沒有通知急救先鋒／聽見AED 的 CPR 志願者；他們通常能比救護車早幾分鐘到。")
      );
      if (hasAsked("aeduse")) lines.push(line("good", "媽媽拿來管理室的 AED，兒子照你的指導開機、貼片，完成一次電擊。"));
      else if (hasAsked("aed")) lines.push(line("good", "你請家屬去拿管理室的 AED，救護人員到場時已經備在一旁。"));
      lines.push(
        result.form.als
          ? line("good", "你勾選了 ALS 案件，車上多一名救護人員，輪替壓胸與搬運順利很多。")
          : line("bad", "派遣單沒有標註 ALS，車上只有兩名救護員，壓胸、給氧、搬運都很吃緊。")
      );
      lines.push(
        hasAsked("access")
          ? line("good", "媽媽已先下樓開門，救護人員沒有被擋在樓下。")
          : line("warn", "樓下鐵門沒有人開，救護人員按了對講機才上樓，多花了半分鐘。")
      );
      if (result.endedEarly) {
        lines.push(
          hasVolunteer
            ? line("bad", "你在救護車抵達前就掛斷了電話。志願者雖然在場，但現場後續的狀況，派遣台已經無從掌握。")
            : hasCpr
              ? line("bad", "你在救護車抵達前就掛斷了電話，兒子一個人壓到手軟，中途停了好幾次。")
              : line("bad", "你在救護車抵達前就掛斷了電話，報案人只能一個人面對倒地的父親。")
        );
      }
      if (hasVehicle("91") && hasVehicle("92")) {
        lines.push(line("warn", "兩台救護車都出勤，轄區暫時沒有救護車可派。"));
      }
      /** @type {import("./types.js").VehicleId[]} */
      const fireIds = ["12", "16", "71", "31", "61"];
      if (fireIds.some(hasVehicle)) {
        lines.push(line("warn", "高雄目前 OHCA 不會常規加派消防車輛。"));
      }
      appendExcessVehicleOutcome(result, lines);

      const survivalScore =
        (hasCpr ? 2 : 0) +
        (hasVolunteer ? 2 : 0) +
        (result.dispatchSec <= 90 ? 1 : 0) +
        (hasAsked("cprhow") ? 1 : 0) +
        (hasAsked("metro") ? 1 : 0) +
        (result.form.als ? 1 : 0) +
        (hasAsked("aeduse") || hasVolunteer ? 1 : 0) +
        (hasAsked("speaker") ? 1 : 0) -
        (hasEvent("e2") && !hasAsked("keepgo") ? 1 : 0) -
        (hasEvent("e5") && !hasAsked("speaker") ? 1 : 0) -
        (result.formCheck.addr ? 0 : 2) -
        (result.endedEarly && hasCpr && !hasVolunteer ? 1 : 0);

      const heading =
        !hasCpr && !hasVolunteer
          ? "患者未能恢復心跳"
          : survivalScore >= 5
            ? "患者在現場恢復心跳"
            : survivalScore >= 2
              ? "到院後恢復心跳，加護病房觀察中"
              : "急救後仍未能恢復心跳";
      return { heading, lines };
    }
  }
];

/* ---- CPR 志願者台詞 ---- */

/** @type {readonly import("./types.js").VolunteerScriptLine[]} */
export const VOLUNTEER_SCRIPT = [
  { delaySec: 3, text: "沒事、沒事，我們是志願者，我有急救證照，我來接手！" },
  { delaySec: 12, text: "一、二、三、四…很好，等一下換你壓。媽媽，AED 給我。" },
  { delaySec: 24, text: "AED：『分析心律中，請勿碰觸患者』…『建議電擊』——大家離開！" },
  { delaySec: 34, text: "（電擊聲）…繼續壓！一、二、三…" }
];

/** @type {Readonly<Record<string, string>>} */
export const VOLUNTEER_ANSWERS = {
  what: "68 歲男性，看電視時突然倒下，無意識、無正常呼吸，CPR 進行中。",
  addr: "察哈爾一街 36 號 4 樓。樓下鐵門已經開了，媽媽在樓下等救護車。",
  conscious: "患者沒有意識，拍打呼叫都沒有反應。",
  breath: "沒有正常呼吸，只有偶爾的瀕死式喘息，我們持續壓胸中。",
  agonal: "確認不是正常呼吸，是瀕死式喘息。",
  speaker: "手機已經開擴音放在旁邊，我聽得到你。",
  cpr: "收到，我正在壓胸，每分鐘 100 到 120 下，兒子在旁邊準備換手。",
  cprhow: "收到，胸部中央、雙手打直、壓深約 5 公分，我這邊沒問題。",
  keepgo: "了解，我們不會中斷按壓，換手時也會盡量縮短停頓。",
  aed: "AED 已經拿到、貼片也貼上了。",
  aeduse: "AED 剛剛分析建議電擊，已經電擊一次，現在繼續壓胸。",
  metro: "有聽到節拍器，我跟著節奏壓。",
  count: "患者就一位。",
  age: "男性，家屬說 68 歲。",
  history: "家屬說有心臟病、高血壓，平常有吃藥。",
  when: "家屬說是看電視時突然倒下，到現在大約五、六分鐘。",
  access: "樓下鐵門開著，媽媽在樓下接應，電梯也幫你們按住了。",
  name: "報案人是患者的兒子，姓陳。",
  phone: "回撥就打剛剛這支電話。",
  soothe: "我這邊很冷靜，家屬我也有在安撫。"
};

/** @type {readonly import("./types.js").ChatRule[]} */
export const VOLUNTEER_CHAT_RULES = [
  { pattern: /你是誰|哪位|你好|您好|喂/, reply: "你好，我是急救先鋒的 CPR 志願者，剛進到現場，由我來回答。" },
  { pattern: /換手|累|手痠|輪流/, reply: "我跟兒子輪流壓，每兩分鐘換一次。" },
  { pattern: /兒子|家屬|媽媽|家人/, reply: "兒子在旁邊幫忙，準備換手；媽媽下樓去接救護車。" },
  { pattern: /會不會死|救得回來|有救/, reply: "我們盡力，持續壓胸和電擊就是他現在最好的機會。" },
  { pattern: /救護車|多久|快到/, reply: "了解，我們繼續 CPR，等救護人員到場接手。" },
  { pattern: /謝謝|辛苦|感謝/, reply: "不客氣，我們繼續。" },
  { pattern: /志願者|急救先鋒|聽見AED/i, reply: "對，我是透過 App 收到通知趕過來的。" },
  { pattern: /人工呼吸|吹氣/, reply: "目前只做壓胸，等救護人員到場再處理呼吸道。" },
  { pattern: /脈搏|心跳/, reply: "摸不到脈搏，持續壓胸中。" },
  { pattern: /電擊|分析/, reply: "AED 會每兩分鐘再分析一次，我們照它的指示做。" }
];

/** @type {readonly string[]} */
export const VOLUNTEER_LOST_REPLIES = [
  "收到，我們持續 CPR，等救護人員接手。",
  "我在壓胸，有需要指示你再說。",
  "現場狀況穩定在處理中，你可以繼續跟我講。"
];

/* ---- 背景聲：電話收到的現場聲音 ---- */

/** @type {Readonly<Record<import("./types.js").CaseId, readonly import("./types.js").BackgroundCue[]>>} */
export const BACKGROUND_CUES = {
  c1: [
    { after: "dispatch", delaySec: 8, text: "小朋友：嗚嗚…我要回家…" },
    { after: "dispatch", delaySec: 22, text: "（阿姨急促的喘息聲）呼…呼…" },
    { after: "dispatch", delaySec: 40, text: "林小姐：阿姨，你先坐著，不要講話，慢慢吸…" },
    { after: "dispatch", delaySec: 58, text: "（電梯纜繩『嘎——』地響了一聲）小朋友：媽媽…" },
    { after: "dispatch", delaySec: 75, text: "（遠處傳來住戶的說話聲）「是不是有人卡在電梯裡？」" }
  ],
  c2: [
    { after: "pick", delaySec: 12, text: "（車流聲、遠處的喇叭聲）" },
    { after: "dispatch", delaySec: 10, text: "路人：先不要動他啦！救護車在路上了！" },
    { after: "dispatch", delaySec: 30, text: "女騎士：好痛…我的手…" },
    { after: "dispatch", delaySec: 50, text: "男騎士：明明就是你闖紅燈的…" },
    { after: "pick", delaySec: 40, text: "（公車進站的煞車聲）" },
    { after: "dispatch", delaySec: 68, text: "路人：大家往旁邊站一點，讓車子過！" },
    { after: "dispatch", delaySec: 82, text: "（便利商店自動門『叮咚』）店員：我拿了冰塊跟毛巾！" }
  ],
  c3: [
    { after: "pick", delaySec: 6, text: "媽媽：老公！老公你醒醒！" },
    { after: "cpr", delaySec: 8, text: "媽媽：爸爸加油啊！爸！你不要嚇我們…" },
    { after: "dispatch", delaySec: 24, text: "（哭泣聲）" },
    { after: "cpr", delaySec: 30, text: "兒子：（喘氣）一、二、三…媽，你不要哭了，幫我數…" },
    { after: "dispatch", delaySec: 45, text: "（房間裡的狗一直叫）" },
    { after: "cpr", delaySec: 55, text: "媽媽：（哽咽）老公，救護車快來了，你要撐住…" },
    { after: "dispatch", delaySec: 70, text: "（電視還開著，新聞主播的聲音）" }
  ]
};

/** @type {Readonly<Record<import("./types.js").CaseId, Readonly<Record<string, import("./types.js").VariantText>>>>} */
export const BACKGROUND_ACTIONS = {
  c1: {
    calm: "林小姐：阿姨，他們說不要扳門喔，我們等一下就好。",
    manager: "（叮——叮——緊急求救鈴的聲音）…對講機：「喂？哪一部電梯？」",
    brace: "（三個人移到牆邊，扶手被抓得嘎嘎作響）",
    air: "林小姐：弟弟你聽到了嗎？不會沒空氣的，不要怕喔。",
    floor: "林小姐：（湊近面板）上面寫…3，對，3。",
    entrance: "林小姐：阿姨，大門是不是在 86 巷那邊？…對對對。",
    injury: "（阿姨上氣不接下氣：「我…沒…事…」）",
    soothe: "（深呼吸的聲音）"
  },
  c2: {
    roadside: "張先生：來，慢慢走，扶著我…（拖著腳步的聲音）",
    press: "張先生：誰有乾淨的毛巾或衣服？借我一下！",
    nohelmet: "張先生：先不要拿她的安全帽喔！",
    nosmoke: "張先生：欸，先生！菸先熄掉，這裡有漏油！",
    blame: "張先生：好了啦，先不要吵，等警察來再說！",
    landmark: "（腳步聲）我看一下喔…",
    sign: "（腳步聲、車子呼嘯而過）",
    lamp: "（拿手機手電筒照的聲音）我看看…",
    tpc: "（蹲下來的聲音）上面有一排字…",
    trapped: { defaultText: "女騎士：我、我沒有被壓到啦…手好痛…", trap: "女騎士：我的腳…抽不出來…" },
    head: "男騎士：（乾嘔聲）…我頭好暈…",
    soothe: "（深呼吸的聲音）"
  },
  c3: {
    speaker: "（窸窸窣窣，手機被放到地上的聲音）",
    cpr: "（衣服被拉開的聲音、急促的呼吸）",
    cprhow: "（規律的按壓聲：噗、噗、噗…）",
    keepgo: "兒子：（咬著牙）好…繼續…一、二、三…",
    aed: "兒子：媽！樓下管理室有 AED，快去拿！（拖鞋聲跑遠）",
    aeduse: "AED：「請將電極貼片貼在患者裸露的胸部。」",
    access: "兒子：媽！你先下去開門！（開門聲、拖鞋聲）",
    breath: "（很久才一聲的、像打呼的喘息聲）",
    conscious: "兒子：爸！爸！（拍打的聲音）",
    soothe: "（深呼吸的聲音）"
  }
};
