import { publicPath } from '../utils/publicPath';

export interface CounterConsultPoster {
  id: string;
  title: string;
  subtitle: string;
  cues: readonly [string, string];
  imageSrc: string;
  imageAlt: string;
}

/**
 * 櫃檯購買／諮詢時由藥師隨點即開的講解圖卡（不參與頂部自動輪播，僅在顧客詢問時點開展示）。
 */
export const COUNTER_CONSULT_POSTERS: readonly CounterConsultPoster[] = [
  {
    id: 'sterimar-nasal-spray',
    title: '海水洗鼻噴霧使用說明',
    subtitle: '日常型（藍）與鼻塞型（橘）差異、3 步驟操作與噴嘴清潔',
    cues: ['日常藍 / 鼻塞橘', '3 步驟 · 噴嘴清潔'],
    imageSrc: publicPath('assets/aistudio/_______________60219230.webp'),
    imageAlt:
      '海水洗鼻噴霧使用說明圖卡：日常型藍色款與鼻塞型橘色款比較、準備姿勢與噴灑清除 3 步驟及注意事項',
  },
];
