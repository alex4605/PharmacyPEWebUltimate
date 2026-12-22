import { GAME_ASSETS } from '../data/storyScript';
import type { GameMode, PatientCase, StageId } from '../types/game';
import type { StageMeta } from '../utils/stageMeta';
import { IllustrationImage } from './IllustrationImage';
import { PrescriptionCard } from './PrescriptionCard';

interface PharmacyContextSidebarProps {
  mode: GameMode;
  stage: StageId;
  stageMeta: StageMeta;
  activePatient: PatientCase;
  activeShortageNote?: string;
}

/**
 * 遊戲左側固定情境欄：藥師視角櫃檯場景、對話人物與處方箋卡片。
 */
export function PharmacyContextSidebar({
  mode,
  stage,
  stageMeta,
  activePatient,
  activeShortageNote,
}: PharmacyContextSidebarProps) {
  return (
    <div className="md:col-span-5 space-y-3 md:sticky md:top-24 md:max-h-[calc(100dvh-6.75rem)] md:overflow-y-auto">
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-hidden">
        <div
          className={`${
            stage === 'PROCURE' || stage === 'TRAP'
              ? 'block aspect-[16/9] md:aspect-[21/9] xl:aspect-[16/9]'
              : 'hidden md:block md:aspect-[21/9] xl:aspect-[16/9]'
          } relative w-full overflow-hidden border-b border-[var(--border-subtle)]`}
        >
          <IllustrationImage
            src={mode === 'normal' ? GAME_ASSETS.pharmacyWarm : GAME_ASSETS.pharmacyHard}
            alt={
              mode === 'normal'
                ? '從社區藥局櫃檯內往外看的早晨場景'
                : '從社區藥局櫃檯內往外看的雨天傍晚場景'
            }
            className="w-full h-full object-cover"
          />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/65 to-transparent" />
          <span className="absolute bottom-2 left-3 text-xs sm:text-sm font-medium text-white/95">
            {mode === 'normal' ? '早班調劑櫃檯內' : '雨天傍晚調劑櫃檯內'}
          </span>
        </div>

        <div
          className={
            stage === 'DISPENSE'
              ? 'p-3.5 sm:p-4 space-y-2.5'
              : 'p-4 sm:p-5 space-y-3'
          }
        >
          <div className="flex items-start gap-3">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-muted)] shrink-0">
              <IllustrationImage
                src={stageMeta.portraitSrc}
                alt={`${stageMeta.speaker}頭像`}
                className="w-full h-full object-cover"
                priority={true}
              />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-[var(--accent-primary)]">
                {stageMeta.title}
              </p>
              <h2 className="text-base sm:text-lg font-bold text-[var(--text-primary)] leading-snug">
                {stageMeta.speaker}
              </h2>
              <p className="text-xs text-[var(--text-secondary)] truncate">
                {stageMeta.subtitle}
              </p>
            </div>
          </div>

          <p
            className={`text-sm sm:text-base text-[var(--text-primary)] leading-relaxed pt-3 receipt-divider ${
              stage === 'DISPENSE' ? 'hidden sm:block' : ''
            }`}
          >
            {stageMeta.dialogue}
          </p>
        </div>
      </section>

      {(stage === 'DELIVER' || (mode === 'hard' && stage === 'PROCURE')) && (
        <PrescriptionCard
          patientName={activePatient.patientName}
          patientMeta={activePatient.patientMeta}
          rxNumber={activePatient.rxNumber}
          items={activePatient.items}
          shortageNote={activeShortageNote}
          defaultOpen={stage !== 'DELIVER'}
          compactToggleable={true}
        />
      )}
      {stage === 'DISPENSE' && (
        <div className="hidden md:block">
          <PrescriptionCard
            patientName={activePatient.patientName}
            patientMeta={activePatient.patientMeta}
            rxNumber={activePatient.rxNumber}
            items={activePatient.items}
            shortageNote={activeShortageNote}
            defaultOpen={true}
            compactToggleable={false}
          />
        </div>
      )}
    </div>
  );
}
