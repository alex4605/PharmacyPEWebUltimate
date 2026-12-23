import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  buildNormalEndingCSummary,
  DISPENSE_CAPITAL_COST,
  DISPENSING_TIME_LIMIT_BY_MODE,
  DRUG_CATALOG_BY_MODE,
  ENDINGS,
  getDispenseIncomeByPlan,
  HARD_STANDALONE_STATS,
  INITIAL_STATS,
  NORMAL_PROCUREMENT_PLANS,
  NORMAL_SHORTAGE_DRUG_ID,
  PATIENTS_BY_MODE,
} from '../data/storyScript';
import type {
  CoreStats,
  DispensingTray,
  EndingId,
  GameFlags,
  GameMode,
  NormalOrderPlanId,
  PatientIndex,
  ScreenState,
  StageId,
  StatDelta,
  UnlockedAlmanac,
} from '../types/game';
import {
  applyStatsDelta,
  resolveHardFinalOutcome,
  resolveHardFreebieDecision,
  resolveHardOrderChoice,
  resolveMissingStripComplaint,
  resolveNormalFinalOutcome,
  type StatsChangeInput,
} from '../engine/outcomes';
import {
  buildExactTray,
  DEFAULT_ALMANAC,
  loadAlmanac,
  saveAlmanac,
  validateTrayAgainstRx,
} from '../utils/pharmacy';
import {
  clearPharmacyLeaderboard,
  loadPharmacyLeaderboard,
  type PharmacyLeaderboardEntry,
  recordPharmacyRun,
} from '../utils/leaderboard';
import { resolveActivePatient, resolveStageMeta } from '../utils/stageMeta';
import { useIdleReturn } from './useIdleReturn';

const IDLE_RETURN_MS = 120_000;

/**
 * 《到你手上之前》核心遊戲狀態機與流程控制 Hook：
 * 集中管理 4/5 幕流程、跨幕倒數、視窗切換自動暫停、配藥核對與結局計分。
 */
export function usePharmacyGameController() {
  const [screen, setScreen] = useState<ScreenState>('MENU');
  const [mode, setMode] = useState<GameMode>('normal');
  const [stage, setStage] = useState<StageId>('PROCURE');
  const [patientIndex, setPatientIndex] = useState<PatientIndex>(1);
  const [stats, setStats] = useState<CoreStats>({ ...INITIAL_STATS });
  const [latestDelta, setLatestDelta] = useState<StatDelta | null>(null);
  const [tray, setTray] = useState<DispensingTray>({});
  const [flags, setFlags] = useState<GameFlags>({ inspectedInAct4: false });
  const [endingId, setEndingId] = useState<EndingId | null>(null);

  const [timerActive, setTimerActive] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [confirmReturnOpen, setConfirmReturnOpen] = useState(false);
  const [timerLimitSec, setTimerLimitSec] = useState<number>(
    DISPENSING_TIME_LIMIT_BY_MODE.normal
  );
  const [remainingSec, setRemainingSec] = useState<number>(
    DISPENSING_TIME_LIMIT_BY_MODE.normal
  );

  const [almanac, setAlmanac] = useState<UnlockedAlmanac>(loadAlmanac);
  const [almanacOpen, setAlmanacOpen] = useState(false);
  const [leaderboard, setLeaderboard] = useState<PharmacyLeaderboardEntry[]>(
    loadPharmacyLeaderboard
  );
  const [latestRunId, setLatestRunId] = useState<string | null>(null);
  const [latestRunRank, setLatestRunRank] = useState<number | null>(null);

  const deltaCounterRef = useRef(0);
  const statsRef = useRef(stats);
  statsRef.current = stats;

  const flagsRef = useRef(flags);
  flagsRef.current = flags;

  const trayRef = useRef(tray);
  trayRef.current = tray;

  const hardCarryStatsRef = useRef<CoreStats>({ ...INITIAL_STATS });
  const hardCarryPlanRef = useRef<NormalOrderPlanId>('balanced');

  const unlockEnding = useCallback((id: EndingId, currentMode: GameMode) => {
    setAlmanac((prev) => {
      const next: UnlockedAlmanac = {
        endings: { ...prev.endings, [id]: true },
        completedModes: {
          ...prev.completedModes,
          [currentMode]:
            id === 'A' || id === '1B' ? true : prev.completedModes[currentMode],
        },
      };
      saveAlmanac(next);
      return next;
    });
  }, []);

  const triggerEnding = useCallback(
    (
      id: EndingId,
      currentMode: GameMode,
      extraFlags?: Partial<GameFlags>,
      finalStatsOverride?: CoreStats
    ) => {
      setTimerActive(false);
      setIsPaused(false);
      setConfirmReturnOpen(false);
      const resolvedStats = finalStatsOverride ?? statsRef.current;
      if (finalStatsOverride) {
        statsRef.current = finalStatsOverride;
        setStats(finalStatsOverride);
      }
      if (extraFlags) {
        setFlags((prev) => ({ ...prev, ...extraFlags }));
      }
      const endingMeta = ENDINGS[id];
      const endingTitle =
        currentMode === 'normal' ? endingMeta.titleNormal : endingMeta.titleHard;
      const recorded = recordPharmacyRun(currentMode, id, endingTitle, resolvedStats);
      setLeaderboard(recorded.entries);
      setLatestRunId(recorded.entryId);
      setLatestRunRank(recorded.rank);
      setEndingId(id);
      setScreen('ENDING');
      unlockEnding(id, currentMode);
      window.scrollTo(0, 0);
    },
    [unlockEnding]
  );

  const handleClearLeaderboard = useCallback(() => {
    clearPharmacyLeaderboard();
    setLeaderboard([]);
    setLatestRunId(null);
    setLatestRunRank(null);
  }, []);

  // Auto-pause when patient locks tablet, switches tabs, or gets called to the counter
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && screen === 'PLAYING' && timerActive) {
        setIsPaused(true);
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [screen, timerActive]);

  // Escape key closes return-confirm modal or resumes from pause
  useEffect(() => {
    if (!confirmReturnOpen && !isPaused) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (confirmReturnOpen) {
        setConfirmReturnOpen(false);
      } else if (isPaused) {
        setIsPaused(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirmReturnOpen, isPaused]);

  const timerFrozen = isPaused || confirmReturnOpen;

  // 1-second timer tick across DISPENSE and DELIVER
  useEffect(() => {
    if (!timerActive || screen !== 'PLAYING' || timerFrozen) return;

    const intervalId = window.setInterval(() => {
      setRemainingSec((prev) => {
        const next = Math.max(0, prev - 1);
        if (next <= 0) window.clearInterval(intervalId);
        return next;
      });
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [timerActive, screen, timerFrozen]);

  // Timeout -> Ending D
  useEffect(() => {
    if (!timerActive || screen !== 'PLAYING' || timerFrozen || remainingSec > 0) return;

    const activePatient = PATIENTS_BY_MODE[mode][patientIndex - 1];
    triggerEnding(
      'D',
      mode,
      {
        endingReason:
          mode === 'hard'
            ? `配藥和確認超過了時間！${activePatient.shortName}失去耐性，丟下一句「下次不來了！」轉身就走。鄰居一旦失去信任，抽屜裡拆封剩下的冷門藥，也不會再有人來領了。`
            : `配藥和確認超過了時間，${activePatient.shortName}在櫃檯前越等越焦急，最後先離開了，對藥局留下不好的印象。如何兼顧速度和細心，是每位社區藥師每天都要面對的難題。`,
      },
      { ...statsRef.current, affection: 0 }
    );
  }, [timerActive, screen, timerFrozen, remainingSec, mode, patientIndex, triggerEnding]);

  const applyStatChange = useCallback((delta: StatsChangeInput): CoreStats => {
    deltaCounterRef.current += 1;
    setLatestDelta({ id: deltaCounterRef.current, ...delta });

    const nextStats = applyStatsDelta(statsRef.current, delta);
    statsRef.current = nextStats;
    setStats(nextStats);
    return nextStats;
  }, []);

  const startDispensingForPatient = useCallback(
    (nextPatient: PatientIndex, targetMode: GameMode) => {
      const duration = DISPENSING_TIME_LIMIT_BY_MODE[targetMode];
      setPatientIndex(nextPatient);
      setTray({});
      setStage('DISPENSE');
      setTimerLimitSec(duration);
      setRemainingSec(duration);
      setIsPaused(false);
      setTimerActive(true);
      window.scrollTo(0, 0);
    },
    []
  );

  const startGame = useCallback(
    (selectedMode: GameMode, carryFromCurrent = false, standaloneHard = false) => {
      if (selectedMode === 'hard' && !almanac.completedModes.normal) return;

      let nextInitialStats: CoreStats = { ...INITIAL_STATS };
      let carriedOrderPlan: NormalOrderPlanId | undefined;
      if (selectedMode === 'hard') {
        if (carryFromCurrent) {
          hardCarryStatsRef.current = { ...statsRef.current };
          hardCarryPlanRef.current = flagsRef.current.normalOrderPlan ?? 'balanced';
        } else if (standaloneHard) {
          hardCarryStatsRef.current = { ...HARD_STANDALONE_STATS };
          hardCarryPlanRef.current = 'balanced';
        }
        nextInitialStats = { ...hardCarryStatsRef.current };
        carriedOrderPlan = hardCarryPlanRef.current;
      }

      setMode(selectedMode);
      setStage('PROCURE');
      setPatientIndex(1);
      statsRef.current = nextInitialStats;
      setStats(nextInitialStats);
      setLatestDelta(null);
      setTray({});
      setFlags({
        normalOrderPlan: carriedOrderPlan,
        inspectedInAct4: false,
      });
      setEndingId(null);
      const initialDuration = DISPENSING_TIME_LIMIT_BY_MODE[selectedMode];
      setTimerActive(false);
      setIsPaused(false);
      setConfirmReturnOpen(false);
      setTimerLimitSec(initialDuration);
      setRemainingSec(initialDuration);
      setScreen('PLAYING');
      window.scrollTo(0, 0);
    },
    [almanac.completedModes.normal]
  );

  const handleReturnMenu = useCallback(() => {
    setTimerActive(false);
    setIsPaused(false);
    setConfirmReturnOpen(false);
    setScreen('MENU');
    window.scrollTo(0, 0);
  }, []);

  useIdleReturn(screen !== 'MENU' && (!timerActive || isPaused), IDLE_RETURN_MS, () => {
    setAlmanacOpen(false);
    handleReturnMenu();
  });

  const handleRequestReturnMenu = useCallback(() => {
    setConfirmReturnOpen(true);
  }, []);

  const handleTogglePause = useCallback(() => {
    setIsPaused((prev) => !prev);
  }, []);

  const handleSelectNormalPlan = useCallback(
    (planId: NormalOrderPlanId) => {
      const plan = NORMAL_PROCUREMENT_PLANS.find((p) => p.id === planId);
      if (!plan) return;

      const nextStats = applyStatChange({
        money: -plan.cost,
        capital: plan.capitalGain,
      });
      setFlags((prev) => ({ ...prev, normalOrderPlan: planId }));

      if (nextStats.money <= 0) {
        triggerEnding(
          'E',
          'normal',
          {
            normalOrderPlan: planId,
            endingReason:
              '開門叫貨時把現金全拿去進藥，收銀機一毛不剩，沒錢周轉只好關門。',
          },
          nextStats
        );
        return;
      }

      startDispensingForPatient(1, 'normal');
    },
    [applyStatChange, triggerEnding, startDispensingForPatient]
  );

  const handleCompleteHardIntro = useCallback(() => {
    setStage('TRAP');
    window.scrollTo(0, 0);
  }, []);

  const handleSelectHardOrderOption = useCallback(
    (choice: 'shipping' | 'bulk' | 'wait') => {
      setFlags((prev) => ({ ...prev, hardOrderChoice: choice }));
      const outcome = resolveHardOrderChoice(statsRef.current, choice);
      applyStatChange(outcome.delta);

      if (outcome.ending) {
        triggerEnding(
          outcome.ending.endingId,
          'hard',
          {
            hardOrderChoice: choice,
            ...(outcome.ending.endingReason
              ? { endingReason: outcome.ending.endingReason }
              : {}),
          },
          outcome.nextStats
        );
        return;
      }

      startDispensingForPatient(1, 'hard');
    },
    [applyStatChange, triggerEnding, startDispensingForPatient]
  );

  const handleUpdateTray = useCallback((drugId: string, packs: number, loose: number) => {
    setTray((prev) => ({ ...prev, [drugId]: { packs, loose } }));
  }, []);

  const handleRemoveFromTray = useCallback((drugId: string) => {
    setTray((prev) => {
      const next = { ...prev };
      delete next[drugId];
      return next;
    });
  }, []);

  const handleFinishDispensing = useCallback(() => {
    setStage('DELIVER');
    window.scrollTo(0, 0);
  }, []);

  const handlePauseTimer = useCallback(() => {
    setTimerActive(false);
  }, []);

  const handleAutoFixTray = useCallback(() => {
    const targetPatient = resolveActivePatient(
      mode,
      patientIndex,
      Boolean(flagsRef.current.hadNormalShortage)
    );
    const correctedTray = buildExactTray(DRUG_CATALOG_BY_MODE[mode], targetPatient.items);
    trayRef.current = correctedTray;
    setTray(correctedTray);
    setFlags((prev) => ({ ...prev, inspectedInAct4: true }));
  }, [mode, patientIndex]);

  const handleDeliverMeds = useCallback(
    (didDoubleCheck: boolean) => {
      setTimerActive(false);

      const targetPatient = resolveActivePatient(
        mode,
        patientIndex,
        Boolean(flagsRef.current.hadNormalShortage)
      );
      const errors = validateTrayAgainstRx(
        DRUG_CATALOG_BY_MODE[mode],
        targetPatient.items,
        trayRef.current
      );

      if (errors.length > 0) {
        triggerEnding('C', mode, {
          endingReason:
            mode === 'normal'
              ? buildNormalEndingCSummary(targetPatient.shortName, targetPatient.pronoun)
              : undefined,
          inspectedInAct4: didDoubleCheck || flagsRef.current.inspectedInAct4,
          dispensingErrors: errors,
        });
        return;
      }

      const dispenseIncome = getDispenseIncomeByPlan(flagsRef.current.normalOrderPlan);
      applyStatChange({ money: dispenseIncome, capital: -DISPENSE_CAPITAL_COST });

      if (mode === 'hard' && patientIndex === 2 && !didDoubleCheck) {
        setFlags((prev) => ({ ...prev, patient2ComplainedMissingStrip: true }));
        setStage('COMPLAINT');
        window.scrollTo(0, 0);
        return;
      }

      setFlags((prev) => ({
        ...prev,
        inspectedInAct4: didDoubleCheck || prev.inspectedInAct4,
      }));
      setStage('CONSULT');
      window.scrollTo(0, 0);
    },
    [mode, patientIndex, applyStatChange, triggerEnding]
  );

  const handleAcceptMissingStripComplaint = useCallback(() => {
    const outcome = resolveMissingStripComplaint(statsRef.current);
    applyStatChange(outcome.delta);

    if (outcome.ending) {
      triggerEnding(
        outcome.ending.endingId,
        'hard',
        {
          patient2ComplainedMissingStrip: true,
          endingReason: outcome.ending.endingReason,
        },
        outcome.nextStats
      );
      return;
    }

    setStage('CONSULT');
    window.scrollTo(0, 0);
  }, [applyStatChange, triggerEnding]);

  const handleNormalP1Complete = useCallback(
    (didCounsel: boolean) => {
      if (!didCounsel) {
        triggerEnding('B', 'normal');
        return;
      }
      applyStatChange({ affection: 10 });

      const selectedPlan = NORMAL_PROCUREMENT_PLANS.find(
        (p) => p.id === flagsRef.current.normalOrderPlan
      );

      if (selectedPlan?.triggersShortage) {
        setPatientIndex(2);
        setTimerActive(false);
        setStage('SHORTAGE');
        window.scrollTo(0, 0);
        return;
      }

      startDispensingForPatient(2, 'normal');
    },
    [applyStatChange, triggerEnding, startDispensingForPatient]
  );

  const handleCompleteShortage = useCallback(() => {
    applyStatChange({ affection: -5 });
    const nextFlags: GameFlags = { ...flagsRef.current, hadNormalShortage: true };
    flagsRef.current = nextFlags;
    setFlags(nextFlags);
    startDispensingForPatient(2, 'normal');
  }, [applyStatChange, startDispensingForPatient]);

  const handleNormalP2Complete = useCallback(
    (didCounsel: boolean) => {
      const outcome = resolveNormalFinalOutcome(statsRef.current, {
        didCounsel,
        hadShortage: Boolean(flagsRef.current.hadNormalShortage),
      });
      if (outcome.delta) {
        applyStatChange(outcome.delta);
      }
      triggerEnding(
        outcome.ending.endingId,
        'normal',
        { endingReason: outcome.ending.endingReason },
        outcome.nextStats
      );
    },
    [applyStatChange, triggerEnding]
  );

  const handleHardP1QuickSkip = useCallback(() => {
    triggerEnding('B', 'hard');
  }, [triggerEnding]);

  const handleHardP1CounselSuccess = useCallback(() => {
    applyStatChange({ affection: 10 });
  }, [applyStatChange]);

  const handleHardP1FreebieDecision = useCallback(
    (choice: 'refuse' | 'patch') => {
      const outcome = resolveHardFreebieDecision(statsRef.current, choice);
      applyStatChange(outcome.delta);

      if (outcome.ending) {
        triggerEnding(
          outcome.ending.endingId,
          'hard',
          { endingReason: outcome.ending.endingReason },
          outcome.nextStats
        );
        return;
      }

      startDispensingForPatient(2, 'hard');
    },
    [applyStatChange, triggerEnding, startDispensingForPatient]
  );

  const handleHardP2Complete = useCallback(
    (didCounsel: boolean) => {
      const outcome = resolveHardFinalOutcome(statsRef.current, {
        didCounsel,
        hardOrderChoice: flagsRef.current.hardOrderChoice,
        patient2ComplainedMissingStrip: flagsRef.current.patient2ComplainedMissingStrip,
      });
      applyStatChange(outcome.delta);
      triggerEnding(
        outcome.ending.endingId,
        'hard',
        outcome.ending.endingReason
          ? { endingReason: outcome.ending.endingReason }
          : undefined,
        outcome.nextStats
      );
    },
    [applyStatChange, triggerEnding]
  );

  const handleResetAlmanac = useCallback(() => {
    setAlmanac(DEFAULT_ALMANAC);
    saveAlmanac(DEFAULT_ALMANAC);
  }, []);

  const currentDrugs = useMemo(() => DRUG_CATALOG_BY_MODE[mode], [mode]);
  const activePatient = useMemo(
    () => resolveActivePatient(mode, patientIndex, Boolean(flags.hadNormalShortage)),
    [mode, patientIndex, flags.hadNormalShortage]
  );
  const stageMeta = resolveStageMeta(mode, stage, patientIndex, activePatient);
  const activeOutOfStockDrugIds = useMemo(
    () =>
      mode === 'normal' && patientIndex === 2 && flags.hadNormalShortage
        ? [NORMAL_SHORTAGE_DRUG_ID]
        : undefined,
    [mode, patientIndex, flags.hadNormalShortage]
  );

  return {
    screen,
    mode,
    stage,
    patientIndex,
    stats,
    latestDelta,
    tray,
    flags,
    endingId,
    timerActive,
    isPaused,
    timerFrozen,
    confirmReturnOpen,
    timerLimitSec,
    remainingSec,
    almanac,
    almanacOpen,
    leaderboard,
    latestRunId,
    latestRunRank,
    currentDrugs,
    activePatient,
    stageMeta,
    totalActs: mode === 'normal' ? 4 : 5,
    showPatientCount: stage !== 'PROCURE' && stage !== 'TRAP',
    currentDispenseIncome: getDispenseIncomeByPlan(flags.normalOrderPlan),
    activeShortageNote:
      mode === 'normal' && patientIndex === 2 && flags.hadNormalShortage
        ? '好壓降 160 mg 已開欠藥單（明天補領），本次只需先拿好會降 10 mg（14 顆）'
        : undefined,
    activeOutOfStockDrugIds,
    themeAttr: screen !== 'MENU' && mode === 'hard' ? 'hard' : 'normal',
    setIsPaused,
    setConfirmReturnOpen,
    setAlmanacOpen,
    startGame,
    handleReturnMenu,
    handleRequestReturnMenu,
    handleTogglePause,
    handleClearLeaderboard,
    handleSelectNormalPlan,
    handleCompleteHardIntro,
    handleSelectHardOrderOption,
    handleUpdateTray,
    handleRemoveFromTray,
    handleFinishDispensing,
    handlePauseTimer,
    handleAutoFixTray,
    handleDeliverMeds,
    handleAcceptMissingStripComplaint,
    handleNormalP1Complete,
    handleCompleteShortage,
    handleNormalP2Complete,
    handleHardP1QuickSkip,
    handleHardP1CounselSuccess,
    handleHardP1FreebieDecision,
    handleHardP2Complete,
    handleResetAlmanac,
  };
}
