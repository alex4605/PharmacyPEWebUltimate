import { useEffect, useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  className?: string;
}

export function PWAInstallButton({ className = '' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    if (!showGuide) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowGuide(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [showGuide]);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-[#14533C] bg-white border border-[#14533C]/35 rounded-lg hover:bg-[#EDF5F1] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${className}`}
      >
        <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
        <span>安裝到平板／手機離線用</span>
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowGuide(true)}
        className={`min-h-[44px] inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-medium text-[#161B19] bg-white border border-[#E6E4DE] rounded-lg hover:border-[#14533C] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${className}`}
      >
        {isIOS ? (
          <Share className="w-4 h-4 shrink-0 text-[#14533C]" aria-hidden="true" />
        ) : (
          <Download className="w-4 h-4 shrink-0 text-[#14533C]" aria-hidden="true" />
        )}
        <span>{isIOS ? 'iPad／iPhone 加入主畫面' : '離線安裝說明'}</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#161B19]/60 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-guide-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowGuide(false);
          }}
        >
          <div className="w-full max-w-md bg-white border border-[#E6E4DE] rounded-xl p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <p className="text-xs font-medium text-[#14533C] mb-1">
                  離線衛教平板設定 · PWA
                </p>
                <h3
                  id="pwa-install-guide-title"
                  className="font-serif text-xl font-semibold text-[#161B19]"
                >
                  把「藥學衛教手札」加入主畫面
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="關閉安裝說明"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#525C58] hover:text-[#161B19] hover:bg-[#F3F2EE] rounded-lg transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {isIOS ? (
              <ol className="space-y-3 text-sm text-[#2D3532] leading-relaxed mb-5">
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-xs font-semibold text-[#14533C] mt-0.5 shrink-0">
                    01
                  </span>
                  <span>
                    在 Safari 工具列點擊「<strong className="font-semibold text-[#161B19]">分享</strong>」按鈕（向上箭頭的方框圖示）。
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-xs font-semibold text-[#14533C] mt-0.5 shrink-0">
                    02
                  </span>
                  <span>
                    往下滑動選單，點選「<strong className="font-semibold text-[#161B19]">加入主畫面</strong>」並按下右上角「新增」。
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-xs font-semibold text-[#14533C] mt-0.5 shrink-0">
                    03
                  </span>
                  <span>
                    從主畫面開啟即可全螢幕運作；在櫃檯使用時，搭配 iPad「引導使用模式」就能鎖定單一畫面給民眾體驗。
                  </span>
                </li>
              </ol>
            ) : (
              <ol className="space-y-3 text-sm text-[#2D3532] leading-relaxed mb-5">
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-xs font-semibold text-[#14533C] mt-0.5 shrink-0">
                    01
                  </span>
                  <span>
                    在 Chrome 或 Edge 網址列右側點擊「<strong className="font-semibold text-[#161B19]">安裝應用程式</strong>」圖示（或選單中的「新增至主畫面」）。
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-xs font-semibold text-[#14533C] mt-0.5 shrink-0">
                    02
                  </span>
                  <span>
                    安裝後會自動快取頁面、衛教圖片、PDF 單張與兩款互動模擬，活動現場即使沒有網路也能離線開啟。
                  </span>
                </li>
              </ol>
            )}

            <p className="text-xs text-[#525C58] pt-3.5 border-t border-[#E6E4DE] leading-relaxed mb-4">
              小提醒：嵌入式 YouTube 影片與 Google 地圖仍須連線載入，其餘用藥速查、傷口圖解、測驗與兩款遊戲皆支援離線使用。
            </p>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="w-full min-h-[46px] px-4 py-2.5 text-sm font-medium bg-[#14533C] text-white rounded-lg hover:bg-[#0F3F2D] transition-colors cursor-pointer"
            >
              我知道了
            </button>
          </div>
        </div>
      )}
    </>
  );
}
