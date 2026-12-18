/* ============ 119 派遣模擬器：快捷提問設定（免辛苦打字，保留完整自由輸入） ============ */
import type { CaseId } from '../types/dispatch.ts';

export interface QuickPrompt {
  key: string;
  label: string;
  text: string;
  showAfterKey?: string;
  showWhenEvent?: string;
}

export const QUICK_PROMPTS: Readonly<Record<CaseId, readonly QuickPrompt[]>> = {
  c1: [
    { key: 'addr', label: '問地址', text: '請問現場的地址是？' },
    { key: 'floor', label: '受困樓層', text: '電梯現在卡在幾樓？' },
    { key: 'count', label: '受困人數', text: '裡面總共有幾個人？' },
    { key: 'injury', label: '有無傷病', text: '裡面有沒有人受傷或不舒服？' },
    { key: 'entrance', label: '大樓入口', text: '大樓的大門口開在哪一條路上？' },
    { key: 'manager', label: '按求救鈴', text: '請按電梯裡的緊急求救鈴通知管理員' },
    { key: 'calm', label: '勿自行扳門', text: '請待在裡面不要自己扳門，等消防隊過去' },
    {
      key: 'air',
      label: '安撫不會缺氧',
      text: '電梯不是密閉空間，有通風不會缺氧，請放心',
      showWhenEvent: 'e3',
    },
    {
      key: 'brace',
      label: '靠牆抓扶手',
      text: '請大家靠牆站穩、抓好扶手，不要跳動',
      showWhenEvent: 'e2',
    },
  ],
  c2: [
    { key: 'addr', label: '問地點', text: '請問車禍發生的地點在哪裡？' },
    {
      key: 'sign',
      label: '看路牌門牌',
      text: '你附近看得到路牌或門牌嗎？',
      showAfterKey: 'addr',
    },
    { key: 'count', label: '傷患人數', text: '現場有幾個人受傷？' },
    { key: 'trapped', label: '有無受困', text: '有沒有人被車子壓住或卡住？' },
    { key: 'conscious', label: '意識傷勢', text: '他們意識清楚嗎？哪裡受傷？' },
    { key: 'roadside', label: '移到路邊', text: '能自己走的人請先移到路邊避開車流' },
    { key: 'press', label: '加壓止血', text: '流血的地方請拿乾淨布直接加壓止血' },
    { key: 'hazard', label: '現場危害', text: '現場有沒有漏油或交通危險？' },
    {
      key: 'nosmoke',
      label: '熄菸遠離',
      text: '地上有漏油，請旁邊的人先把菸熄掉站遠一點',
      showAfterKey: 'hazard',
    },
    {
      key: 'blame',
      label: '先顧傷患',
      text: '請雙方先不要吵，先顧傷患，肇事責任交給警方處理',
      showWhenEvent: 'e4',
    },
  ],
  c3: [
    { key: 'addr', label: '問地址樓層', text: '請問現場的完整地址與幾樓？' },
    { key: 'conscious', label: '確認意識', text: '拍他肩膀叫他，有沒有反應？' },
    { key: 'breath', label: '確認呼吸', text: '他有沒有在呼吸？胸口有起伏嗎？' },
    {
      key: 'agonal',
      label: '呼吸正常嗎',
      text: '他的呼吸跟平常一樣正常規律嗎？',
      showAfterKey: 'breath',
    },
    { key: 'speaker', label: '請開擴音', text: '請先開擴音把手機放旁邊，空出雙手' },
    { key: 'cpr', label: '開始壓胸', text: '我現在線上教你做 CPR 壓胸' },
    {
      key: 'cprhow',
      label: '壓胸位置',
      text: '讓他平躺，雙手交疊壓在胸口中央，用力快速壓深 5 到 6 公分並讓胸口回彈',
      showAfterKey: 'cpr',
    },
    {
      key: 'keepgo',
      label: '繼續壓勿停',
      text: '沒關係，請繼續壓胸不要停下來！',
      showWhenEvent: 'e2',
    },
    { key: 'access', label: '請人先開門', text: '請家屬先下樓開大門並按住電梯接應救護車' },
    { key: 'aed', label: '詢問 AED', text: '請問大樓管理室或附近有 AED 嗎？請人去拿' },
    {
      key: 'aeduse',
      label: '指導用 AED',
      text: '打開 AED 電源，照語音指示貼上貼片',
      showWhenEvent: 'e3',
    },
  ],
};
