export type EndocrinologyTabId =
  | 'hypoglycemia'
  | 'thyroid'
  | 'insulin'
  | 'diabetic-foot';

export interface EndocrinologyTabMeta {
  id: EndocrinologyTabId;
  number: string;
  shortTitle: string;
  title: string;
  kioskSummary: string;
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

export const ENDOCRINOLOGY_TABS: readonly EndocrinologyTabMeta[] = [
  {
    id: 'hypoglycemia',
    number: '01',
    shortTitle: '低血糖 15-15 急救',
    title: '低血糖 15-15 法則與隨身糖分對照',
    kioskSummary: '血糖低於 70 怎麼辦？15 克速效糖對照與急救三步驟',
  },
  {
    id: 'thyroid',
    number: '02',
    shortTitle: '甲狀腺素服藥間隔',
    title: '甲狀腺素服藥與保健品間隔速查',
    kioskSummary: '空腹吃法，以及鈣片、鐵劑、咖啡與生物素間隔查詢',
  },
  {
    id: 'insulin',
    number: '03',
    shortTitle: '胰島素保存與輪替',
    title: '胰島素筆針保存與施打部位輪替圖解',
    kioskSummary: '未開封冷藏、開封室溫期限，與 4 大注射部位輪替圖',
  },
  {
    id: 'diabetic-foot',
    number: '04',
    shortTitle: '糖尿病足每日檢核',
    title: '糖尿病足每日 1 分鐘自我檢查清單',
    kioskSummary: '8 項日常護足檢核、水溫與修甲守則，及就醫紅旗警示',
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
    name: '含鋁／鎂／鈣制酸胃藥、胃乳或 Sucralfate',
    category: '腸胃用藥',
    severity: 'must_space',
    intervalLabel: '至少間隔 4 小時',
    mechanism: '制酸劑中的金屬離子與胃黏膜保護劑會吸附甲狀腺素，明顯降低腸胃吸收。',
    actionTip: '若臨時胃不舒服想吃胃藥，請避開剛吞完甲狀腺素的 4 小時內。',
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
    name: '生物素（Biotin／維生素 B7、養髮美甲錠）',
    category: '抽血檢驗干擾',
    severity: 'lab_alert',
    intervalLabel: '抽血前停用 48–72 小時',
    mechanism: '高劑量生物素（常見於養髮、護甲或高劑量 B 群）不會傷甲狀腺，但會干擾檢驗試劑，造成「假性甲狀腺亢進」報告（TSH 假低、Free T4 假高）。',
    actionTip: '依美國甲狀腺學會（ATA）建議，回診抽血前至少停用高劑量生物素 2–3 天，並主動告知醫師。',
  },
  {
    id: 'ppi',
    name: '質子幫浦抑制劑胃藥（PPI）',
    category: '長期處方胃藥',
    severity: 'mild_space',
    intervalLabel: '維持固定吃法並定期追蹤 TSH',
    mechanism: '長期強效抑酸會改變胃內酸鹼值，部分族群的甲狀腺素吸收可能略降。',
    actionTip: '請勿自行停用胃藥；只要兩藥每天固定規律服用並依醫囑抽血追蹤，醫師會依數值微調劑量。',
  },
];

export const INJECTION_SITES: readonly InjectionSiteInfo[] = [
  {
    id: 'abdomen',
    name: '腹部（最推薦、吸收最快最穩定）',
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
    title: '每針至少間隔 1–2 公分（約 1 指幅）',
    detail: '在同一區域內以順時針或格狀順序移動施打點，避免反覆打同一位置形成皮下脂肪硬塊（Lipohypertrophy），導致藥效忽快忽慢。',
  },
  {
    title: '針頭一次一換、打完立刻卸下',
    detail: '重複使用針頭會變鈍彎曲，增加疼痛、出血與硬塊風險；打完立刻將針頭卸下丟入硬殼收集桶，切勿帶著針頭收納筆針以防漏液或進氣泡。',
  },
  {
    title: '按壓到底後默數 10 秒再拔針',
    detail: '多數成人使用 4 mm 短針頭可垂直 90 度進針，推完劑量後停留至少 10 秒再垂直抽出，避免藥液從針孔滲出造成劑量不足。',
  },
];

export const DIABETIC_FOOT_CHECKLIST: readonly FootCheckItem[] = [
  {
    id: 'inspect',
    title: '每天檢查雙腳腳底、腳跟與每一道趾縫',
    detail: '在明亮處查看有無紅腫、破皮、水泡、瘀青、厚繭或顏色異常；彎腰不易可用鏡子或請家人幫忙看。',
  },
  {
    id: 'water-temp',
    title: '以溫水洗腳，先用手腕或手肘試水溫（＜ 37°C）',
    detail: '切勿用腳試水溫，避免因神經感覺變鈍而燙傷；也不建議長時間泡腳、泡溫泉或使用電熱毯直接暖腳。',
  },
  {
    id: 'dry-toes',
    title: '洗完輕拍擦乾，特別留意趾縫保持乾爽',
    detail: '用柔軟毛巾輕按吸乾水分，切勿用力來回搓擦，趾縫潮濕容易引發香港腳與表皮浸潤破皮。',
  },
  {
    id: 'lotion',
    title: '腳跟與腳背薄擦保濕乳液，但「趾縫絕不擦」',
    detail: '適當保濕可預防乾裂出血，但趾縫間塗抹乳液會積聚濕氣、增加黴菌感染風險。',
  },
  {
    id: 'nails',
    title: '腳趾甲採「平剪」原則，不剪太短、不挖甲溝',
    detail: '沿指甲自然邊緣平直修剪，再用銼刀輕磨銳角；若視力不佳或指甲太厚變形，請由家人或醫療人員協助。',
  },
  {
    id: 'footwear',
    title: '室內外一律穿鞋襪，絕不赤腳行走',
    detail: '在家也請穿包覆穩固的室內鞋與淺色透氣棉襪（淺色襪子能第一時間察覺滲血或分泌物）。',
  },
  {
    id: 'check-shoes',
    title: '穿鞋前先倒一倒、伸手摸過鞋內',
    detail: '確認鞋內沒有小石子、異物、捲起的鞋墊或突出縫線，避免不知不覺磨破腳底。',
  },
  {
    id: 'no-corn-plaster',
    title: '絕不自行剪雞眼、刮厚繭或貼市售雞眼貼布',
    detail: '市售雞眼貼布多含水楊酸等腐蝕性成分，極易造成糖尿病足潰瘍與深部感染，應交由醫師處理。',
  },
];

export const DIABETIC_FOOT_RED_FLAGS: readonly string[] = [
  '出現任何新破皮、水泡、割傷或久不癒合的傷口',
  '甲溝或足部紅、腫、熱、痛，或有膿液、異味滲出',
  '腳趾或腳部顏色變黑、發紫、蒼白，或單腳明顯冰冷',
  '雙腳麻木感、針刺感加重，或走路小腿易痠痛抽筋',
];
