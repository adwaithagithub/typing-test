export type ScreenId = 'sprint' | 'tracker' | 'results';
export type TestDuration = 15 | 30 | 60;
export type TestMode = 'sprint' | 'words' | 'quotes' | 'code' | 'custom' | 'drill';
export type CharStatus = 'pending' | 'correct' | 'error';
export type CaretStyle = 'line' | 'block' | 'underline';

export const TARGET_WPM = 85;
export const TARGET_WPM_OPTIONS = [60, 85, 100, 120] as const;
export const MAX_GAUGE_WPM = 140;
export const GAUGE_ARC_LENGTH = 220;

export interface SplitStat {
  label: string;
  wpm: number;
}

export interface WeakKeyStat {
  label: string;
  rawKey: string;
  count: number;
}

export interface DailyStreakState {
  count: number;
  lastDate: string; // YYYY-MM-DD
}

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
  wpmSamples?: number[];
  splits?: SplitStat[];
  weakKeys?: WeakKeyStat[];
}

export interface ToastMessage {
  id: number;
  label: string;
}

export interface PresetRow {
  duration: TestDuration;
  mode: TestMode;
  label: string;
  presetKey: string;
}

export const FEATURED_PRESETS: PresetRow[] = [
  { duration: 15, mode: 'sprint', label: '15s Sprint', presetKey: '15-sprint' },
  { duration: 30, mode: 'sprint', label: '30s Sprint', presetKey: '30-sprint' },
  { duration: 60, mode: 'sprint', label: '60s Sprint', presetKey: '60-sprint' },
  { duration: 30, mode: 'words', label: '30s Words', presetKey: '30-words' },
  { duration: 30, mode: 'quotes', label: '30s Quotes', presetKey: '30-quotes' },
  { duration: 30, mode: 'code', label: '30s Code', presetKey: '30-code' },
];

export function getComboMultiplier(streak: number): number {
  if (streak >= 45) return 4;
  if (streak >= 25) return 3;
  if (streak >= 10) return 2;
  return 1;
}

export function getPresetKey(duration: TestDuration, mode: TestMode): string {
  return `${duration}-${mode}`;
}

export function getModeLabel(mode: TestMode): string {
  switch (mode) {
    case 'sprint':
      return 'Sprint';
    case 'words':
      return 'Words';
    case 'quotes':
      return 'Quotes';
    case 'code':
      return 'Code';
    case 'custom':
      return 'Custom';
    case 'drill':
      return 'Weak-Key Drill';
  }
}

export function getPresetLabel(duration: TestDuration, mode: TestMode): string {
  return `${duration}s ${getModeLabel(mode)}`;
}
