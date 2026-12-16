export type EmsArticleKind = 'case' | 'review';

export interface EmsMetricComparison {
  label: string;
  betterValue: number;
  worseValue: number;
  unit: string;
  note: string;
}

export interface EmsContentBlock {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
  vitalRows?: { label: string; value: string }[];
  metricsComparison?: EmsMetricComparison[];
}

export interface EmsArticle {
  id: string;
  kind: EmsArticleKind;
  kindLabel: string;
  topicTag: string;
  difficulty: 3 | 4;
  difficultyText: string;
  difficultyNote: string;
  title: string;
  subtitle: string;
  summary: string;
  blocks: EmsContentBlock[];
  clinicalPearls: string[];
  references: string[];
}

export const EMS_ARTICLES: EmsArticle[] = [
  {
    id: 'nsaid-gi-bleed',
    kind: 'case',
    kindLabel: '現場案例',
    topicTag: '用藥安全 × 到院前評估',
    difficulty: 3,
    difficultyText: '★★★☆☆',
    difficultyNote: '內文頻繁提及藥品機轉，一般讀者可重點看文末臨床錦囊。',
    title: '看似平靜的消化道出血性休克：乙型阻斷劑與 NSAIDs 止痛藥',
    subtitle: '為什麼已經吐血、血壓驟降，心跳卻仍維持在每分鐘 70 下左右？',
    summary:
      '一名 30 多歲女性服用家人給的不明消炎止痛藥後出現黑便與咖啡色嘔吐物，到院血壓偏低卻沒有典型的心跳加速——抽絲剝繭後發現是乙型阻斷劑掩蓋了休克的代償徵象。',
    blocks: [
      {
        heading: '派遣與第一印象（經去識別化）',
        paragraphs: [
          '緊急救護派遣為民宅急病吐血案件，時間為晴朗早晨。進入住宅現場可見地面留有深黑／咖啡色嘔吐物（約兩飯碗量）。患者為 30 多歲女性，面色與唇色蒼白、無發汗。',
        ],
      },
      {
        heading: '病史、用藥史與現場評估',
        bullets: [
          '現病史：近日感冒數日並伴隨腰痛，當天清晨如廁時短暫昏厥失意識（家屬目擊極短暫抽搐）；前一天已持續解黑便，近日曾有上腹痛、進食後稍緩解之情形，近期有國際航線旅遊史，無過敏與飲酒史。',
          '關鍵用藥史：有服用家人給予的不明感冒消炎止痛藥；平時規則服用甲狀腺亢進藥物及一種「減慢心跳的藥物」，未使用抗凝血劑。',
          '二度評估與檢傷：皮膚彈性不佳（推測脫水）、車上手動血壓計聽不到血流聲且未見指針明顯跳動（脈壓差偏小）、橈動脈難以觸及，但血氧正常。急診檢傷生命徵象為血壓 88/67 mmHg、心跳 73 次／分，確認低血壓後即改採頭低腳高姿勢。',
        ],
      },
      {
        heading: '急診追蹤與最終診斷',
        vitalRows: [
          { label: '急診追蹤生命徵象', value: '體溫正常 · 心跳 68 / min · 血壓 88/49 mmHg' },
          { label: '理學與抽血檢查', value: '眼瞼蒼白、皮膚乾燥脫水；小球性貧血' },
          {
            label: '最終診斷',
            value: '消化道潰瘍出血（胃鏡見血管外露，Forrest Class IIa），高度懷疑與 NSAIDs 相關；住院治療數日後順利出院',
          },
        ],
      },
      {
        heading: '藥學與救護議題討論',
        paragraphs: [
          '民眾口中常說的「減慢心跳的藥」，多半指的是乙型阻斷劑（Beta Blocker），常見於心臟病、高血壓、甲狀腺亢進或焦慮症控制。它會阻斷部分交感神經作用，因此即使身體已經歷數日消化道出血、血壓掉到 80 多，心跳依然被壓在 68–73 次／分，外觀看起來相對平靜，使休克的早期代償徵象被「偽裝」起來。',
          '另一方面，大眾常聽說「止痛藥傷胃」，主要指向非類固醇類消炎止痛藥（NSAIDs）。除了常見的消炎、退燒、止痛效果，NSAIDs 同時會削弱胃黏膜保護機制並影響血小板凝集功能（大家熟知的阿斯匹靈即屬同類衍伸用途），因此不適合隨意拿家人未標示清楚的止痛藥自行服用。',
        ],
      },
    ],
    clinicalPearls: [
      '服用乙型阻斷劑（Beta Blocker）的患者會鈍化休克代償反應，評估出血或休克時絕不能只看心跳是否過快。',
      '非類固醇消炎止痛藥（NSAIDs）兼具傷胃與影響凝血的雙重風險，出現上腹痛、黑便或咖啡色嘔吐物時應立刻停藥就醫。',
      '切勿隨意服用他人提供、來源或成分不明的止痛與感冒藥；就醫或叫救護車時主動說明平時慢性病用藥極為關鍵。',
    ],
    references: ['NAEMT Prehospital Trauma Life Support (PHTLS), 10th Edition.'],
  },
  {
    id: 'ohca-bvm-ventilation',
    kind: 'review',
    kindLabel: '期刊導讀',
    topicTag: 'OHCA 心肺復甦實證',
    difficulty: 3,
    difficultyText: '★★★☆☆',
    difficultyNote: '討論基礎救護通氣技術，包含部分臨床研究統計指標。',
    title: 'OHCA 救護中，甦醒球（BVM）不是有按就好',
    subtitle: '解讀 Circulation 2023 多中心研究：30:2 暫停壓胸時的兩口氣究竟差多少？',
    summary:
      '這篇收錄 1,976 名成人非創傷 OHCA 的北美研究證實，在建立進階呼吸道前，確實做到有效 BVM 肺部擴張的組別，出院時保留良好神經學功能的比例高出近五倍。',
    blocks: [
      {
        heading: '研究設計與分組方式',
        paragraphs: [
          '針對成人非創傷到院前心肺功能停止（OHCA）患者，在置入進階呼吸道（如 I-gel）前的 30:2 CPR 期間（平均約 9.8 ± 4.9 分鐘），研究團隊利用去顫電擊貼片的胸部電阻抗變化，客觀量化每次暫停壓胸時肺部是否真的有有效擴張。',
          '依暫停胸外按壓期間「成功通氣」的比例，將 1,976 名患者分為兩組：通氣較佳組（≥ 50% 暫停有成功通氣，中位數 12 次暫停中成功 12 次）與通氣不佳組（< 50%，中位數 12 次暫停僅成功 2 次）。',
        ],
      },
      {
        heading: '關鍵預後數據對照（皆達統計顯著 P < 0.0001）',
        metricsComparison: [
          {
            label: '到院前恢復自發性循環（ROSC）',
            betterValue: 40.7,
            worseValue: 25.2,
            unit: '%',
            note: '通氣較佳組顯著領先 15.5 個百分點',
          },
          {
            label: '存活至出院比例',
            betterValue: 13.5,
            worseValue: 4.1,
            unit: '%',
            note: '存活出院機會超過 3 倍',
          },
          {
            label: '出院時伴隨良好神經學功能',
            betterValue: 10.6,
            worseValue: 2.4,
            unit: '%',
            note: '能走著出院的機會將近 5 倍',
          },
        ],
      },
      {
        heading: '為什麼不能只靠「壓胸被動通氣」？',
        paragraphs: [
          '研究同時觀察到明確的「劑量反應關係」——在 CPR 暫停期間，成功有效通氣的次數越多，患者的存活率與良好神經學預後越高，每一次停下壓胸給氣都是關鍵的得分機會。',
          '論文指出，對一般目擊民眾推廣「叫叫壓電（Hands-only CPR）」在初期確實合理；但救護人員抵達現場往往已過數分鐘、體內儲氧已大量消耗，且單靠胸外按壓產生的被動潮氣量遠不足以克服解剖生理死腔，無法完成有效氣體交換。',
        ],
      },
    ],
    clinicalPearls: [
      '純熟且確實的 BVM 密合與通氣操作，相較草率按壓甦醒球，可帶來近 5 倍的良好神經學預後出院機會。',
      '即使救護車配有自動給氧機或進階呼吸道器材，運送過程中持續觀察胸部起伏與確認實際肺通氣品質，仍是提升救護成效的關鍵。',
    ],
    references: [
      'Idris, A. H., et al. (2023). Bag-valve-mask ventilation and survival from out-of-hospital cardiac arrest: a multicenter study. Circulation, 148(23), 1847–1856.',
    ],
  },
  {
    id: 'jvd-copdae-oxygen',
    kind: 'case',
    kindLabel: '現場案例',
    topicTag: '理學評估 × 呼吸衰竭決策',
    difficulty: 4,
    difficultyText: '★★★★☆',
    difficultyNote: '回顧理學徵象與臨床鑑別推理，適合醫療與救護背景進階閱讀。',
    title: '喘到意識不清：頸靜脈怒張（JVD）姿勢判讀與 COPD 給氧兩難',
    subtitle: '病史不明、血氧掉到 75% 時，該從低流量鼻導管慢慢調，還是直接上高濃度面罩？',
    summary:
      '一名年長男性因感冒數日後突發呼吸費力與意識不清，現場 SpO2 僅 75%、可見氣管牽拉徵與明顯頸靜脈怒張。透過實務案例探討半坐臥 JVD 判讀，以及台灣 COPD 指引與 AMLS 搶救原則的平衡。',
    blocks: [
      {
        heading: '現場印象與評估變化（經去識別化）',
        paragraphs: [
          '住宅急病呼吸喘案件。患者為年長男性，平躺於床上意識不清、呼吸費力；家屬表示近日感冒服診所抗生素，早晨尚能正常對談，過去病史僅提及攝護腺癌與長期吸菸史。',
        ],
        bullets: [
          '後送採半坐臥姿勢時評估：意識不清、有明顯痰音、血氧 75%、血壓 170/100 mmHg、心跳約 90 次／分，並觀察到氣管牽拉徵（Tracheal tugging）與明顯頸靜脈怒張（JVD）。',
          '使用非再呼吸型面罩（NRM 15 L/min）後抵急診檢傷：氣管牽拉徵消失，呼吸速率約 40 次／分，血氧回升至 95%，血壓 180/110 mmHg，救護車關閉警笛空檔聽診可聞及囉音（Crackle）。',
          '初步鑑別思考：由吸菸史推測可能併存 COPD，思考肺心病（Cor pulmonale）、交感神經急性肺水腫（SCAPE）、COPD 急性惡化（COPDAE），以及心衰竭、氣胸、心包填塞等可引起 JVD 之原因。',
        ],
      },
      {
        heading: '急診追蹤結果',
        vitalRows: [
          { label: '完整過病史補齊', value: '頭頸癌、攝護腺癌、COPD、支氣管擴張症、睡眠障礙、帕金森氏症' },
          { label: '急診理學與影像', value: 'GCS E1V1M1（3 分）、雙側粗糙呼吸音；胸部 X 光見右下肺葉肺炎' },
          {
            label: '動脈血氣體分析',
            value: 'pH 7.30 · pCO2 47 mmHg · pO2 65 mmHg · HCO3- 27 mmol/L（二氧化碳滯留）',
          },
          {
            label: '工作診斷',
            value: '右下肺葉社區型肺炎（不排除吸入性肺炎），合併 COPDAE 誘發敗血症與高碳酸血症',
          },
        ],
      },
      {
        heading: '議題討論一：頸靜脈（JVD）評估別忘了看姿勢',
        paragraphs: [
          '正常人完全平躺時頸靜脈本來就可能浮現，因此臨床討論的頸靜脈怒張通常是指在半坐臥姿勢（Semi-recumbent position）下評估，並須同時合併主訴與血壓判讀。',
          '半坐臥仍出現明顯 JVD，代表靜脈血回流心臟受阻而在頸靜脈「塞車」，常見於右心衰竭、張力性氣胸、心包填塞或體液過多；反之，若患者平躺時頸靜脈依然扁塌未浮現，則要警覺脫水或低血容積缺血。',
        ],
      },
      {
        heading: '議題討論二：疑似 COPD 卻嚴重低血氧，給氧怎麼拿捏？',
        paragraphs: [
          '標準教材與台灣肺阻塞臨床照護指引皆強調：COPD 患者給氧目標通常控制在 88–92%，並避免對沒有低血氧的病人過度給氧而影響換氣驅力。',
          '然而依據 NAEMT AMLS 實務但書，當病人已出現明顯呼吸衰竭徵候（呼吸極度費力、氣管牽拉、意識改變或 SpO2 逼近 80% 以下），且現場病史尚不確定時，「先解決危及生命的嚴重缺氧」必須是優先選項，穩定後再依血氧反應動態下調氧氣濃度。',
        ],
      },
    ],
    clinicalPearls: [
      '救護現場攜帶聽診器確實有用，但需留意警笛與車身震動容易掩蓋呼吸音，可在停等或關閉警笛的空檔快速確認。',
      'JVD 判讀必須結合半坐臥姿勢與血壓，異常怒張多指向右心回流受阻相關病程（右心衰竭、氣胸、心包填塞等）。',
      'COPD 平常給氧目標仍是 88–92% 階梯式調整，但面對呼吸衰竭與嚴重缺氧（如 SpO2 75%）時，積極搶救缺氧不可延遲。',
    ],
    references: [
      '台灣胸腔暨重症加護醫學會（2023）。《台灣肺阻塞臨床照護指引》。',
      'NAEMT Advanced Medical Life Support (AMLS), 4th Edition.',
      '內政部消防署（2025）。《救護技術員教科書》。',
    ],
  },
  {
    id: 'apneic-oxygenation',
    kind: 'review',
    kindLabel: '期刊導讀',
    topicTag: '困難呼吸道 × 呼吸生理',
    difficulty: 4,
    difficultyText: '★★★★☆',
    difficultyNote: '涉及呼吸生理氣體交換速率概念，適合進階學習參考。',
    title: '鼻導管（Nasal Cannula）的關鍵救援：淺談窒息式給氧',
    subtitle: '口咽部正需要緊急抽吸、無法罩住面罩時，如何用高流量鼻導管爭取救命氧合時間？',
    summary:
      '從一趟進食噎到導致口咽阻塞的困難呼吸道案件出發，解析為何在抽吸或插管前改用高流量鼻導管（15 L/min）能利用肺泡負壓效應維持被動氧合，並比較其與吹拂式給氧的差異。',
    blocks: [
      {
        heading: '現場情境：面罩擋住了抽吸空間',
        paragraphs: [
          '在一次困難呼吸道救護中，長者進食噎到、由外籍照護者施行哈姆立克法後仍失去意識。以喉頭鏡探查發現口咽部被粥狀食物部分阻擋，必須立刻進行抽吸。',
          '若按一般反射拿出非再呼吸型面罩（NRM）預充氧，面罩反而會完全擋住口腔抽吸路徑；此時資深高級救護技術員（TP）提出改以「鼻導管高流量給氧」進行窒息式給氧（Apneic Oxygenation）。',
        ],
      },
      {
        heading: '生理原理：肺部如何變成「微型吸塵器」？',
        paragraphs: [
          '即使患者暫時停止呼吸動作，肺泡與肺微血管之間的氣體交換仍在持續。氧氣自肺泡擴散進入血液的速率約為 250 mL/min，明顯快於二氧化碳從血液回到肺泡的速率（約 200 mL/min）。',
          '因為肺泡內氣體「移出比補進快」，肺泡總壓會自然產生微幅負壓，進而將上呼吸道的高濃度氧氣被動吸入肺部。若先以預充氧把肺泡內無法交換的氮氣置換為純氧，再透過鼻導管給予 15 L/min 氧氣維持鼻咽高氧環境，就能在不佔用口腔操作空間的前提下，延長安全無呼吸時間。',
        ],
      },
      {
        heading: '流量門檻、不良反應與吹拂式給氧比較',
        bullets: [
          '有效流量門檻：文獻指出須開至 10 L/min 以上（臨床常用 15 L/min）才能觀察到明確預充氧效益。',
          '鼻黏膜耐受限制：一般標準鼻導管給予高流量乾冷氧氣超過 10 分鐘，容易造成鼻腔不適或鼻黏膜出血（院內可改用加溫加濕高流量鼻導管 HFNC，但多數到院前救護車尚未配備）。',
          '與吹拂式給氧（Blow-by oxygen）比較：文獻顯示面罩距離口鼻約 5 cm 吹拂時，提供的實際氧氣濃度僅略高於一般室內空氣；在需要空出口腔抽吸的情境下，直接採高流量鼻導管進行窒息式給氧是更具實證基礎的策略。',
        ],
      },
    ],
    clinicalPearls: [
      '面對預期困難插管或急需口腔抽吸的患者，以標準鼻導管開至 15 L/min 施行窒息式給氧，是兼顧空間與氧合的合理輔助策略。',
      '窒息式給氧僅用於爭取時間，本身無法取代確切處置（徹底抽吸清除異物、建立呼吸道與有效通氣）。',
      '重要前提：患者上呼吸道不可完全密閉阻塞，氣體通道必須保有部分通暢，負壓吸入機制才能發揮作用。',
    ],
    references: [
      'Fayed, M., et al. (2023). Apneic oxygenation: a summarized review and stepwise approach. Cureus, 15(12).',
      'Hall, J. E., & Hall, M. E. Guyton and Hall Textbook of Medical Physiology, 14th Edition.',
      'Brainard, A., et al. (2015). A randomized trial on subject tolerance and the adverse effects associated with higher-versus lower-flow oxygen through a standard nasal cannula. Annals of Emergency Medicine, 65(4), 356–361.',
      'McQuade, D., Miller, M. R., & Hayes-Bradley, C. (2018). Addition of nasal cannula can either impair or enhance preoxygenation with a bag valve mask. Anesthesia & Analgesia, 126(4), 1214–1218.',
    ],
  },
];
