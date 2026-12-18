import {
  GAME_ASSETS,
  INTRO_STAGE_COPY,
  NORMAL_SHORTAGE_DRUG_ID,
  PATIENTS_BY_MODE,
} from '../data/storyScript';
import {
  ActNumber,
  GameMode,
  PatientCase,
  PatientIndex,
  StageId,
} from '../types/game';

export interface StageMeta {
  actNumber: ActNumber;
  title: string;
  subtitle: string;
  speaker: string;
  dialogue: string;
  portraitSrc: string;
}

export function resolveActivePatient(
  mode: GameMode,
  patientIndex: PatientIndex,
  hadNormalShortage: boolean
): PatientCase {
  const base = PATIENTS_BY_MODE[mode][patientIndex - 1];
  if (mode === 'normal' && patientIndex === 2 && hadNormalShortage) {
    return {
      ...base,
      dispenseSubtitle: '好壓降 160 mg 已開欠藥單，本次僅先拿好會降 10 mg（14 顆）',
      dispenseDialogue: '「沒關係啦，好壓降我明天再來領，今天先幫我拿好會降 10 mg 就好！」',
      deliverDialogue: '這次只先給好會降 10 mg（14 顆），好壓降 160 mg 已開欠藥單，明天補領。',
      items: base.items.filter((item) => item.targetDrugId !== NORMAL_SHORTAGE_DRUG_ID),
    };
  }
  return base;
}

export function resolveStageMeta(
  mode: GameMode,
  stage: StageId,
  patientIndex: PatientIndex,
  activePatient: PatientCase
): StageMeta {
  switch (stage) {
    case 'PROCURE': {
      const copy = mode === 'normal' ? INTRO_STAGE_COPY.normalProcure : INTRO_STAGE_COPY.hardProcure;
      return {
        actNumber: 1,
        title: copy.title,
        subtitle: copy.subtitle,
        speaker: copy.speaker,
        dialogue: copy.dialogue,
        portraitSrc: mode === 'normal' ? GAME_ASSETS.patientWarm : GAME_ASSETS.uncleHard,
      };
    }
    case 'TRAP':
      return {
        actNumber: 2,
        title: INTRO_STAGE_COPY.hardTrap.title,
        subtitle: INTRO_STAGE_COPY.hardTrap.subtitle,
        speaker: INTRO_STAGE_COPY.hardTrap.speaker,
        dialogue: INTRO_STAGE_COPY.hardTrap.dialogue,
        portraitSrc: GAME_ASSETS.uncleHard,
      };
    case 'DISPENSE': {
      const actNumber: ActNumber = mode === 'normal' ? 2 : 3;
      return {
        actNumber,
        title: `第 ${actNumber} 步 · 幫客人拿藥（第 ${patientIndex}/2 位）`,
        subtitle: activePatient.dispenseSubtitle,
        speaker: activePatient.patientName,
        dialogue: activePatient.dispenseDialogue,
        portraitSrc: activePatient.portraitAsset,
      };
    }
    case 'DELIVER': {
      const actNumber: ActNumber = mode === 'normal' ? 3 : 4;
      return {
        actNumber,
        title: `第 ${actNumber} 步 · 櫃檯給藥（第 ${patientIndex}/2 位）`,
        subtitle: '倒數中：要不要跟客人當面再確認一次？',
        speaker: '藥局櫃檯',
        dialogue: activePatient.deliverDialogue,
        portraitSrc: activePatient.portraitAsset,
      };
    }
    case 'SHORTAGE':
      return {
        actNumber: 2,
        title: '第 2 步 · 剛好缺藥（第 2/2 位）',
        subtitle: '翻遍藥櫃，高劑量的備藥已經用完了',
        speaker: activePatient.patientName,
        dialogue:
          '「喔……架上剛好沒藥喔？沒關係啦，謝謝藥師還特地幫我查，辛苦你了，我明天再來拿就好！」',
        portraitSrc: activePatient.portraitAsset,
      };
    case 'COMPLAINT':
      return {
        actNumber: 4,
        title: '第 4 步 · 客人回來反映少藥（第 2/2 位）',
        subtitle: '十分鐘後，陳阿姨氣沖沖走回來',
        speaker: activePatient.patientName,
        dialogue: '「你剛剛少給我一排藥啦！沒當面點清楚，現在你要補給我！」',
        portraitSrc: activePatient.portraitAsset,
      };
    case 'CONSULT': {
      const actNumber: ActNumber = mode === 'normal' ? 4 : 5;
      return {
        actNumber,
        title: `第 ${actNumber} 步 · 用藥提醒（第 ${patientIndex}/2 位）`,
        subtitle: activePatient.consultSubtitle,
        speaker: activePatient.patientName,
        dialogue: activePatient.consultDialogue,
        portraitSrc: activePatient.portraitAsset,
      };
    }
  }
}
