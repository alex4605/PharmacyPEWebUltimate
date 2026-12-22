import { publicPath } from '../utils/publicPath';

export type EndocrinologyTabId =
  | 'hypoglycemia'
  | 'thyroid'
  | 'insulin'
  | 'diabetic-foot'
  | 'lab-prep'
  | 'oral-dm';

export const THYROID_GUIDE_IMAGE = {
  src: publicPath('assets/aistudio/_____________dafdc6d8.webp'),
  alt: '左旋甲狀腺素（Levothyroxine）正確服用方式、餐前或睡前時機、忘記服藥補服原則，以及與胃藥、鈣鐵補充品等間隔 4 小時插畫圖解',
  caption:
    '左旋甲狀腺素（Levothyroxine）正確服用方式、忘記服藥處理與需間隔至少 4 小時之藥物、補充品總覽',
} as const;

export const HYPOGLYCEMIA_GUIDE_IMAGE = {
  src: publicPath('assets/aistudio/_____15-15______2b577ec6.webp'),
  alt: '低血糖急救 15-15 原則插畫圖解：常見症狀、補充 15 克糖類與等待 15 分鐘再測、acarbose 僅用純葡萄糖、不適合食物與立即就醫警訊',
  caption:
    '低血糖急救一圖看懂：常見症狀、15-15 急救原則、不建議食物與 119 就醫警訊',
} as const;

export const INJECTION_PEN_GUIDE_IMAGE = {
  src: publicPath('assets/aistudio/______________09ead779.webp'),
  alt: '注射筆保存重點插畫圖解：冷藏 2～8°C、開封後也可選擇避光放置室溫中（點下方瞭解各注射筆室溫可放置天數）、記得蓋回筆蓋避光儲存，以及使用糖得仕（Toujeo）則開封後不可冷藏',
  caption:
    '注射筆保存重點一圖看懂：冷藏 2～8°C、開封後避光室溫保存與蓋回筆蓋，並留意糖得仕（Toujeo）開封後不可冷藏',
} as const;

export interface EndocrinologyTabMeta {
  id: EndocrinologyTabId;
  number: string;
  shortTitle: string;
  title: string;
}

export interface FastCarbItem {
  id: string;
  name: string;
  amount: string;
  note: string;
  recommended: boolean;
}

export interface ThyroidInteractionItem {
  id: string;
  name: string;
  category: string;
  severity: 'must_space' | 'mild_space' | 'lab_alert';
  intervalLabel: string;
  mechanism: string;
  actionTip: string;
}

export type InjectionSiteId = 'abdomen' | 'thigh' | 'arm' | 'buttock';

export interface InjectionSiteInfo {
  id: InjectionSiteId;
  name: string;
  absorptionRate: string;
  bestFor: string;
  landmarkGuide: string;
  caution: string;
}

export interface FootCheckItem {
  id: string;
  title: string;
  detail: string;
}

export interface InjectionPenStorageSpec {
  id: string;
  brandEn: string;
  brandZh: string;
  deviceName: string;
  drugClass: string;
  openedDurationShort: string;
  openedDurationDetail: string;
  canRefrigerateAfterOpen: boolean;
  openedStorageHeadline: string;
  unopenedRule: string;
  openedRule: string;
  careNote: string;
}

export const ENDOCRINOLOGY_TABS: readonly EndocrinologyTabMeta[] = [
  {
    id: 'hypoglycemia',
    number: '01',
    shortTitle: '低血糖急救',
    title: '低血糖 15-15 急救指南',
  },
  {
    id: 'thyroid',
    number: '02',
    shortTitle: '甲狀腺素吃法',
    title: '甲狀腺素服藥與間隔速查',
  },
  {
    id: 'insulin',
    number: '03',
    shortTitle: '注射筆衛教',
    title: '注射筆衛教：保存與輪替',
  },
  {
    id: 'diabetic-foot',
    number: '04',
    shortTitle: '糖尿病足檢核',
    title: '糖尿病足每日 1 分鐘檢核',
  },
  {
    id: 'lab-prep',
    number: '05',
    shortTitle: '抽血回診須知',
    title: '抽血前禁食與用藥須知',
  },
  {
    id: 'oral-dm',
    number: '06',
    shortTitle: '口服降糖藥',
    title: '常見口服降血糖藥速查',
  },
];

export const HYPOGLYCEMIA_SYMPTOMS: readonly string[] = [
  '手抖、冒冷汗、心跳加速',
  '突發強烈飢餓感、頭暈無力',
  '注意力不集中、視力模糊、嘴唇發麻',
  '情緒煩躁、反應變慢或言行異常',
];

export const FAST_CARB_ITEMS: readonly FastCarbItem[] = [
  {
    id: 'glucose-tabs',
    name: '葡萄糖錠（最精準首選）',
    amount: '3–4 顆（共約 15 克）',
    note: '吸收最快；服用阿卡波糖（Acarbose）者發生低血糖時必選純葡萄糖',
    recommended: true,
  },
  {
    id: 'sugar-cubes',
    name: '方糖或砂糖／蜂蜜',
    amount: '方糖 3–4 顆，或砂糖／蜂蜜 1 湯匙（15 mL）',
    note: '配溫開水吞服；若平常有吃阿卡波糖則改用純葡萄糖錠或蜂蜜',
    recommended: true,
  },
  {
    id: 'sweet-drink',
    name: '含糖果汁、養樂多或一般汽水',
    amount: '約 120–150 mL（約半杯至一小瓶）',
    note: '請確認是有糖版本，不可使用無糖零卡飲料',
    recommended: true,
  },
  {
    id: 'chocolate',
    name: '巧克力、冰淇淋、蛋糕、堅果',
    amount: '不建議作為急救首選',
    note: '油脂與蛋白質含量高，會大幅拖慢糖分進入血液的速度',
    recommended: false,
  },
  {
    id: 'milk-biscuit',
    name: '全脂牛奶、蘇打餅乾、麵包',
    amount: '適合「血糖回升後」補吃',
    note: '升糖較慢，建議等 15 分鐘確認血糖回到 70 mg/dL 以上再當作緩釋點心',
    recommended: false,
  },
];

export const THYROID_INTERACTIONS: readonly ThyroidInteractionItem[] = [
  {
    id: 'calcium',
    name: '鈣片／鈣粉（碳酸鈣、檸檬酸鈣等）',
    category: '常見保健食品',
    severity: 'must_space',
    intervalLabel: '至少間隔 4 小時',
    mechanism: '鈣離子會在腸胃道與甲狀腺素結合（螯合），使身體實際吸收到的藥量減少約 20–30%。',
    actionTip: '甲狀腺素建議早上空腹吃，鈣片安排在中午或晚餐後服用最穩妥。',
  },
  {
    id: 'iron',
    name: '鐵劑／補血保健品',
    category: '常見保健食品',
    severity: 'must_space',
    intervalLabel: '至少間隔 4 小時',
    mechanism: '鐵離子與甲狀腺素結合力極強，同時吞服容易導致 TSH 長期偏高、藥效不穩。',
    actionTip: '鐵劑請與甲狀腺素錯開至少 4 小時，可安排在午餐或晚餐時段。',
  },
  {
    id: 'antacid',
    name: '胃藥、脹氣藥與胃黏膜保護劑',
    category: '腸胃用藥',
    severity: 'must_space',
    intervalLabel: '至少間隔 4 小時',
    mechanism: '含鋁／鎂／鈣的制酸劑、含 simethicone 的脹氣藥與胃黏膜保護劑，會減少胃酸或直接吸附甲狀腺素，明顯降低腸胃吸收。',
    actionTip: '若臨時胃不舒服或脹氣想吃胃藥，請避開剛吞完甲狀腺素的 4 小時內。',
  },
  {
    id: 'ppi',
    name: '胃酸抑制劑（逆流、潰瘍用藥）',
    category: '腸胃用藥',
    severity: 'must_space',
    intervalLabel: '建議間隔至少 4 小時',
    mechanism: '減少胃酸分泌的藥物可能影響左旋甲狀腺素的溶解與吸收效率。',
    actionTip: '請勿自行停用胃藥；建議與甲狀腺素間隔至少 4 小時服用，並定期抽血追蹤甲狀腺數值。',
  },
  {
    id: 'binders-cipro',
    name: '磷酸／膽汁結合劑、Ciprofloxacin',
    category: '其他處方用藥',
    severity: 'must_space',
    intervalLabel: '至少間隔 4 小時',
    mechanism: '腎臟病常用的磷酸結合劑、降膽固醇的膽汁結合劑，以及 Ciprofloxacin 等抗生素，皆會與甲狀腺素在腸胃道產生交互作用，降低吸收。',
    actionTip: '若跨科領有上述藥品，請與左旋甲狀腺素間隔至少 4 小時，並主動讓藥師核對服藥時間。',
  },
  {
    id: 'multivitamin',
    name: '綜合維他命（含礦物質）',
    category: '常見保健食品',
    severity: 'must_space',
    intervalLabel: '至少間隔 4 小時',
    mechanism: '多數綜合維他命內含鈣、鐵、鎂等礦物質，一起吞服會干擾甲狀腺素吸收。',
    actionTip: '建議把綜合維他命改到午餐或晚餐飯後吃，既不打架也幫助脂溶性維生素吸收。',
  },
  {
    id: 'coffee-tea',
    name: '咖啡、濃茶（紅茶／綠茶／拿鐵）',
    category: '日常飲品',
    severity: 'mild_space',
    intervalLabel: '至少間隔 30–60 分鐘',
    mechanism: '咖啡會加速胃腸蠕動並與部分錠劑產生結合，影響甲狀腺素穩定吸收。',
    actionTip: '甲狀腺素請一律配白開水吞服，等 30–60 分鐘後再喝早餐咖啡或茶。',
  },
  {
    id: 'soy-milk-fiber',
    name: '豆漿、牛奶、高纖燕麥或奇亞籽',
    category: '早餐食物',
    severity: 'mild_space',
    intervalLabel: '至少間隔 30–60 分鐘',
    mechanism: '黃豆製品、乳製品中的鈣與高量膳食纖維，都會讓甲狀腺素吸收率下降或波動。',
    actionTip: '養成「起床配白開水吃藥 → 梳洗整理 → 30–60 分鐘後再吃早餐」的固定順序。',
  },
  {
    id: 'biotin',
    name: '生物素（Biotin／養髮美甲錠）',
    category: '抽血檢驗干擾',
    severity: 'lab_alert',
    intervalLabel: '抽血前停用 48–72 小時',
    mechanism: '高劑量生物素（常見於養髮、護甲或高劑量 B 群）不會傷甲狀腺，但會干擾檢驗試劑，造成「假性甲狀腺亢進」報告（TSH 假低、Free T4 假高）。',
    actionTip: '依美國甲狀腺學會（ATA）建議，回診抽血前至少停用高劑量生物素 2–3 天，並主動告知醫師。',
  },
];

export const INJECTION_PEN_STORAGE_SPECS: readonly InjectionPenStorageSpec[] = [
  {
    id: 'tresiba',
    brandEn: 'TRESIBA®',
    brandZh: '諾胰保',
    deviceName: '諾特筆 FlexTouch',
    drugClass: '超長效基礎胰島素',
    openedDurationShort: '8 週（56 天）',
    openedDurationDetail: '開封後最長可保存 8 週（56 天）',
    canRefrigerateAfterOpen: true,
    openedStorageHeadline: '室溫（＜ 30°C）或冷藏（2°C–8°C）皆可',
    unopenedRule:
      '未使用時應儲存於冰箱冷藏室 2°C–8°C（36°F–46°F）；請勿儲存於冷凍庫中或緊鄰冰箱冷卻元件。請勿冷凍，若經冷凍則不可使用。',
    openedRule:
      '開封使用後，放置於室溫（低於 30°C）或冷藏（2°C–8°C）皆可保存長達 8 週。',
    careNote:
      '請勿冷凍，不使用時蓋回筆蓋避光並避免受熱；建議於筆身寫下開封日期。',
  },
  {
    id: 'toujeo',
    brandEn: 'TOUJEO®',
    brandZh: '糖德仕',
    deviceName: 'SoloStar 預填注射筆',
    drugClass: '超長效基礎胰島素',
    openedDurationShort: '42 天（6 週）',
    openedDurationDetail: '開封後超過 42 天應予以丟棄',
    canRefrigerateAfterOpen: false,
    openedStorageHeadline: '開封後不應冷藏！請置於室溫（＜ 30°C）',
    unopenedRule:
      '未開封時應儲存於冰箱冷藏室 2°C–8°C，遠離冷凍庫與冷卻元件；切勿冷凍。',
    openedRule:
      '開封（使用中）的糖德仕預填筆「不應冷藏」，應置放於室溫（低於 30°C／86°F）並遠離直射熱源及光源；開封超過 42 天即須丟棄。',
    careNote:
      '特別留意：糖德仕開封後不可冰回冰箱！務必記錄開封日並於 42 天內用畢。',
  },
  {
    id: 'novorapid',
    brandEn: 'NOVORAPID®',
    brandZh: '諾和瑞',
    deviceName: '諾易筆 FlexPen',
    drugClass: '餐前速效胰島素',
    openedDurationShort: '4 週（28 天）',
    openedDurationDetail: '使用中或攜帶備品可保存 4 週（28 天）',
    canRefrigerateAfterOpen: true,
    openedStorageHeadline: '室溫（＜ 30°C）或冷藏（2°C–8°C）皆可',
    unopenedRule:
      '貯藏於冰箱冷藏室（2°C–8°C），遠離冷卻裝置，請勿冷凍。',
    openedRule:
      '使用中或攜帶作為備品時，可存放於 30°C 以下室溫環境，或存放在冰箱冷藏（2°C–8°C），保存期限為 4 週。',
    careNote:
      '不使用時應將筆蓋蓋上以避光，並避免接觸過多的熱與光；請勿冷凍。',
  },
  {
    id: 'ryzodeg',
    brandEn: 'RYZODEG®',
    brandZh: '諾胰得',
    deviceName: '諾特筆 FlexTouch',
    drugClass: '複方雙相胰島素（長效＋速效）',
    openedDurationShort: '28 天（4 週）',
    openedDurationDetail: '開封後可使用長達 28 天（4 週）',
    canRefrigerateAfterOpen: true,
    openedStorageHeadline: '冷藏（2°C–8°C）或室溫（＜ 30°C）皆可',
    unopenedRule:
      '未使用前請儲存於冰箱冷藏室 2°C–8°C，遠離冷卻元件且不可冷凍。',
    openedRule:
      '使用中的諾胰得注射筆可冷藏（2°C–8°C／36°F–46°F）或保存於室溫下（低於 30°C／86°F），並避免直接光照及受熱；開封後可使用長達 28 天（4 週）。',
    careNote:
      '避免直接光照與受熱，不使用時套回筆蓋並記錄開封日期；切勿冷凍。',
  },
  {
    id: 'ozempic',
    brandEn: 'OZEMPIC®',
    brandZh: '胰妥讚',
    deviceName: '每週一次注射筆',
    drugClass: '腸泌素受體促效劑（GLP-1，非胰島素）',
    openedDurationShort: '6 週（42 天）',
    openedDurationDetail: '初次使用後可保存 6 週（42 天）',
    canRefrigerateAfterOpen: true,
    openedStorageHeadline: '室溫（＜ 30°C）或冷藏（2°C–8°C）皆可',
    unopenedRule:
      '初次使用前請存放於冰箱冷藏（2°C–8°C），避免接觸冷卻元件；請勿冷凍，並持續套著注射筆蓋以避免光線照射。',
    openedRule:
      '初次使用後可存放於 30°C 以下室溫或冰箱冷藏（2°C–8°C），保存期限為 6 週；請勿冷凍。',
    careNote:
      '每次使用後務必套回注射筆蓋避光；注射部位為腹部、大腿前外側或上臂，每週固定一天施打。',
  },
  {
    id: 'mounjaro',
    brandEn: 'MOUNJARO®',
    brandZh: '猛健樂',
    deviceName: '單次劑量注射筆',
    drugClass: 'GIP / GLP-1 雙重腸泌素（非胰島素）',
    openedDurationShort: '室溫 21 天',
    openedDurationDetail: '冷藏保存；必要時室溫（≤ 30°C）最多 21 天',
    canRefrigerateAfterOpen: true,
    openedStorageHeadline: '冷藏（2°C–8°C）；必要時室溫（≤ 30°C）21 天',
    unopenedRule:
      '可儲存於 2°C–8°C（36°F–46°F）冰箱冷藏；請勿冷凍，若已結凍請勿使用。',
    openedRule:
      '若有需要，每支單次劑量注射筆不需冷藏，可在不超過 30°C（86°F）的室溫下存放長達 21 天。',
    careNote:
      '請置於原包裝盒中以避免光照；絕對不可冷凍，若已結凍切勿使用。',
  },
  {
    id: 'wegovy',
    brandEn: 'WEGOVY®',
    brandZh: '週纖達',
    deviceName: '每週一次注射筆',
    drugClass: '腸泌素受體促效劑（GLP-1，非胰島素）',
    openedDurationShort: '28 天（4 週）',
    openedDurationDetail: '冷藏或室溫皆可保存 28 天',
    canRefrigerateAfterOpen: true,
    openedStorageHeadline: '冷藏（2°C–8°C）或室溫（≤ 30°C）皆可',
    unopenedRule:
      '請儲存於 2°C–8°C 冰箱冷藏並置於原外盒中避光；不可冷凍，也不可使用經過冷凍的週纖達®。',
    openedRule:
      '可放置於冰箱冷藏（2°C–8°C）或室溫（≤ 30°C）保存長達 28 天。',
    careNote:
      '將注射筆置於原外盒中以避光存放；不可冷凍，若曾經冷凍請勿使用。',
  },
];

export const INJECTION_SITES: readonly InjectionSiteInfo[] = [
  {
    id: 'abdomen',
    name: '腹部（吸收最快最穩定）',
    absorptionRate: '吸收速度：快且穩定',
    bestFor: '餐前速效／短效胰島素首選，也適用於基礎長效胰島素',
    landmarkGuide: '避開肚臍周圍約 5 公分（約 3 橫指）及腰帶摩擦處，左右兩側分象限順序輪替。',
    caution: '切勿注射在疤痕、瘀青或摸起來硬硬鼓鼓的脂肪增生硬塊上。',
  },
  {
    id: 'thigh',
    name: '大腿前外側（吸收較慢）',
    absorptionRate: '吸收速度：較慢',
    bestFor: '適合基礎長效胰島素或睡前施打',
    landmarkGuide: '取大腿中段「前側至外側」皮下脂肪充足處，避開大腿內側、膝蓋與鼠蹊部。',
    caution: '若計畫快走、慢跑或騎腳踏車，運動前打在大腿可能因血流增加而加速吸收、引發低血糖。',
  },
  {
    id: 'arm',
    name: '上臂後外側（吸收中等）',
    absorptionRate: '吸收速度：中等',
    bestFor: '由家人協助施打時常用',
    landmarkGuide: '取肩膀與手肘中段「外側偏後方」脂肪較厚處，避開肩膀關節與手肘。',
    caution: '單手自行施打較難控制垂直進針角度，若手臂較瘦建議改打腹部或請家人協助。',
  },
  {
    id: 'buttock',
    name: '臀部外上側（吸收最慢）',
    absorptionRate: '吸收速度：最慢',
    bestFor: '適合長效基礎胰島素，或皮下脂肪較薄的長輩與孩童',
    landmarkGuide: '僅限「外上四分之一象限」，自然避開中央下方的坐骨神經區域。',
    caution: '自行轉身較不易觀察皮膚狀況，建議定期請家人協助檢視有無硬塊或瘀青。',
  },
];

export const INSULIN_ROTATION_RULES: readonly { title: string; detail: string }[] = [
  {
    title: '每針間隔 1–2 公分',
    detail: '在同一區域內以順時針或格狀順序移動施打點（約 1 指幅），避免反覆打同一位置形成皮下脂肪硬塊（Lipohypertrophy），導致藥效忽快忽慢。',
  },
  {
    title: '針頭用完立刻卸除',
    detail: '針頭一次一換，重複使用會變鈍彎曲，增加疼痛、出血與硬塊風險；打完立刻卸下丟入硬殼收集桶，切勿帶著針頭收納以防漏液或進氣泡。',
  },
  {
    title: '推完默數 10 秒拔針',
    detail: '多數成人使用 4 mm 短針頭可垂直 90 度進針，按壓到底推完劑量後停留至少 10 秒再垂直抽出，避免藥液滲出造成劑量不足。',
  },
];

export const DIABETIC_FOOT_CHECKLIST: readonly FootCheckItem[] = [
  {
    id: 'inspect',
    title: '每天檢查腳底、腳跟與趾縫',
    detail: '在明亮處查看有無紅腫、破皮、水泡、瘀青、厚繭或顏色異常；彎腰不易可用鏡子或請家人幫忙看。',
  },
  {
    id: 'water-temp',
    title: '洗腳前先用手腕試溫（＜ 37°C）',
    detail: '切勿用腳試水溫，避免因神經感覺變鈍而燙傷；也不建議長時間泡腳、泡溫泉或使用電熱毯直接暖腳。',
  },
  {
    id: 'dry-toes',
    title: '洗完輕拍擦乾，保持趾縫乾爽',
    detail: '用柔軟毛巾輕按吸乾水分，切勿用力來回搓擦，趾縫潮濕容易引發香港腳與表皮浸潤破皮。',
  },
  {
    id: 'lotion',
    title: '腳跟薄擦乳液，趾縫絕不擦',
    detail: '適當保濕可預防乾裂出血，但趾縫間塗抹乳液會積聚濕氣、增加黴菌感染風險。',
  },
  {
    id: 'nails',
    title: '趾甲平剪，不剪太短不挖甲溝',
    detail: '沿指甲自然邊緣平直修剪，再用銼刀輕磨銳角；若視力不佳或指甲太厚變形，請由家人或醫療人員協助。',
  },
  {
    id: 'footwear',
    title: '室內外穿鞋襪，絕不赤腳走',
    detail: '在家也請穿包覆穩固的室內鞋與淺色透氣棉襪（淺色襪子能第一時間察覺滲血或分泌物）。',
  },
  {
    id: 'check-shoes',
    title: '穿鞋前先倒出並摸過鞋內',
    detail: '確認鞋內沒有小石子、異物、捲起的鞋墊或突出縫線，避免不知不覺磨破腳底。',
  },
  {
    id: 'no-corn-plaster',
    title: '勿自行剪雞眼或貼雞眼貼布',
    detail: '市售雞眼貼布多含水楊酸等腐蝕性成分，極易造成糖尿病足潰瘍與深部感染，應交由醫師處理。',
  },
];

export const DIABETIC_FOOT_RED_FLAGS: readonly string[] = [
  '出現任何新破皮、水泡、割傷或久不癒合的傷口',
  '甲溝或足部紅、腫、熱、痛，或有膿液、異味滲出',
  '腳趾或腳部顏色變黑、發紫、蒼白，或單腳明顯冰冷',
  '雙腳麻木感、針刺感加重，或走路小腿易痠痛抽筋',
];

export interface LabPrepMedRule {
  id: 'bp' | 'dm' | 'thyroid' | 'biotin';
  group: string;
  actionTag: string;
  severity: 'keep' | 'delay' | 'stop';
  detail: string;
}

export const LAB_PREP_MED_RULES: readonly LabPrepMedRule[] = [
  {
    id: 'bp',
    group: '血壓藥、心臟藥',
    actionTag: '照常配少量開水吃',
    severity: 'keep',
    detail: '切勿因抽血自行停吃血壓藥，配少量白開水吞服不影響血糖與血脂檢驗。',
  },
  {
    id: 'dm',
    group: '口服降血糖藥、餐前胰島素',
    actionTag: '抽完血吃早餐再使用',
    severity: 'delay',
    detail: '空腹時吃降血糖藥或打餐前速效針容易低血糖！請帶出門，抽完血準備用餐時再使用。',
  },
  {
    id: 'thyroid',
    group: '左旋甲狀腺素',
    actionTag: '建議抽完血再吃或維持固定習慣',
    severity: 'delay',
    detail: '抽血當日延後至抽完血後再配開水補吃（或每次回診固定相同時間），可讓數值判讀更穩定。',
  },
  {
    id: 'biotin',
    group: '生物素（養髮／美甲錠、高劑量 B 群）',
    actionTag: '抽血前停用 48–72 小時',
    severity: 'stop',
    detail: '依 ATA 指引，高劑量生物素會干擾檢驗試劑，造成「假性甲狀腺亢進」報告，抽血前請先停用 2–3 天。',
  },
];

export interface OralDmClassInfo {
  id: string;
  name: string;
  shortTag: string;
  timing: string;
  hypoRisk: '極低' | '較高（須留意）';
  keyBenefit: string;
  watchOut: string;
  practicalTip: string;
}

export const ORAL_DM_CLASSES: readonly OralDmClassInfo[] = [
  {
    id: 'metformin',
    name: '雙胍類（Metformin）',
    shortTag: '隨餐或飯後',
    timing: '隨餐或飯後立即服用',
    hypoRisk: '極低',
    keyBenefit: '一線基礎降血糖藥，單獨使用幾乎不會引起低血糖，也不易增重。',
    watchOut: '初期偶有軟便或輕微腹脹；進行「含碘顯影劑檢查」或嚴重脫水嘔吐時須依醫囑暫停。',
    practicalTip: '改在隨餐或飯後吃能明顯減少腸胃不適；長期服用可留意維生素 B12 追蹤。',
  },
  {
    id: 'sglt2',
    name: '排糖藥（SGLT2 抑制劑）',
    shortTag: '早上飯前後皆可',
    timing: '建議早上服用（飯前或飯後皆可）',
    hypoRisk: '極低',
    keyBenefit: '透過尿液排出多餘糖分，同時具心腎保護實證益處。',
    watchOut: '尿糖增加易引發泌尿道或私密處感染；生病嘔吐、腹瀉或手術禁食須暫停防酮酸中毒。',
    practicalTip: '白天多喝白開水、如廁後保持乾爽清潔；若出現頻尿可固定於早上服用。',
  },
  {
    id: 'su',
    name: '磺醯脲類（促胰島素分泌）',
    shortTag: '餐前或隨餐',
    timing: '依藥品多為餐前 15–30 分鐘或隨餐',
    hypoRisk: '較高（須留意）',
    keyBenefit: '刺激胰臟分泌胰島素，降血糖效果明確。',
    watchOut: '最常引起低血糖的口服藥類型，若服藥後沒按時吃飯或運動量突增容易血糖驟降。',
    practicalTip: '確認餐點備妥再服藥，不可吃藥不吃飯；外出務必隨身攜帶 15 克速效糖。',
  },
  {
    id: 'dpp4',
    name: 'DPP-4 抑制劑',
    shortTag: '飯前後皆可',
    timing: '飯前或飯後皆可，每日固定時間',
    hypoRisk: '極低',
    keyBenefit: '依血糖高低溫和調節胰島素，單獨使用低血糖風險極低、耐受度佳。',
    watchOut: '部分品項須依腎功能調整劑量；若出現罕見持續劇烈上腹痛或背痛請儘速就醫。',
    practicalTip: '服藥時間彈性高，挑一個最不容易忘記的固定時段每天按時服用即可。',
  },
  {
    id: 'acarbose',
    name: '阿卡波糖（Acarbose）',
    shortTag: '隨第一口飯',
    timing: '隨「第一口飯」咬碎或配少量水吞服',
    hypoRisk: '極低',
    keyBenefit: '延緩腸道分解澱粉，專門平緩飯後血糖飆升。',
    watchOut: '常見排氣與腹脹；若併用胰島素或磺醯脲類發生低血糖，吃一般方糖會救太慢。',
    practicalTip: '一定要配第一口飯吃才有效；若發生低血糖，急救須直接用「純葡萄糖錠／液」或蜂蜜。',
  },
];
