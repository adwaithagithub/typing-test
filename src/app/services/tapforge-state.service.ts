import { Injectable, signal } from '@angular/core';
import {
  ScreenId,
  SprintResult,
  TestDuration,
  TestMode,
  getPresetKey,
} from '../models/tapforge.model';
import { getDefaultPresetResult } from '../data/passages';

const THEME_STORAGE_KEY = 'tapforge-theme';
const RESULTS_STORAGE_KEY = 'tapforge-results';
const PBS_STORAGE_KEY = 'tapforge-pbs';

@Injectable({ providedIn: 'root' })
export class TapForgeStateService {
  readonly activeScreen = signal<ScreenId>('sprint');
  readonly duration = signal<TestDuration>(30);
  readonly mode = signal<TestMode>('sprint');
  readonly isDark = signal<boolean>(false);

  private readonly savedResults = signal<Record<string, SprintResult>>({});
  private readonly personalBests = signal<Record<string, number>>({});

  constructor() {
    this.hydrateFromStorage();
    this.applyThemeClass(this.isDark());
  }

  setScreen(screen: ScreenId): void {
    this.activeScreen.set(screen);
  }

  setDuration(duration: TestDuration): void {
    this.duration.set(duration);
  }

  setMode(mode: TestMode): void {
    this.mode.set(mode);
  }

  toggleTheme(): void {
    const next = !this.isDark();
    this.isDark.set(next);
    this.applyThemeClass(next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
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

    if (isNewPb) {
      const nextPbs = { ...currentPbs, [key]: finalized.netWpm };
      this.personalBests.set(nextPbs);
      try {
        localStorage.setItem(PBS_STORAGE_KEY, JSON.stringify(nextPbs));
      } catch {
        // ignore storage errors
      }
    }

    try {
      localStorage.setItem(RESULTS_STORAGE_KEY, JSON.stringify(nextResults));
    } catch {
      // ignore storage errors
    }

    return finalized;
  }

  getResultForPreset(duration: TestDuration, mode: TestMode): SprintResult {
    const key = getPresetKey(duration, mode);
    const saved = this.savedResults()[key];
    if (saved) return saved;
    return getDefaultPresetResult(duration, mode);
  }

  private applyThemeClass(dark: boolean): void {
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', dark);
    }
  }

  private hydrateFromStorage(): void {
    try {
      const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
      if (savedTheme === 'dark') {
        this.isDark.set(true);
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
    } catch {
      // ignore invalid storage payloads
    }
  }
}
