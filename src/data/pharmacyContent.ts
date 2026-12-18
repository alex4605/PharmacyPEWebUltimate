export type TimingWindow = 'morning' | 'evening' | 'premeal';

const pub = (path: string) =>
  `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`;

export interface MedicationTimingItem {
  id: string;
  name: string;
  englishName: string;
  window: TimingWindow;
  windowLabel: string;
  timeRange: string;
  shortReason: string;
  mechanism: string;
  practicalTip: string;
  keywords: string[];
}

export interface QuizQuestion {
  id: string;
  question: string;
  category: string;
  options: {
    id: string;
    label: string;
    isCorrect: boolean;
  }[];
  explanation: string;
}

export interface WoundSupplyItem {
  id: string;
  name: string;
  purpose: string;
}

export interface WoundStepItem {
  stepNumber: string;
  title: string;
  summary: string;
  detail: string;
  caution: string;
  imageSrc: string;
  imageAlt: string;
  imageCaption: string;
}

export interface HandoutItem {
  id: string;
  title: string;
  subtitle: string;
  author: string;
  category: string;
  pdfPath: string;
}

export interface GallerySlide {
  src: string;
  alt: string;
  caption: string;
  area: string;
}

export const TIMING_FILTERS: { id: 'all' | TimingWindow; label: string }[] = [
  { id: 'all', label: '全部藥品' },
  { id: 'morning', label: '晨間服用' },
  { id: 'evening', label: '晚間與睡前' },
  { id: 'premeal', label: '餐前 30 分鐘' },
];

export const MEDICATION_TIMINGS: MedicationTimingItem[] = [
  {
    id: 'diuretics',
    name: '利尿劑',
    englishName: 'Diuretics',
    window: 'morning',
    windowLabel: '晨間服用',
    timeRange: '06:00 – 12:00',
    shortReason: '避免半夜頻尿打斷睡眠',
    mechanism: '利尿劑會在服藥後數小時內增加排尿量。若晚間服用，容易導致夜尿與長輩夜間起身跌倒的風險。',
    practicalTip: '通常建議在早上或中午之前服用；若一天需服兩次，第二次也盡量安排在下午四點前。',
    keywords: ['高血壓', '水腫', '夜尿', '排尿'],
  },
  {
    id: 'antidepressants',
    name: '抗憂鬱藥',
    englishName: 'Antidepressants',
    window: 'morning',
    windowLabel: '晨間服用',
    timeRange: '06:00 – 12:00',
    shortReason: '貼合「暮輕晨重」節律並減少失眠',
    mechanism: '憂鬱症情緒低落常見「早晨較重、傍晚稍緩」的日夜節律，且部分抗憂鬱藥具提神作用。',
    practicalTip: '多數建議早晨服用；但若醫師開立屬助眠型機轉的抗憂鬱藥，仍請依藥袋標示於睡前服用。',
    keywords: ['憂鬱', '情緒', '精神科', '失眠'],
  },
  {
    id: 'bisphosphonates',
    name: '抗骨質疏鬆藥（雙磷酸鹽）',
    englishName: 'Bisphosphonates',
    window: 'morning',
    windowLabel: '晨間空腹',
    timeRange: '06:00 – 12:00',
    shortReason: '服藥後須保持直立，保護食道黏膜',
    mechanism: '雙磷酸鹽類藥物具食道刺激性，若服藥後立刻躺平，藥錠滯留食道容易引起灼傷或潰瘍。',
    practicalTip: '早上空腹配一大杯白開水整顆吞服，至少 30 分鐘內不可躺臥，也先不要進食或喝茶、牛奶。',
    keywords: ['骨鬆', '骨質疏鬆', '食道', '直立', '空腹'],
  },
  {
    id: 'antianginals',
    name: '保心藥／心絞痛用藥',
    englishName: 'Cardiovascular / Antianginals',
    window: 'morning',
    windowLabel: '晨間服用',
    timeRange: '06:00 – 12:00',
    shortReason: '對抗清晨交感神經活化與血壓驟升',
    mechanism: '人體激素在睡眠後半至晨醒時大量分泌，交感神經開始活躍，心肌梗塞與心絞痛急症好發於早晨。',
    practicalTip: '依醫師處方於早晨規律服藥，讓日間活動與晨醒高風險時段維持穩定血中濃度。',
    keywords: ['心臟', '心絞痛', '心肌梗塞', '保心', '心血管'],
  },
  {
    id: 'ppi',
    name: '質子幫浦抑制劑（胃藥）',
    englishName: 'Proton Pump Inhibitors (PPI)',
    window: 'morning',
    windowLabel: '早餐前服用',
    timeRange: '06:00 – 12:00',
    shortReason: '早餐前空腹服用，抑酸效果最完整',
    mechanism: '進食會啟動胃壁細胞的質子幫浦分泌胃酸，餐前先讓藥物就位，能最有效率地抑制胃酸分泌。',
    practicalTip: '一般建議在早餐前 30 至 60 分鐘空腹服用，並整顆吞服不要磨粉或嚼碎。',
    keywords: ['胃食道逆流', '胃潰瘍', '胃酸', '胃藥', 'omeprazole'],
  },
  {
    id: 'alpha1',
    name: '甲型阻斷劑（α1-Blockers）',
    englishName: 'Alpha-1 Blockers',
    window: 'morning',
    windowLabel: '晨間／依醫囑',
    timeRange: '06:00 – 12:00',
    shortReason: '留意姿勢性低血壓，遵照個別藥袋指示',
    mechanism: '透過放鬆血管平滑肌與攝護腺頸部肌肉來改善血壓或排尿；起立過快時可能感到頭暈。',
    practicalTip: '部分品項於白天服用，但初次用藥或特定品項醫師常改安排於睡前以減少起身暈眩，請依藥袋醫囑為準並緩慢起身。',
    keywords: ['攝護腺', '排尿', '血壓', '頭暈'],
  },
  {
    id: 'antihypertensives',
    name: '降血壓藥（部分族群）',
    englishName: 'Antihypertensives',
    window: 'evening',
    windowLabel: '晚間／依醫囑',
    timeRange: '18:00 – 00:00',
    shortReason: '視夜間血壓型態評估，切勿自行換時段',
    mechanism: 'Hygia 等時間治療學研究曾探討睡前服藥對夜間血壓控制的效益，但近年大型試驗亦指出早晚均可，重點在規律。',
    practicalTip: '若想調整降血壓藥服藥時間，請先記錄一週早晚居家血壓，回診與醫師、藥師討論後再調整。',
    keywords: ['血壓', '高血壓', '脈優', '心血管'],
  },
  {
    id: 'statins',
    name: '降血脂藥（史他汀類）',
    englishName: 'Statins / Lipid-lowering',
    window: 'evening',
    windowLabel: '晚間與睡前',
    timeRange: '18:00 – 00:00',
    shortReason: '人體膽固醇合成主要在夜間進行',
    mechanism: '肝臟合成膽固醇的關鍵酵素在夜間最活躍，因此短效型降血脂藥在晚間或睡前服用能發揮最佳效益。',
    practicalTip: '長效型史他汀（如 Atorvastatin、Rosuvastatin）早晚皆可，固定每天同一時間即可；短效型建議睡前服用。',
    keywords: ['膽固醇', '血脂', '高血脂', 'statin'],
  },
  {
    id: 'antihistamines',
    name: '第一代抗過敏／抗組織胺',
    englishName: '1st-Gen Antihistamines',
    window: 'evening',
    windowLabel: '晚間與睡前',
    timeRange: '18:00 – 00:00',
    shortReason: '將嗜睡副作用轉移到夜間休息時段',
    mechanism: '第一代抗組織胺易通過血腦障壁而產生明顯嗜睡，白天服用容易影響上課、工作與騎車開車安全。',
    practicalTip: '若白天仍需控制過敏流鼻水，可向醫師或藥師諮詢較不易嗜睡的第二代抗組織胺。',
    keywords: ['過敏', '鼻炎', '流鼻水', '蕁麻疹', '嗜睡', '抗組織胺'],
  },
  {
    id: 'asthma',
    name: '制喘藥（夜間控制用藥）',
    englishName: 'Asthma Controllers',
    window: 'evening',
    windowLabel: '晚間與睡前',
    timeRange: '18:00 – 00:00',
    shortReason: '預防夜間與凌晨支氣管收縮發作',
    mechanism: '夜間副交感神經優勢與皮質醇濃度較低，是氣喘與夜咳最容易發作的時段。',
    practicalTip: '如 Montelukast 等口服制喘藥通常建議晚間服用，能涵蓋半夜到清晨的呼吸道保護。',
    keywords: ['氣喘', '夜咳', '喘', '呼吸道', '支氣管'],
  },
  {
    id: 'hypnotics',
    name: '安眠藥',
    englishName: 'Hypnotics / Sleep Aids',
    window: 'evening',
    windowLabel: '睡前服用',
    timeRange: '18:00 – 00:00',
    shortReason: '準備熄燈上床時再服藥，避免夢遊跌倒',
    mechanism: '安眠藥起效迅速，若服藥後仍繼續滑手機、走動或做家事，容易發生記憶斷片或失衡跌倒。',
    practicalTip: '請於完成睡前瑣事、準備就寢前再服藥，並避免與酒精併服。',
    keywords: ['失眠', '睡眠', '助眠', '安眠'],
  },
  {
    id: 'laxatives',
    name: '緩瀉藥／軟便藥',
    englishName: 'Laxatives',
    window: 'evening',
    windowLabel: '晚間與睡前',
    timeRange: '18:00 – 00:00',
    shortReason: '經夜間作用，配合隔日早晨自然排便',
    mechanism: '多數刺激性或滲透型緩瀉藥需 6 至 12 小時才起效，睡前服用正好銜接隔天早上的排便反射。',
    practicalTip: '白天務必補充足夠水分與膳食纖維；若長期依賴瀉藥應請醫師評估腸道狀況。',
    keywords: ['便秘', '排便', '軟便', '腸胃'],
  },
  {
    id: 'calcium',
    name: '鈣片',
    englishName: 'Calcium Supplements',
    window: 'evening',
    windowLabel: '晚間／錯開處方',
    timeRange: '18:00 – 00:00',
    shortReason: '減少夜間骨質流失，並避免影響他藥吸收',
    mechanism: '鈣離子容易與甲狀腺素、部分抗生素及雙磷酸鹽結合而降低藥效；晚間補充也能對應夜間血鈣下降。',
    practicalTip: '碳酸鈣建議隨晚餐或餐後服用，檸檬酸鈣則不受空腹限制；單次補充不超過 500 mg 吸收率較佳。',
    keywords: ['補鈣', '骨質', '保健食品', '鈣'],
  },
  {
    id: 'insulin-secretagogues',
    name: '促泌型降血糖藥／短效胰島素',
    englishName: 'Insulin Secretagogues / Rapid Insulin',
    window: 'premeal',
    windowLabel: '餐前 30 分鐘內',
    timeRange: '用餐前 0–30 分鐘',
    shortReason: '看到食物再服藥，嚴防嚴重低血糖',
    mechanism: '這類藥物會迅速促使胰島素發揮作用降低血糖。若服藥後遲遲未進食，血糖驟降可能導致冒冷汗、昏迷。',
    practicalTip: '務必在「確認餐點已經上桌、準備開動」前後依醫囑使用；若忘記吃該餐則不可硬吃藥。',
    keywords: ['糖尿病', '血糖', '胰島素', '低血糖', '飯前'],
  },
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    category: '副作用與生活作息',
    question: '第一代抗過敏／抗組織胺類藥物，通常建議在什麼時候服用比較合適？',
    options: [
      { id: 'a', label: '早上起床後', isCorrect: false },
      { id: 'b', label: '晚上或睡前', isCorrect: true },
    ],
    explanation:
      '第一代抗組織胺容易造成嗜睡與頭暈，改在晚上服用可減少影響白天專注力與交通安全；長輩若長期使用也須留意口乾、排尿困難與跌倒風險，白天控制過敏可與醫師或藥師討論較不易嗜睡的第二代品項。',
  },
  {
    id: 'q2',
    category: '血糖安全關鍵',
    question: '餐前速效／短效胰島素（或促泌型降血糖藥）應該在什麼時候使用最適當？',
    options: [
      { id: 'a', label: '飯前 1 小時', isCorrect: false },
      { id: 'b', label: '飯前 30 分鐘內（確認有食物可吃）', isCorrect: true },
      { id: 'c', label: '飯後 30 分鐘', isCorrect: false },
      { id: 'd', label: '晚上睡前', isCorrect: false },
    ],
    explanation:
      '依藥品種類不同，速效胰島素多在餐前 0–15 分鐘內施打，短效人類胰島素與多數促泌型口服降血糖藥則多在餐前 30 分鐘內使用。核心原則是「確認餐點已備妥再使用」，若該餐未進食切勿硬吃或硬打，以防嚴重低血糖。',
  },
  {
    id: 'q3',
    category: '睡眠品質維護',
    question: '用來消水腫或控制血壓的利尿劑，通常建議在什麼時候服用？',
    options: [
      { id: 'a', label: '早上或白天', isCorrect: true },
      { id: 'b', label: '晚上睡前', isCorrect: false },
    ],
    explanation:
      '利尿劑會增加排尿頻率，白天服用（若一天兩次，第二次盡量在下午 4 點前）可避免半夜頻頻如廁，也能降低長輩夜間摸黑起身跌倒的風險。',
  },
  {
    id: 'q4',
    category: '人體生理時鐘',
    question: '預防日間心絞痛的長效型保心藥物（如長效硝酸鹽類），多數情況下建議在哪個時段使用？',
    options: [
      { id: 'a', label: '早上服用', isCorrect: true },
      { id: 'b', label: '晚上服用', isCorrect: false },
    ],
    explanation:
      '清晨醒來後交感神經活化、活動量增加，是心絞痛較易發作的時段；長效硝酸鹽類通常安排於早晨服用，白天提供保護並於夜間保留無藥期以避免產生耐藥性。若屬夜間好發或醫師特別調整，仍請依醫囑為準。',
  },
  {
    id: 'q5',
    category: '吞嚥與姿勢安全',
    question: '長輩服用骨質疏鬆的雙磷酸鹽藥物時，為什麼通常建議早上空腹服用且維持直立姿勢？',
    options: [
      { id: 'a', label: '幫助藥品快速通過食道，避免灼傷黏膜', isCorrect: true },
      { id: 'b', label: '因為雙磷酸鹽會讓人白天特別有精神', isCorrect: false },
      { id: 'c', label: '早上吃才不會跟午餐的維生素 C 衝突', isCorrect: false },
    ],
    explanation:
      '雙磷酸鹽類對食道黏膜具刺激性且極易受食物影響吸收，建議早上空腹配一大杯白開水整顆吞服，並保持直立至少 30 分鐘（部分月服劑型須 60 分鐘），期間不要躺床，也先不進食、不喝牛奶或咖啡。',
  },
  {
    id: 'q6',
    category: '止痛藥劑量紅線',
    question: '一般健康成人（體重 50 公斤以上）服用市售常見 500 mg／錠的普拿疼（Acetaminophen），24 小時內最高不應超過幾錠？',
    options: [
      { id: 'a', label: '4 錠（2,000 mg）', isCorrect: false },
      { id: 'b', label: '8 錠（4,000 mg）', isCorrect: true },
      { id: 'c', label: '12 錠（6,000 mg）', isCorrect: false },
    ],
    explanation:
      '健康成人 24 小時上限為 4,000 mg（8 錠），但日常自我服藥多建議保守控制在 3,000 mg（6 錠）以內，且須合併計算複方感冒藥含量。若有肝病、規律飲酒或體重低於 50 公斤，安全上限會更低，務必先諮詢醫師或藥師且不可配酒。',
  },
];

export const WOUND_SUPPLIES: WoundSupplyItem[] = [
  { id: 'saline', name: '無菌生理食鹽水', purpose: '沖洗傷口污垢的主力，溫和不傷新生細胞；一般小擦傷緊急時也可用乾淨流動飲用水沖洗' },
  { id: 'swabs', name: '無菌棉棒（多支）', purpose: '以單支單次原則清除傷口分泌物，絕不重複來回擦拭' },
  { id: 'gauze', name: '無菌紗布／不沾黏敷料', purpose: '覆蓋保護傷口與吸收滲出液；建議搭配薄層純凡士林、醫囑藥膏或不沾黏傷口墊避免乾黏' },
  { id: 'tape', name: '透氣紙膠帶', purpose: '固定外層敷料，黏貼服貼且較不易撕傷周圍皮膚' },
  { id: 'gloves', name: '乾淨手套', purpose: '保護換藥者與傷口，避免手部細菌交互感染' },
  { id: 'mask', name: '口罩', purpose: '換藥講話或呼吸時避免飛沫落入開放性傷口' },
  { id: 'bandage', name: '彈性繃帶（視需要）', purpose: '關節處或大面積敷料加強固定使用' },
  { id: 'trash', name: '垃圾袋', purpose: '即時集中丟棄使用過的棉棒與舊敷料，維持操作區潔淨' },
];

export const WOUND_STEPS: WoundStepItem[] = [
  {
    stepNumber: '01',
    title: '備齊耗材與洗手防護',
    summary: '先洗淨雙手、備齊所有無菌耗材並戴上口罩與手套，避免換藥中途手忙腳亂。',
    detail: '傷口照護前將生理食鹽水、乾淨棉棒、無菌紗布（或保濕不沾黏敷料／純凡士林）、紙膠帶與垃圾袋就位，減少接觸污染源。',
    caution: '並不是每個傷口都需要藥水！一般乾淨小擦傷做好沖洗清潔與保濕覆蓋即可。',
    imageSrc: pub('images/wound/supplies.webp'),
    imageAlt: '傷口照護前需要準備的生理食鹽水、棉棒、紗布與紙膠帶',
    imageCaption: 'Fig. 1 — 換藥前備齊生理食鹽水、無菌棉棒、紗布與紙膠帶。',
  },
  {
    stepNumber: '02',
    title: '充分沖洗與單向螺旋清潔',
    summary: '先沖洗明顯泥沙，再以棉棒由傷口正中央向外螺旋推開髒污。',
    detail:
      '實證顯示，一般居家乾淨小擦傷用無菌生理食鹽水或乾淨流動飲用水充分沖洗，預防感染效果相當；先將泥沙沖淨，再以棉棒搭配生理食鹽水溫和帶走殘留分泌物。',
    caution: '千萬不可將用過的棉棒再次擦回傷口，否則會把剛推出的髒污與細菌再帶回中央。',
    imageSrc: pub('images/wound/swab-technique.webp'),
    imageAlt: '傷口由內向外螺旋或單向擦拭方法示意圖',
    imageCaption: 'Fig. 2 — 由傷口正中央向外旋轉推出髒污，或採單向不回頭擦拭。',
  },
  {
    stepNumber: '03',
    title: '捏邊拿取敷料，維持溫和濕潤癒合',
    summary: '打開無菌敷料包裝後，僅輕捏四個邊緣覆蓋傷口，切勿觸碰中央。',
    detail:
      '現代傷口照護實證強調「濕潤癒合」：清潔後可薄擦一層純凡士林或醫囑藥膏，或使用不沾黏傷口墊、水膠體敷料（人工皮，限乾淨淺層小傷口）再覆蓋外層紗布。若僅以生理食鹽水浸濕紗布覆蓋，紗布變乾後容易黏住傷口。',
    caution: '手指切勿碰觸貼在傷口上的紗布中央；下次換藥若發現紗布沾黏，請先以生理食鹽水徹底浸濕軟化再揭開，切勿硬撕傷及新生組織。',
    imageSrc: pub('images/wound/gauze-handling.webp'),
    imageAlt: '正確捏著紗布邊緣覆蓋傷口的拿取方式示意圖',
    imageCaption: 'Fig. 3 — 捏住紗布邊緣（紅圈處）覆蓋傷口，預防接觸感染。',
  },
  {
    stepNumber: '04',
    title: '平順貼紮固定，依敷料與滲液決定換藥頻率',
    summary: '以透氣紙膠帶將外層敷料平順固定，避免過度頻繁撕拉傷口。',
    detail:
      '一般傳統紗布約每天更換一次（或滲濕、髒污時提前更換）；若使用人工皮等保濕敷料，在未滲漏且無感染徵象下可維持 2–3 天再換。頻繁乾撕反而容易扯傷新生表皮、拖慢癒合。',
    caution: '糖尿病患者（特別是足部／下肢傷口）、深部或生鏽穿刺傷（須評估破傷風）、動物咬傷、燒燙傷，或出現紅腫熱痛化膿與發燒，請勿自行處理，應儘速就醫。',
    imageSrc: pub('images/wound/bandaging.webp'),
    imageAlt: '使用紙膠帶平順固定傷口紗布的方式',
    imageCaption: 'Fig. 4 — 外層敷料平順黏貼固定；若滲濕或髒污再提前更換。',
  },
];

export const WARFARIN_GUIDE = {
  brandName: 'COFARIN 5 mg（可化凝錠）',
  appearance: '粉橘色圓形錠，刻字標記 G P // 183 5',
  indication: '抗凝血劑，用於預防與治療靜脈栓塞、肺栓塞及手術引起的血栓。',
  dosingNote: '初劑量通常每日 2–5 mg，維持劑量約每日 2–10 mg，須定期抽血追蹤 INR 數值由醫師調整。',
  pregnancyNote: '孕婦分級 X 級（懷孕及計畫懷孕者禁用）；哺乳期婦女在醫師評估下可使用。',
  reduceEffectFoods: [
    '富含維生素 K 的深綠葉蔬菜（青花椰菜、芽甘藍、芥藍菜、菠菜、萵苣）',
    '動物肝臟（牛肝、豬肝）',
    '綠茶',
    '輔酶 Q10（CoQ10）',
  ],
  increaseEffectFoods: [
    '木瓜酵素',
    '人參、當歸等活血中草藥',
    '大蒜精及銀杏製劑',
    '部分抗生素（就醫務必主動告知正在服用抗凝血劑）',
  ],
  missedDoseRules: [
    { window: '12 小時內想到', action: '請儘快補服當天劑量。' },
    { window: '超過 12 小時才想到', action: '略過該次，切勿服用雙倍劑量。' },
    { window: '隔天才想起', action: '僅服用當天原定劑量，切勿補吃兩天份，以免增加出血風險。' },
    { window: '連續漏服 2 天以上', action: '請立即聯繫醫師或回診評估。' },
  ],
  routineReportSymptoms: ['皮疹或皮膚搔癢', '頭暈、疲倦或畏寒感', '腸胃不適', '手腳麻木或刺痛', '掉髮'],
  emergencyRedFlags: [
    '異常出血（血便、黑便、血尿、咳血、經血量異常過多、牙齦出血、割傷久壓不止血）',
    '眼睛、嘴唇或喉頭水腫、呼吸困難',
    '持續發燒、劇烈噁心、嘔吐或腹瀉',
    '突發嚴重頭痛或不明原因大片瘀青',
  ],
};

export const HANDOUT_ARCHIVE: HandoutItem[] = [
  {
    id: 'when',
    title: '你的藥品服用時間正確嗎？',
    subtitle: '24 小時生理時鐘用藥圖表（晨間／晚間／餐前 30 分鐘）',
    author: '衛教手札整理',
    category: '時間用藥衛教單張',
    pdfPath: pub('handouts/medication-timing.pdf'),
  },
  {
    id: 'dose',
    title: '藥物吃多少才剛好？',
    subtitle: '止痛藥安全劑量原則與誤服過量緊急處置五步驟',
    author: '衛教手札整理',
    category: '用藥劑量安全單張',
    pdfPath: pub('handouts/safe-dosing.pdf'),
  },
  {
    id: 'anticoag',
    title: '使用抗凝血藥物（Warfarin）注意事項',
    subtitle: '可化凝錠外觀辨識、飲食交互作用與 12 小時漏服規則',
    author: '實習衛教團隊整理',
    category: '高警訊藥品單張',
    pdfPath: pub('handouts/anticoagulation-warfarin.pdf'),
  },
];

export const COMMUNITY_PHARMACY_GALLERY: GallerySlide[] = [
  {
    src: pub('images/pharmacy/interior-1f.webp'),
    alt: '模擬社區藥局一樓陳設照片',
    caption: '藥局 1F 調劑與社區衛教空間陳設',
    area: '一樓藥事服務區',
  },
  {
    src: pub('images/pharmacy/tearoom-interior.webp'),
    alt: '藥局二樓眷村特色茶室內部',
    caption: '二樓眷村特色茶室：結合茶藝與長輩健康追蹤交流',
    area: '二樓社區茶室',
  },
  {
    src: pub('images/pharmacy/tearoom-exterior.webp'),
    alt: '藥局二樓茶室外觀',
    caption: '二樓茶室空間外觀',
    area: '二樓交流空間',
  },
  {
    src: pub('images/pharmacy/classroom.webp'),
    alt: '藥局二樓衛教上課教室外觀',
    caption: '二樓社區衛教課程與講座教室',
    area: '二樓衛教教室',
  },
  {
    src: pub('images/pharmacy/community-street.webp'),
    alt: '高雄市左營區果貿社區街景',
    caption: '計畫設點背景：高雄市左營區果貿社區',
    area: '在地社區脈絡',
  },
  {
    src: pub('images/pharmacy/community-center.webp'),
    alt: '果貿社區活動中心外觀',
    caption: '鄰近果貿社區活動中心，串聯 C 級巷弄長照據點構想',
    area: '長照據點鄰里',
  },
];

export const REFERENCES: string[] = [
  'Kaur, G., et al. (2016). Timing of administration: for commonly-prescribed medicines in Australia. Pharmaceutics, 8(2), 13.',
  'Awad, K., & Banach, M. (2018). The optimal time of day for statin administration: a review of current evidence. Current Opinion in Lipidology, 29(4), 340–345.',
  'Hermida, R. C., et al. (2020). Bedtime hypertension treatment improves cardiovascular risk reduction: the Hygia Chronotherapy Trial. European Heart Journal, 41(48), 4565–4576.',
  'Leslie, S. W., et al. (2018). Nocturia. StatPearls Publishing.',
  'ISMP (2011). Guidelines for Timely Administration of Scheduled Medications (Acute).',
  'Willich, S. N., et al. (1989). Increased morning incidence of myocardial infarction in the ISAM Study: absence with prior beta-adrenergic blockade. Circulation, 80(4), 853–858.',
  'Wirz-Justice, A. (2008). Diurnal variation of depressive symptoms. Dialogues in Clinical Neuroscience, 10(3), 337.',
  'Waghray, A., et al. (2019). Optimal omeprazole dosing and symptom control: a randomized controlled trial (OSCAR trial). Digestive Diseases and Sciences, 64(1), 158–166.',
  '中華民國藥師公會全國聯合會（2010）。《就是藥健康：你不可不知的正確用藥常識》。',
  'Chyka, P. A., et al. (2007). Salicylate poisoning: an evidence-based consensus guideline for out-of-hospital management. Clinical Toxicology, 45(2), 95–131.',
  'Marcinowska-Suchowierska, E., et al. (2018). Vitamin D toxicity – a clinical perspective. Frontiers in Endocrinology, 9, 550.',
  '社團法人台灣急診醫學會（2017）。《急性中毒救命術 AILS》（第三版）。金名圖書有限公司。',
  'Evans, J., Richards, J. R., & Battisti, A. S. (2020). Caffeine. In StatPearls. StatPearls Publishing.',
];
