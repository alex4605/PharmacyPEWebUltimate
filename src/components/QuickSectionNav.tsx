import { useEffect, useState } from 'react';
import { ArrowUp, Compass, Tablet, Type, X } from 'lucide-react';

interface QuickSectionNavProps {
  isLargeText: boolean;
  onToggleFontScale: () => void;
  onOpenCounterKiosk: () => void;
}

const SECTION_ANCHORS = [
  { href: '#top', label: '候藥首頁' },
  { href: '#pharmacy-game', label: '互動衛教模擬' },
  { href: '#timing', label: '01 用藥時間速查' },
  { href: '#wound-care', label: '02 無痛傷口照護' },
  { href: '#safety', label: '03 劑量與衛教單張' },
  { href: '#hpv-sdm', label: '04 HPV 共享決策' },
  { href: '#archive-hub', label: '05 救護筆記與作品' },
];

export function QuickSectionNav({
  isLargeText,
  onToggleFontScale,
  onOpenCounterKiosk,
}: QuickSectionNavProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open]);

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2">
      {open && (
        <nav
          aria-label="快速章節跳轉"
          className="w-60 bg-white border border-[#E6E4DE] rounded-xl shadow-xl p-2.5"
        >
          <p className="px-2.5 pt-1 pb-2 text-xs font-medium text-[#525C58] border-b border-[#E6E4DE]">
            快速跳轉章節
          </p>
          <ul className="py-1.5 space-y-0.5">
            {SECTION_ANCHORS.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="min-h-[40px] px-2.5 py-2 flex items-center text-sm font-medium text-[#161B19] hover:bg-[#EDF5F1] hover:text-[#14533C] rounded-lg transition-colors"
                >
                  {item.label}
                </a>
              </li>
            ))}
          </ul>

          <div className="pt-2 mt-1 border-t border-[#E6E4DE] space-y-1">
            <button
              type="button"
              onClick={onToggleFontScale}
              aria-pressed={isLargeText}
              className="w-full min-h-[42px] px-2.5 py-2 flex items-center justify-between text-xs font-medium text-[#161B19] hover:bg-[#F3F2EE] rounded-lg transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <Type className="w-4 h-4 text-[#14533C]" aria-hidden="true" />
                <span>長輩大字模式</span>
              </span>
              <span className="font-mono text-[#14533C]">
                {isLargeText ? '開' : '關'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onOpenCounterKiosk();
              }}
              className="w-full min-h-[42px] px-2.5 py-2 flex items-center gap-2 text-xs font-medium text-[#14533C] hover:bg-[#EDF5F1] rounded-lg transition-colors cursor-pointer"
            >
              <Tablet className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>切換櫃檯候藥平板模式</span>
            </button>

            <a
              href="#top"
              onClick={() => setOpen(false)}
              className="w-full min-h-[40px] px-2.5 py-2 flex items-center gap-2 text-xs font-medium text-[#525C58] hover:bg-[#F3F2EE] hover:text-[#161B19] rounded-lg transition-colors"
            >
              <ArrowUp className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>回到頁面頂部</span>
            </a>
          </div>
        </nav>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={open ? '收合快速導覽' : '開啟快速導覽'}
        className="min-h-[46px] inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium bg-[#161B19] text-white rounded-xl shadow-lg hover:bg-[#14533C] transition-colors whitespace-nowrap cursor-pointer"
      >
        {open ? (
          <>
            <X className="w-4 h-4" aria-hidden="true" />
            <span>關閉導覽</span>
          </>
        ) : (
          <>
            <Compass className="w-4 h-4" aria-hidden="true" />
            <span>快速導覽</span>
          </>
        )}
      </button>
    </div>
  );
}
