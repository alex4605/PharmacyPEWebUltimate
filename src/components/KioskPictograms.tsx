import type { EndocrinologyTabId } from '../data/endocrinologyContent';

interface PictogramProps {
  className?: string;
}

/** 01 低血糖急救：血糖液滴（<70）與速效方糖 */
function HypoglycemiaPictogram({ className = 'w-12 h-12' }: PictogramProps) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <rect width="48" height="48" rx="12" fill="#FEF2F2" />
      {/* 血滴 */}
      <path
        d="M17.5 11C17.5 11 10.5 19.6 10.5 25.2C10.5 29.1 13.6 32.2 17.5 32.2C21.4 32.2 24.5 29.1 24.5 25.2C24.5 19.6 17.5 11 17.5 11Z"
        fill="#FEE2E2"
        stroke="#991B1B"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* 下降箭頭 */}
      <path
        d="M17.5 20.5V27.5M14.5 25L17.5 28L20.5 25"
        stroke="#991B1B"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* 速效方糖 */}
      <rect
        x="26.5"
        y="22.5"
        width="12.5"
        height="12.5"
        rx="2.8"
        fill="#FFFFFF"
        stroke="#14533C"
        strokeWidth="2.2"
      />
      <path
        d="M32.75 26V31.5M30 28.75H35.5"
        stroke="#14533C"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** 02 甲狀腺素吃法：清晨太陽＋單顆藥錠＋白開水 */
function ThyroidPictogram({ className = 'w-12 h-12' }: PictogramProps) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <rect width="48" height="48" rx="12" fill="#FEF9EC" />
      {/* 晨起太陽 */}
      <circle cx="17" cy="17" r="4.5" fill="#FDE68A" stroke="#92400E" strokeWidth="2" />
      <path
        d="M17 9.5V10.8M17 23.2V24.5M9.5 17H10.8M23.2 17H24.5M11.8 11.8L12.7 12.7M21.3 21.3L22.2 22.2M22.2 11.8L21.3 12.7M12.7 21.3L11.8 22.2"
        stroke="#92400E"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      {/* 白開水杯 */}
      <path
        d="M27.5 16H37.5L36.2 34.5C36.1 35.6 35.2 36.5 34.1 36.5H30.9C29.8 36.5 28.9 35.6 28.8 34.5L27.5 16Z"
        fill="#FFFFFF"
        stroke="#14533C"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M28.4 25.5C30.2 24.4 31.8 26.6 33.6 25.5C34.8 24.8 35.7 25 36.6 25.5L36.1 34.2C36 35 35.4 35.5 34.6 35.5H30.4C29.6 35.5 29 35 28.9 34.2L28.4 25.5Z"
        fill="#D5E7DF"
      />
      {/* 單顆小藥錠 */}
      <circle cx="16.5" cy="31.5" r="5" fill="#FFFFFF" stroke="#14533C" strokeWidth="2.2" />
      <path d="M13.3 31.5H19.7" stroke="#14533C" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

/** 03 注射筆衛教：注射筆＋冷藏雪花 */
function InsulinPenPictogram({ className = 'w-12 h-12' }: PictogramProps) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <rect width="48" height="48" rx="12" fill="#EDF5F1" />
      {/* 注射筆（斜向） */}
      <path
        d="M15.5 32.5L29.5 18.5L33.5 22.5L19.5 36.5L14.5 37.5L15.5 32.5Z"
        fill="#FFFFFF"
        stroke="#14533C"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M28 17L31.5 13.5L35.5 17.5L32 21M33.5 15.5L36 13M14.5 37.5L11.5 40.5"
        stroke="#14533C"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* 刻度 */}
      <path
        d="M21 27L23.5 29.5M24.5 23.5L27 26"
        stroke="#14533C"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      {/* 冷藏雪花小圖示 */}
      <path
        d="M15 11.5V19.5M11.5 13.5L18.5 17.5M18.5 13.5L11.5 17.5"
        stroke="#0F766E"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** 04 糖尿病足檢核：雙足輪廓＋檢視放大鏡 */
function DiabeticFootPictogram({ className = 'w-12 h-12' }: PictogramProps) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <rect width="48" height="48" rx="12" fill="#EDF5F1" />
      {/* 足底輪廓 */}
      <path
        d="M16 18.5C13.5 18.5 12 20.8 12.2 23.8C12.4 26.8 13.8 29.2 13.8 32.2C13.8 35.1 15.4 37.2 17.8 37.2C20.2 37.2 21.8 35.3 21.8 32.5C21.8 29.6 22.8 27.6 23.2 24.4C23.6 20.7 20.2 18.5 16 18.5Z"
        fill="#FFFFFF"
        stroke="#14533C"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* 腳趾 */}
      <circle cx="13" cy="14.5" r="1.7" fill="#14533C" />
      <circle cx="16.8" cy="13.2" r="1.8" fill="#14533C" />
      <circle cx="20.6" cy="14.2" r="1.5" fill="#14533C" />
      {/* 檢視放大鏡 */}
      <circle cx="31.5" cy="23.5" r="6" fill="#FFFFFF" stroke="#92400E" strokeWidth="2.2" />
      <path
        d="M35.8 27.8L39.5 31.5"
        stroke="#92400E"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M29.2 23.5L30.8 25.1L34 21.9"
        stroke="#14533C"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** 05 抽血回診須知：採血試管＋禁食時鐘 */
function LabPrepPictogram({ className = 'w-12 h-12' }: PictogramProps) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <rect width="48" height="48" rx="12" fill="#FEF2F2" />
      {/* 試管 */}
      <path
        d="M14.5 12H23.5M16 12V31.5C16 33.4 17.3 35 19 35C20.7 35 22 33.4 22 31.5V12"
        fill="#FFFFFF"
        stroke="#14533C"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16.8 23.5H21.2V31.3C21.2 32.7 20.2 33.8 19 33.8C17.8 33.8 16.8 32.7 16.8 31.3V23.5Z"
        fill="#FCA5A5"
      />
      {/* 8小時禁食時鐘 */}
      <circle cx="32" cy="26.5" r="7.5" fill="#FFFFFF" stroke="#991B1B" strokeWidth="2.2" />
      <path
        d="M32 22.5V26.5L35 28.2"
        stroke="#991B1B"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** 06 口服降糖藥：雙色膠囊＋餐碗 */
function OralDmPictogram({ className = 'w-12 h-12' }: PictogramProps) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <rect width="48" height="48" rx="12" fill="#EDF5F1" />
      {/* 餐碗 */}
      <path
        d="M11 26.5H29C29 31.5 25 35.5 20 35.5C15 35.5 11 31.5 11 26.5Z"
        fill="#FFFFFF"
        stroke="#14533C"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M16 35.5H24M16.5 21.5C16.5 19.8 18 19.5 18 18M21.5 21.5C21.5 19.8 23 19.5 23 18"
        stroke="#14533C"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* 膠囊藥錠 */}
      <rect
        x="26"
        y="12"
        width="13"
        height="7.5"
        rx="3.75"
        transform="rotate(-30 26 12)"
        fill="#FFFFFF"
        stroke="#92400E"
        strokeWidth="2.1"
      />
      <path
        d="M31.6 13.1L35.3 19.6"
        stroke="#92400E"
        strokeWidth="2.1"
      />
    </svg>
  );
}

/** 社區藥局遊戲小圖示：藥排＋確認打勾 */
export function PharmacyGamePictogram({ className = 'w-11 h-11' }: PictogramProps) {
  return (
    <svg viewBox="0 0 44 44" fill="none" className={className} aria-hidden="true">
      <rect width="44" height="44" rx="11" fill="rgba(255,255,255,0.14)" />
      {/* 藥排外框 */}
      <rect
        x="10"
        y="10"
        width="20"
        height="24"
        rx="4"
        fill="rgba(255,255,255,0.12)"
        stroke="#FFFFFF"
        strokeWidth="2"
      />
      {/* 藥丸顆粒 */}
      <circle cx="16" cy="16.5" r="2.2" fill="#FFFFFF" />
      <circle cx="24" cy="16.5" r="2.2" fill="#FFFFFF" />
      <circle cx="16" cy="23.5" r="2.2" fill="#FFFFFF" />
      <circle cx="24" cy="23.5" r="2.2" fill="#FFFFFF" />
      <circle cx="16" cy="30" r="1.8" fill="rgba(255,255,255,0.65)" />
      {/* 核對勾選章 */}
      <circle cx="31.5" cy="30.5" r="6.5" fill="#FDE68A" />
      <path
        d="M28.5 30.5L30.6 32.6L34.6 28.4"
        stroke="#14533C"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** 119 派遣模擬器小圖示：緊急話筒＋心電脈搏 */
export function DispatchGamePictogram({ className = 'w-11 h-11' }: PictogramProps) {
  return (
    <svg viewBox="0 0 44 44" fill="none" className={className} aria-hidden="true">
      <rect width="44" height="44" rx="11" fill="#FEF2F2" />
      {/* 話筒與定位圈 */}
      <path
        d="M14.8 12.5H18.4L20.1 17.2L17.6 18.8C18.8 21.3 20.7 23.2 23.2 24.4L24.8 21.9L29.5 23.6V27.2C29.5 28.5 28.4 29.5 27.1 29.4C18.9 28.8 12.6 22.5 12 14.3C11.9 13 13 12.5 14.8 12.5Z"
        fill="#FFFFFF"
        stroke="#991B1B"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      {/* 脈搏波 */}
      <path
        d="M23.5 14.5H26.5L28 11.5L30.2 17.5L32 14.5H34.5"
        stroke="#14533C"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function EndoTopicPictogram({
  tabId,
  className = 'w-12 h-12',
}: {
  tabId: EndocrinologyTabId;
  className?: string;
}) {
  switch (tabId) {
    case 'hypoglycemia':
      return <HypoglycemiaPictogram className={className} />;
    case 'thyroid':
      return <ThyroidPictogram className={className} />;
    case 'insulin':
      return <InsulinPenPictogram className={className} />;
    case 'diabetic-foot':
      return <DiabeticFootPictogram className={className} />;
    case 'lab-prep':
      return <LabPrepPictogram className={className} />;
    case 'oral-dm':
      return <OralDmPictogram className={className} />;
  }
}
