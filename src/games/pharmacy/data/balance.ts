import type { GameMode } from '../types/game';

export const MAX_MONEY_SCALE = 600;
export const MAX_CAPITAL_SCALE = 600;
export const FREE_SHIPPING_THRESHOLD = 150;
export const SHIPPING_FEE = 60;
export const HARD_FIXED_COST = 15;
export const HARD_BULK_CASH_FLOOR = 80;
export const LOW_CASH_FLEXIBILITY_THRESHOLD = 120;
export const HARD_WAIT_AFFECTION_PENALTY = 15;
export const HARD_REFUSE_FREEBIE_AFFECTION_PENALTY = 10;
export const HARD_MISSING_STRIP_PENALTY_MONEY = 45;
export const HARD_MISSING_STRIP_PENALTY_AFFECTION = 35;
export const NORMAL_P2_COUNSEL_AFFECTION = 10;
export const NORMAL_SHORTAGE_DRUG_ID = 'haoyajiang_160';
export const DISPENSE_CAPITAL_COST = 10;

export const INITIAL_STATS = {
  money: 300,
  capital: 300,
  affection: 50,
} as const;

/** Standard opening stats when launching Hard Mode directly from TitleMenu (equivalent to a clean balanced Normal Mode clear) */
export const HARD_STANDALONE_STATS = {
  money: 210,
  capital: 400,
  affection: 70,
} as const;

/** Dispensing + delivery countdown duration by mode (Hard mode adds tighter time pressure) */
export const DISPENSING_TIME_LIMIT_BY_MODE: Record<GameMode, number> = {
  normal: 65,
  hard: 45,
};
