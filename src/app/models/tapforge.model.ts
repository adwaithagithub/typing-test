export type ScreenId = 'sprint' | 'tracker' | 'results';
export type TestDuration = 15 | 30 | 60;
export type TestMode = 'sprint' | 'quotes';
export type CharStatus = 'pending' | 'correct' | 'error';

export const TARGET_WPM = 85;
export const MAX_GAUGE_WPM = 140;
export const GAUGE_ARC_LENGTH = 220;

export interface SprintResult {
  presetKey: string;
  label: string;
  duration: TestDuration;
  mode: TestMode;
  netWpm: number;
  rawWpm: number;
  peakWpm: number;
  targetDeltaText: string;
  targetCleared: boolean;
  isPersonalBest: boolean;
  badgeText: string;
  accuracyPercent: number;
  accuracyText: string;
  correctChars: number;
  missedChars: number;
  totalTyped: number;
  bestStreak: number;
  comboText: string;
  isSamplePreset: boolean;
  completedAt?: number;
}

export interface ToastMessage {
  id: number;
  label: string;
}

export function getComboMultiplier(streak: number): number {
  if (streak >= 45) return 4;
  if (streak >= 25) return 3;
  if (streak >= 10) return 2;
  return 1;
}

export function getPresetKey(duration: TestDuration, mode: TestMode): string {
  return `${duration}-${mode}`;
}

export function getPresetLabel(duration: TestDuration, mode: TestMode): string {
  return `${duration}s ${mode === 'sprint' ? 'Sprint' : 'Quotes'}`;
}
