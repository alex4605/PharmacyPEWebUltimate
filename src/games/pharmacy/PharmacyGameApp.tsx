import { Act1Procurement } from './components/Act1Procurement';
import { Act2ShelvingAndTrap } from './components/Act2ShelvingAndTrap';
import { Act3Dispensing } from './components/Act3Dispensing';
import { Act4Delivery } from './components/Act4Delivery';
import { Act5Consultation } from './components/Act5Consultation';
import { AlmanacModal } from './components/AlmanacModal';
import { EndingScreen } from './components/EndingScreen';
import {
  ComplaintStageCard,
  ConfirmReturnModal,
  PauseOverlayModal,
  ShortageStageCard,
} from './components/GameModals';
import { PharmacyContextSidebar } from './components/PharmacyContextSidebar';
import { TitleMenu } from './components/TitleMenu';
import { TopHud } from './components/TopHud';
import { usePharmacyGameController } from './hooks/usePharmacyGameController';

interface PharmacyGameAppProps {
  onExitToHandbook?: () => void;
}

export default function PharmacyGameApp({ onExitToHandbook }: PharmacyGameAppProps) {
  const game = usePharmacyGameController();

  return (
    <div
      data-theme={game.themeAttr}
      className="pharmacy-game-root min-h-[100dvh] bg-[var(--bg-canvas)] text-[var(--text-primary)]"
    >
      {game.screen === 'MENU' && (
        <TitleMenu
          almanac={game.almanac}
          leaderboard={game.leaderboard}
          onClearLeaderboard={game.handleClearLeaderboard}
          onStartMode={(selected) => game.startGame(selected, false, selected === 'hard')}
          onOpenAlmanac={() => game.setAlmanacOpen(true)}
          onExitToHandbook={onExitToHandbook}
        />
      )}

      {game.screen === 'PLAYING' && (
        <div className="min-h-[100dvh] flex flex-col">
          <TopHud
            mode={game.mode}
            act={game.stageMeta.actNumber}
            totalActs={game.totalActs}
            patientIndex={game.patientIndex}
            showPatientCount={game.showPatientCount}
            stats={game.stats}
            latestDelta={game.latestDelta}
            timerActive={game.timerActive}
            isPaused={game.isPaused}
            remainingSec={game.remainingSec}
            totalSec={game.timerLimitSec}
            onTogglePause={game.handleTogglePause}
            onReturnMenu={game.handleRequestReturnMenu}
          />

          <main className="flex-1 w-full max-w-6xl mx-auto px-3.5 sm:px-5 lg:px-6 py-3.5 sm:py-4 lg:py-5">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-5 lg:gap-6 items-start">
              <PharmacyContextSidebar
                mode={game.mode}
                stage={game.stage}
                stageMeta={game.stageMeta}
                activePatient={game.activePatient}
                activeShortageNote={game.activeShortageNote}
              />

              {/* Right Column: Interactive Pharmacy Workbench */}
              <div className="md:col-span-7 pb-6">
                {game.stage === 'PROCURE' && (
                  <Act1Procurement
                    mode={game.mode}
                    currentMoney={game.stats.money}
                    onSelectNormalPlan={game.handleSelectNormalPlan}
                    onCompleteHardIntro={game.handleCompleteHardIntro}
                  />
                )}

                {game.stage === 'TRAP' && (
                  <Act2ShelvingAndTrap
                    currentMoney={game.stats.money}
                    currentCapital={game.stats.capital}
                    onSelectHardOrderOption={game.handleSelectHardOrderOption}
                  />
                )}

                {game.stage === 'SHORTAGE' && (
                  <ShortageStageCard onContinue={game.handleCompleteShortage} />
                )}

                {game.stage === 'DISPENSE' && (
                  <Act3Dispensing
                    key={`disp-${game.mode}-${game.patientIndex}`}
                    mode={game.mode}
                    drugs={game.currentDrugs}
                    prescriptionItems={game.activePatient.items}
                    shortageNote={game.activeShortageNote}
                    outOfStockDrugIds={game.activeOutOfStockDrugIds}
                    tray={game.tray}
                    timerActive={game.timerActive}
                    isPaused={game.isPaused}
                    remainingSec={game.remainingSec}
                    totalSec={game.timerLimitSec}
                    onTogglePause={game.handleTogglePause}
                    onUpdateTray={game.handleUpdateTray}
                    onRemoveFromTray={game.handleRemoveFromTray}
                    onFinishDispensing={game.handleFinishDispensing}
                  />
                )}

                {game.stage === 'DELIVER' && (
                  <Act4Delivery
                    key={`deliv-${game.mode}-${game.patientIndex}`}
                    mode={game.mode}
                    patientIndex={game.patientIndex}
                    patientName={game.activePatient.patientName}
                    drugs={game.currentDrugs}
                    prescriptionItems={game.activePatient.items}
                    tray={game.tray}
                    dispenseIncome={game.currentDispenseIncome}
                    paused={game.timerFrozen}
                    onPauseTimer={game.handlePauseTimer}
                    onAutoFixTray={game.handleAutoFixTray}
                    onDeliverMeds={game.handleDeliverMeds}
                  />
                )}

                {game.stage === 'COMPLAINT' && (
                  <ComplaintStageCard onAccept={game.handleAcceptMissingStripComplaint} />
                )}

                {game.stage === 'CONSULT' && (
                  <Act5Consultation
                    key={`consult-${game.mode}-${game.patientIndex}`}
                    mode={game.mode}
                    patientIndex={game.patientIndex}
                    patientName={game.activePatient.patientName}
                    consultBehavior={game.activePatient.consultBehavior}
                    currentMoney={game.stats.money}
                    currentCapital={game.stats.capital}
                    onNormalP1Complete={game.handleNormalP1Complete}
                    onNormalP2Complete={game.handleNormalP2Complete}
                    onHardP1QuickSkip={game.handleHardP1QuickSkip}
                    onHardP1CounselSuccess={game.handleHardP1CounselSuccess}
                    onHardP1FreebieDecision={game.handleHardP1FreebieDecision}
                    onHardP2Complete={game.handleHardP2Complete}
                  />
                )}
              </div>
            </div>
          </main>
        </div>
      )}

      {game.screen === 'ENDING' && game.endingId && (
        <EndingScreen
          mode={game.mode}
          endingId={game.endingId}
          stats={game.stats}
          flags={game.flags}
          almanac={game.almanac}
          leaderboard={game.leaderboard}
          currentEntryId={game.latestRunId}
          currentRank={game.latestRunRank}
          onClearLeaderboard={game.handleClearLeaderboard}
          onReplaySameMode={() => game.startGame(game.mode, false)}
          onSwitchMode={(nextMode) => game.startGame(nextMode, nextMode === 'hard')}
          onOpenAlmanac={() => game.setAlmanacOpen(true)}
          onReturnMenu={game.handleReturnMenu}
          onExitToHandbook={onExitToHandbook}
        />
      )}

      {game.screen === 'PLAYING' && game.isPaused && !game.confirmReturnOpen && (
        <PauseOverlayModal
          remainingSec={game.remainingSec}
          onResume={() => game.setIsPaused(false)}
          onRequestReturnMenu={() => game.setConfirmReturnOpen(true)}
        />
      )}

      {game.screen === 'PLAYING' && game.confirmReturnOpen && (
        <ConfirmReturnModal
          onContinue={() => game.setConfirmReturnOpen(false)}
          onConfirmReturn={game.handleReturnMenu}
        />
      )}

      <AlmanacModal
        isOpen={game.almanacOpen}
        almanac={game.almanac}
        onClose={() => game.setAlmanacOpen(false)}
        onResetProgress={game.handleResetAlmanac}
      />
    </div>
  );
}
