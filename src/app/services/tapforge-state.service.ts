import { Injectable, computed, signal } from '@angular/core';
import {
  CaretStyle,
  DailyStreakState,
  ScreenId,
  SprintResult,
  TARGET_WPM,
  TestDuration,
  TestMode,
  WeakKeyStat,
  getPresetKey,
} from '../models/tapforge.model';
import { getDefaultPresetResult } from '../data/passages';

const THEME_STORAGE_KEY = 'tapforge-theme';
const RESULTS_STORAGE_KEY = 'tapforge-results';
const PBS_STORAGE_KEY = 'tapforge-pbs';
const HISTORY_STORAGE_KEY = 'tapforge-history';
const TARGET_WPM_STORAGE_KEY = 'tapforge-target-wpm';
const CARET_STYLE_STORAGE_KEY = 'tapforge-caret-style';
const SOUND_STORAGE_KEY = 'tapforge-sound';
const PUNCTUATION_STORAGE_KEY = 'tapforge-punctuation';
const NUMBERS_STORAGE_KEY = 'tapforge-numbers';
const CUSTOM_TEXT_STORAGE_KEY = 'tapforge-custom-text';
const WEAK_KEYS_STORAGE_KEY = 'tapforge-weak-keys';
const DAILY_STREAK_STORAGE_KEY = 'tapforge-daily-streak';
const MAX_HISTORY_ITEMS = 30;

function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getYesterdayIso(): string {
  const now = new Date();
  now.setDate(now.getDate() - 1);
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

@Injectable({ providedIn: 'root' })
export class TapForgeStateService {
  readonly activeScreen = signal<ScreenId>('sprint');
  readonly duration = signal<TestDuration>(30);
  readonly mode = signal<TestMode>('sprint');
  readonly isDark = signal<boolean>(false);
  readonly targetWpm = signal<number>(TARGET_WPM);
  readonly caretStyle = signal<CaretStyle>('line');
  readonly soundEnabled = signal<boolean>(false);
  readonly zenMode = signal<boolean>(false);
  readonly punctuationEnabled = signal<boolean>(false);
  readonly numbersEnabled = signal<boolean>(false);
  readonly customText = signal<string>(
    'Practice makes steady speed. Paste any article, documentation snippet, or notes here to drill real-world typing cadence.'
  );

  private readonly savedResults = signal<Record<string, SprintResult>>({});
  private readonly personalBests = signal<Record<string, number>>({});
  readonly history = signal<SprintResult[]>([]);
  readonly weakKeyStats = signal<Record<string, number>>({});
  readonly dailyStreak = signal<DailyStreakState>({ count: 0, lastDate: '' });

  readonly dailyStreakCount = computed(() => {
    const streak = this.dailyStreak();
    if (!streak.lastDate || streak.count === 0) return 0;
    const today = getTodayIso();
    const yesterday = getYesterdayIso();
    if (streak.lastDate === today || streak.lastDate === yesterday) {
      return streak.count;
    }
    return 0;
  });

  readonly topWeakKeys = computed<WeakKeyStat[]>(() => {
    return Object.entries(this.weakKeyStats())
      .filter(([, count]) => count > 0)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([rawKey, count]) => ({
        rawKey,
        label: rawKey === ' ' ? 'SPACE' : rawKey.toUpperCase(),
        count,
      }));
  });

  readonly sessionStats = computed(() => {
    const runs = this.history();
    if (runs.length === 0) {
      return {
        completedCount: 0,
        avgWpm: 0,
        bestWpm: 0,
        avgAccuracy: 100,
      };
    }
    const totalWpm = runs.reduce((sum, r) => sum + r.netWpm, 0);
    const totalAcc = runs.reduce((sum, r) => sum + r.accuracyPercent, 0);
    const bestWpm = runs.reduce((max, r) => Math.max(max, r.netWpm), 0);
    return {
      completedCount: runs.length,
      avgWpm: Math.round(totalWpm / runs.length),
      bestWpm,
      avgAccuracy: Math.round((totalAcc / runs.length) * 10) / 10,
    };
  });

  constructor() {
    this.hydrateFromStorage();
    this.applyThemeClass(this.isDark());
  }

  setScreen(screen: ScreenId): void {
    this.activeScreen.set(screen);
    if (screen === 'results') {
      this.zenMode.set(false);
    }
  }

  setDuration(duration: TestDuration): void {
    this.duration.set(duration);
  }

  setMode(mode: TestMode): void {
    this.mode.set(mode);
  }

  setTargetWpm(wpm: number): void {
    this.targetWpm.set(wpm);
    this.persist(TARGET_WPM_STORAGE_KEY, String(wpm));
  }

  setCaretStyle(style: CaretStyle): void {
    this.caretStyle.set(style);
    this.persist(CARET_STYLE_STORAGE_KEY, style);
  }

  toggleSound(): void {
    const next = !this.soundEnabled();
    this.soundEnabled.set(next);
    this.persist(SOUND_STORAGE_KEY, next ? '1' : '0');
  }

  toggleZenMode(): void {
    this.zenMode.update((v) => !v);
  }

  setZenMode(enabled: boolean): void {
    this.zenMode.set(enabled);
  }

  togglePunctuation(): void {
    const next = !this.punctuationEnabled();
    this.punctuationEnabled.set(next);
    this.persist(PUNCTUATION_STORAGE_KEY, next ? '1' : '0');
  }

  toggleNumbers(): void {
    const next = !this.numbersEnabled();
    this.numbersEnabled.set(next);
    this.persist(NUMBERS_STORAGE_KEY, next ? '1' : '0');
  }

  setCustomText(text: string): void {
    const cleaned = text.replace(/\s+/g, ' ').trim();
    if (!cleaned) return;
    this.customText.set(cleaned);
    this.persist(CUSTOM_TEXT_STORAGE_KEY, cleaned);
  }

  addWeakKeys(runMissed: Record<string, number>): void {
    const entries = Object.entries(runMissed);
    if (entries.length === 0) return;
    const next = { ...this.weakKeyStats() };
    for (const [k, count] of entries) {
      if (count > 0) {
        next[k] = (next[k] ?? 0) + count;
      }
    }
    this.weakKeyStats.set(next);
    this.persist(WEAK_KEYS_STORAGE_KEY, JSON.stringify(next));
  }

  clearWeakKeys(): void {
    this.weakKeyStats.set({});
    this.remove(WEAK_KEYS_STORAGE_KEY);
  }

  toggleTheme(): void {
    const next = !this.isDark();
    this.isDark.set(next);
    this.applyThemeClass(next);
    this.persist(THEME_STORAGE_KEY, next ? 'dark' : 'light');
  }

  recordRunResult(result: SprintResult): SprintResult {
    const key = result.presetKey;
    const currentPbs = this.personalBests();
    const prevBest = currentPbs[key] ?? 0;
    const isNewPb = result.netWpm > prevBest && result.netWpm > 0;

    const badgeText = result.targetCleared
      ? isNewPb
        ? 'Target Cleared · Personal Best'
        : 'Target Cleared · Run Complete'
      : isNewPb
        ? 'Personal Best · Keep Pushing'
        : 'Run Complete · Retry for Target';

    const finalized: SprintResult = {
      ...result,
      isPersonalBest: isNewPb,
      badgeText,
      isSamplePreset: false,
      completedAt: Date.now(),
    };

    const nextResults = { ...this.savedResults(), [key]: finalized };
    this.savedResults.set(nextResults);

    const nextHistory = [finalized, ...this.history()].slice(0, MAX_HISTORY_ITEMS);
    this.history.set(nextHistory);

    if (isNewPb) {
      const nextPbs = { ...currentPbs, [key]: finalized.netWpm };
      this.personalBests.set(nextPbs);
      this.persist(PBS_STORAGE_KEY, JSON.stringify(nextPbs));
    }

    this.bumpDailyStreak();
    this.persist(RESULTS_STORAGE_KEY, JSON.stringify(nextResults));
    this.persist(HISTORY_STORAGE_KEY, JSON.stringify(nextHistory));

    return finalized;
  }

  clearHistory(): void {
    this.history.set([]);
    this.savedResults.set({});
    this.personalBests.set({});
    this.remove(HISTORY_STORAGE_KEY);
    this.remove(RESULTS_STORAGE_KEY);
    this.remove(PBS_STORAGE_KEY);
  }

  hasSavedResult(duration: TestDuration, mode: TestMode): boolean {
    return Boolean(this.savedResults()[getPresetKey(duration, mode)]);
  }

  getResultForPreset(duration: TestDuration, mode: TestMode): SprintResult {
    const key = getPresetKey(duration, mode);
    const saved = this.savedResults()[key];
    if (saved) return saved;
    return getDefaultPresetResult(duration, mode);
  }

  private bumpDailyStreak(): void {
    const today = getTodayIso();
    const yesterday = getYesterdayIso();
    const current = this.dailyStreak();
    let next: DailyStreakState;
    if (current.lastDate === today) {
      next = current;
    } else if (current.lastDate === yesterday) {
      next = { count: current.count + 1, lastDate: today };
    } else {
      next = { count: 1, lastDate: today };
    }
    this.dailyStreak.set(next);
    this.persist(DAILY_STREAK_STORAGE_KEY, JSON.stringify(next));
  }

  private applyThemeClass(dark: boolean): void {
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', dark);
    }
  }

  private persist(key: string, value: string): void {
    try {
      localStorage.setItem(key, value);
    } catch {
      // ignore storage errors
    }
  }

  private remove(key: string): void {
    try {
      localStorage.removeItem(key);
    } catch {
      // ignore storage errors
    }
  }

  private hydrateFromStorage(): void {
    try {
      if (localStorage.getItem(THEME_STORAGE_KEY) === 'dark') {
        this.isDark.set(true);
      }

      const rawTarget = Number(localStorage.getItem(TARGET_WPM_STORAGE_KEY));
      if (Number.isFinite(rawTarget) && rawTarget >= 30 && rawTarget <= 200) {
        this.targetWpm.set(rawTarget);
      }

      const savedCaret = localStorage.getItem(CARET_STYLE_STORAGE_KEY) as CaretStyle | null;
      if (savedCaret === 'line' || savedCaret === 'block' || savedCaret === 'underline') {
        this.caretStyle.set(savedCaret);
      }

      if (localStorage.getItem(SOUND_STORAGE_KEY) === '1') {
        this.soundEnabled.set(true);
      }
      if (localStorage.getItem(PUNCTUATION_STORAGE_KEY) === '1') {
        this.punctuationEnabled.set(true);
      }
      if (localStorage.getItem(NUMBERS_STORAGE_KEY) === '1') {
        this.numbersEnabled.set(true);
      }

      const savedCustom = localStorage.getItem(CUSTOM_TEXT_STORAGE_KEY);
      if (savedCustom && savedCustom.trim().length > 0) {
        this.customText.set(savedCustom.trim());
      }

      const rawResults = localStorage.getItem(RESULTS_STORAGE_KEY);
      if (rawResults) {
        const parsed = JSON.parse(rawResults) as Record<string, SprintResult>;
        if (parsed && typeof parsed === 'object') {
          this.savedResults.set(parsed);
        }
      }

      const rawPbs = localStorage.getItem(PBS_STORAGE_KEY);
      if (rawPbs) {
        const parsedPbs = JSON.parse(rawPbs) as Record<string, number>;
        if (parsedPbs && typeof parsedPbs === 'object') {
          this.personalBests.set(parsedPbs);
        }
      }

      const rawHistory = localStorage.getItem(HISTORY_STORAGE_KEY);
      if (rawHistory) {
        const parsedHistory = JSON.parse(rawHistory) as SprintResult[];
        if (Array.isArray(parsedHistory)) {
          this.history.set(parsedHistory.slice(0, MAX_HISTORY_ITEMS));
        }
      }

      const rawWeakKeys = localStorage.getItem(WEAK_KEYS_STORAGE_KEY);
      if (rawWeakKeys) {
        const parsedWeak = JSON.parse(rawWeakKeys) as Record<string, number>;
        if (parsedWeak && typeof parsedWeak === 'object') {
          this.weakKeyStats.set(parsedWeak);
        }
      }

      const rawStreak = localStorage.getItem(DAILY_STREAK_STORAGE_KEY);
      if (rawStreak) {
        const parsedStreak = JSON.parse(rawStreak) as DailyStreakState;
        if (parsedStreak && typeof parsedStreak.count === 'number' && typeof parsedStreak.lastDate === 'string') {
          this.dailyStreak.set(parsedStreak);
        }
      }
    } catch {
      // ignore invalid storage payloads
    }
  }
}
