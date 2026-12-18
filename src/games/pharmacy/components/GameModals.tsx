import { AlertTriangle, ArrowRight, Home, PackageX, Pause, Play } from 'lucide-react';
import {
  HARD_MISSING_STRIP_PENALTY_AFFECTION,
  HARD_MISSING_STRIP_PENALTY_MONEY,
} from '../data/storyScript';

export function ShortageStageCard({ onContinue }: { onContinue: () => void }) {
  return (
    <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-6 space-y-4 animate-stage-fade">
      <div className="flex items-start justify-between gap-2.5">
        <div>
          <p className="text-xs font-bold text-[var(--status-warn)]">
            小量補貨 · 備藥不足
          </p>
          <h3 className="mt-0.5 text-lg sm:text-xl font-bold text-[var(--text-primary)]">
            架上的「好壓降 160 mg」剛好缺藥了
          </h3>
        </div>
        <PackageX
          className="w-5 h-5 text-[var(--status-warn)] shrink-0 mt-0.5"
          aria-hidden="true"
        />
      </div>

      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-paper)] p-4 space-y-2.5 text-sm sm:text-base text-[var(--text-primary)] leading-relaxed">
        <p>
          你向王阿北道歉，立刻開了「欠藥單」，約好明天補領好壓降 160 mg。他有點失望，但仍微笑著點頭道謝：
        </p>
        <p className="font-medium text-[var(--accent-primary)]">
          「沒關係啦藥師，知道你們小藥局備貨也不容易，謝謝你幫我叫貨！今天先幫我拿架上有的好會降 10 mg 就好，好壓降我明天再來領！」
        </p>
      </div>

      <button
        type="button"
        onClick={onContinue}
        className="w-full min-h-[52px] px-4 sm:px-5 py-3 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] active:scale-[0.99] text-white text-sm sm:text-base font-bold text-center leading-snug transition-all flex items-center justify-center gap-2 cursor-pointer"
      >
        <span>先拿「好會降 10 mg 14 顆」（好感 -5）</span>
        <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
      </button>
    </section>
  );
}

export function ComplaintStageCard({ onAccept }: { onAccept: () => void }) {
  return (
    <section className="rounded-2xl border border-[var(--status-danger)]/50 bg-[var(--bg-surface)] p-4 sm:p-6 space-y-4 animate-stage-fade">
      <div className="flex items-start justify-between gap-2.5">
        <div>
          <p className="text-xs font-bold text-[var(--status-danger)]">
            未當面核對 · 百口莫辯
          </p>
          <h3 className="mt-0.5 text-lg sm:text-xl font-bold text-[var(--text-primary)]">
            陳阿姨說你「少給她一排」！
          </h3>
        </div>
        <AlertTriangle
          className="w-5 h-5 text-[var(--status-danger)] shrink-0 mt-0.5"
          aria-hidden="true"
        />
      </div>

      <div className="rounded-xl bg-[#FDF3F2] border border-[var(--status-danger)]/25 p-4 text-sm sm:text-base text-[#7F1D1D] leading-relaxed">
        給藥時沒有當面核對，說不清楚，只好自己貼錢補發一排（現金 -{HARD_MISSING_STRIP_PENALTY_MONEY}、好感 -{HARD_MISSING_STRIP_PENALTY_AFFECTION}）。
      </div>

      <button
        type="button"
        onClick={onAccept}
        className="w-full min-h-[52px] px-4 sm:px-5 py-3 rounded-xl bg-[var(--status-danger)] hover:opacity-95 active:scale-[0.99] text-white text-sm sm:text-base font-bold text-center leading-snug transition-all flex items-center justify-center gap-2 cursor-pointer"
      >
        <span>
          貼錢補發一排（現金 -{HARD_MISSING_STRIP_PENALTY_MONEY} · 好感 -
          {HARD_MISSING_STRIP_PENALTY_AFFECTION}）
        </span>
        <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
      </button>
    </section>
  );
}

export function PauseOverlayModal({
  remainingSec,
  onResume,
  onRequestReturnMenu,
}: {
  remainingSec: number;
  onResume: () => void;
  onRequestReturnMenu: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-modal-title"
    >
      <div className="animate-stage-fade w-full max-w-sm rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold text-[var(--accent-primary)]">
              候藥倒數已暫停 · 剩餘 <span className="font-mono-num">{Math.ceil(remainingSec)}</span> 秒
            </p>
            <h2 id="pause-modal-title" className="mt-1 text-xl font-bold text-[var(--text-primary)]">
              先忙一下沒關係
            </h2>
          </div>
          <Pause className="w-5 h-5 text-[var(--accent-primary)] shrink-0 mt-1" aria-hidden="true" />
        </div>

        <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
          叫到號碼領藥、回訊息或放下平板都不會扣時間。準備好再回來接著配藥吧！
        </p>

        <div className="space-y-2.5 pt-1">
          <button
            type="button"
            onClick={onResume}
            className="w-full min-h-[52px] px-5 py-3 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] active:scale-[0.99] text-white text-base font-bold transition-all flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <Play className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>繼續配藥</span>
          </button>
          <button
            type="button"
            onClick={onRequestReturnMenu}
            className="w-full min-h-[48px] px-5 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-muted)] text-sm font-medium text-[var(--text-secondary)] transition-colors flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Home className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>回主選單</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export function ConfirmReturnModal({
  onContinue,
  onConfirmReturn,
}: {
  onContinue: () => void;
  onConfirmReturn: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-return-title"
      onClick={onContinue}
    >
      <div
        className="animate-stage-fade w-full max-w-sm rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:p-6 space-y-4 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="space-y-1">
          <p className="text-xs font-bold text-[var(--status-warn)]">確認離開這一輪</p>
          <h2 id="confirm-return-title" className="text-xl font-bold text-[var(--text-primary)]">
            要先回到主選單嗎？
          </h2>
        </div>

        <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
          現在返回會結束這一輪的進度，不過已經收集到的結局圖鑑都會保留。
        </p>

        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <button
            type="button"
            onClick={onContinue}
            className="min-h-[48px] px-4 py-2.5 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] text-white text-sm sm:text-base font-bold transition-colors whitespace-nowrap cursor-pointer"
          >
            繼續遊戲
          </button>
          <button
            type="button"
            onClick={onConfirmReturn}
            className="min-h-[48px] px-4 py-2.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-muted)] text-sm sm:text-base font-medium text-[var(--text-primary)] transition-colors whitespace-nowrap cursor-pointer"
          >
            回主選單
          </button>
        </div>
      </div>
    </div>
  );
}
