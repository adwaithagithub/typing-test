import { Injectable, computed, inject, signal } from '@angular/core';
import {
  CharStatus,
  SprintResult,
  TestDuration,
  TestMode,
  ToastMessage,
  getComboMultiplier,
  getPresetKey,
  getPresetLabel,
} from '../models/tapforge.model';
import {
  PASSAGES,
  computeSplits,
  generateWeakKeyDrillPassage,
  generateWordPassage,
} from '../data/passages';
import { SoundService } from './sound.service';
import { TapForgeStateService } from './tapforge-state.service';

@Injectable({ providedIn: 'root' })
export class TypingEngineService {
  private readonly state = inject(TapForgeStateService);
  private readonly sound = inject(SoundService);

  private passageIdx = 0;
  private lockedCursor = 0;
  private timerId: ReturnType<typeof setInterval> | null = null;
  private sampleId: ReturnType<typeof setInterval> | null = null;
  private demoId: ReturnType<typeof setInterval> | null = null;
  private toastSeq = 0;
  private startTimeMs = 0;
  private lastKeydownMs = 0;

  readonly text = signal<string>(PASSAGES.sprint[0]);
  readonly charStates = signal<CharStatus[]>([]);
  readonly charPopTick = signal<number[]>([]);
  readonly cursor = signal<number>(0);
  readonly correctChars = signal<number>(0);
  readonly totalTyped = signal<number>(0);
  readonly streak = signal<number>(0);
  readonly bestStreak = signal<number>(0);
  readonly peakWpm = signal<number>(0);
  readonly liveWpm = signal<number>(0);
  readonly timeLeft = signal<number>(30);
  readonly started = signal<boolean>(false);
  readonly finished = signal<boolean>(false);
  readonly demoRunning = signal<boolean>(false);
  readonly hadError = signal<boolean>(false);
  readonly streakPopTick = signal<number>(0);
  readonly toasts = signal<ToastMessage[]>([]);
  readonly lastResult = signal<SprintResult | null>(null);
  readonly wpmSamples = signal<number[]>([]);
  readonly wordsCompleted = signal<number>(0);
  readonly missedKeys = signal<Record<string, number>>({});

  readonly chars = computed(() => Array.from(this.text()));

  readonly errorCount = computed(() => Math.max(0, this.totalTyped() - this.correctChars()));

  readonly rawWpmLive = computed(() => {
    if (!this.started() || this.startTimeMs === 0) return 0;
    const elapsedSec = Math.max(0.5, (Date.now() - this.startTimeMs) / 1000);
    return Math.round(this.totalTyped() / 5 / (elapsedSec / 60));
  });

  readonly topMissedKeys = computed(() => {
    const counts = this.missedKeys();
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([rawKey, count]) => ({
        rawKey,
        label: rawKey === ' ' ? 'SPACE' : rawKey.toUpperCase(),
        count,
      }));
  });

  readonly accuracy = computed(() => {
    const typed = this.totalTyped();
    if (typed === 0) return 100;
    return Math.round((this.correctChars() / typed) * 100);
  });

  readonly accuracyPrecise = computed(() => {
    const typed = this.totalTyped();
    if (typed === 0) return 100;
    return Math.round((this.correctChars() / typed) * 1000) / 10;
  });

  readonly multiplier = computed(() => getComboMultiplier(this.streak()));

  readonly comboText = computed(() => `Combo x${this.multiplier()}`);

  readonly progressRatio = computed(() => {
    const dur = this.state.duration();
    if (dur <= 0) return 1;
    return Math.max(0, Math.min(1, this.timeLeft() / dur));
  });

  readonly speedTier = computed(() => {
    const wpm = this.liveWpm();
    if (wpm === 0) return 'Ready';
    if (wpm >= 95) return 'Blitz';
    if (wpm >= 65) return 'Fast';
    return 'Steady';
  });

  readonly paceDeltaText = computed(() => {
    const target = this.state.targetWpm();
    if (!this.started() && !this.finished()) {
      return `Target ${target} WPM`;
    }
    const delta = this.liveWpm() - target;
    return delta >= 0 ? `+${delta} vs Target` : `${delta} vs Target`;
  });

  readonly statusBadgeText = computed(() =>
    this.hadError() ? 'Recovering Streak' : 'Zero-Error Run'
  );

  constructor() {
    this.reset(false);
  }

  markKeydownHandled(): void {
    this.lastKeydownMs = performance.now();
  }

  wasKeydownRecentlyHandled(): boolean {
    return performance.now() - this.lastKeydownMs < 50;
  }

  handleCharInput(ch: string): void {
    if (this.finished()) return;

    const textStr = this.text();
    const cur = this.cursor();
    if (cur >= textStr.length) return;

    // Space handling: advance straight to next word and lock the previous word
    if (ch === ' ') {
      // Ignore accidental double-space at the very beginning of a word
      if (cur === this.lockedCursor && textStr[cur] !== ' ') {
        return;
      }

      if (!this.started()) {
        this.startTimer();
      }

      const expected = textStr[cur];
      const nextStates = this.charStates().slice();
      const nextTicks = this.charPopTick().slice();

      if (expected === ' ') {
        // Normal word completion
        nextStates[cur] = 'correct';
        nextTicks[cur] = (nextTicks[cur] ?? 0) + 1;
        this.totalTyped.update((n) => n + 1);
        this.correctChars.update((n) => n + 1);
        this.playSound('space');
        const nextStreak = this.streak() + 1;
        this.streak.set(nextStreak);
        if (nextStreak > this.bestStreak()) {
          this.bestStreak.set(nextStreak);
        }
        if (nextStreak === 10 || nextStreak === 25 || nextStreak === 45) {
          this.streakPopTick.update((t) => t + 1);
          this.pushToast(`${nextStreak}x Streak!`);
        }

        let nextCur = cur + 1;
        while (nextCur < textStr.length && textStr[nextCur] === ' ') {
          nextCur++;
        }
        this.charStates.set(nextStates);
        this.charPopTick.set(nextTicks);
        this.cursor.set(nextCur);
        this.lockedCursor = nextCur;
        this.wordsCompleted.update((w) => w + 1);
        this.updateWpm();

        if (nextCur >= textStr.length) {
          this.finishTest();
        }
        return;
      }

      // Pressed Space mid-word: mark skipped letters as errors and jump to next word
      const spaceIdx = textStr.indexOf(' ', cur);
      const endOfWord = spaceIdx === -1 ? textStr.length : spaceIdx;
      const skippedCount = endOfWord - cur;

      for (let i = cur; i < endOfWord; i++) {
        nextStates[i] = 'error';
        nextTicks[i] = (nextTicks[i] ?? 0) + 1;
        this.recordMissedKey(textStr[i]);
      }
      this.totalTyped.update((n) => n + skippedCount);
      this.streak.set(0);
      this.hadError.set(true);
      this.playSound('error');

      let nextCur = spaceIdx === -1 ? textStr.length : spaceIdx + 1;
      while (nextCur < textStr.length && textStr[nextCur] === ' ') {
        nextCur++;
      }

      this.charStates.set(nextStates);
      this.charPopTick.set(nextTicks);
      this.cursor.set(nextCur);
      this.lockedCursor = nextCur;
      this.wordsCompleted.update((w) => w + 1);
      this.updateWpm();

      if (nextCur >= textStr.length) {
        this.finishTest();
      }
      return;
    }

    if (!this.started()) {
      this.startTimer();
    }

    const expected = textStr[cur];
    const nextStates = this.charStates().slice();
    const nextTicks = this.charPopTick().slice();
    nextTicks[cur] = (nextTicks[cur] ?? 0) + 1;

    this.totalTyped.update((n) => n + 1);

    if (ch === expected) {
      nextStates[cur] = 'correct';
      this.correctChars.update((n) => n + 1);
      this.playSound('key');
      const nextStreak = this.streak() + 1;
      this.streak.set(nextStreak);
      if (nextStreak > this.bestStreak()) {
        this.bestStreak.set(nextStreak);
      }

      if (nextStreak === 10 || nextStreak === 25 || nextStreak === 45) {
        this.streakPopTick.update((t) => t + 1);
        this.pushToast(`${nextStreak}x Streak!`);
      }
    } else {
      nextStates[cur] = 'error';
      this.streak.set(0);
      this.hadError.set(true);
      this.playSound('error');
      this.recordMissedKey(expected);
    }

    this.charStates.set(nextStates);
    this.charPopTick.set(nextTicks);
    this.cursor.set(cur + 1);
    this.updateWpm();

    if (cur + 1 >= textStr.length) {
      this.finishTest();
    }
  }

  handleBackspace(): void {
    if (this.finished()) return;
    const cur = this.cursor();
    if (cur <= this.lockedCursor) return;

    const targetIdx = cur - 1;
    const nextStates = this.charStates().slice();
    const prevState = nextStates[targetIdx];
    nextStates[targetIdx] = 'pending';

    if (prevState === 'correct') {
      this.correctChars.update((n) => Math.max(0, n - 1));
    }

    this.charStates.set(nextStates);
    this.cursor.set(targetIdx);
    this.updateWpm();
  }

  startWeakKeyDrill(): void {
    this.state.setMode('drill');
    this.reset(false, this.state.duration(), 'drill');
    if (this.state.activeScreen() === 'results') {
      this.state.setScreen('sprint');
    }
  }

  reset(nextPassage: boolean, overrideDuration?: TestDuration, overrideMode?: TestMode): void {
    this.stopTimers();

    const mode = overrideMode ?? this.state.mode();
    const duration = overrideDuration ?? this.state.duration();

    const nextText = this.buildPassage(mode, duration, nextPassage, overrideMode !== undefined);
    this.text.set(nextText);
    this.charStates.set(new Array<CharStatus>(nextText.length).fill('pending'));
    this.charPopTick.set(new Array<number>(nextText.length).fill(0));
    this.cursor.set(0);
    this.lockedCursor = 0;
    this.correctChars.set(0);
    this.totalTyped.set(0);
    this.streak.set(0);
    this.bestStreak.set(0);
    this.peakWpm.set(0);
    this.liveWpm.set(0);
    this.timeLeft.set(duration);
    this.started.set(false);
    this.finished.set(false);
    this.hadError.set(false);
    this.toasts.set([]);
    this.lastResult.set(null);
    this.wpmSamples.set([]);
    this.wordsCompleted.set(0);
    this.missedKeys.set({});
    this.startTimeMs = 0;
  }

  toggleDemo(): void {
    if (this.demoRunning()) {
      this.stopDemo();
      return;
    }
    this.reset(false);
    this.demoRunning.set(true);
    const intervalMs = this.state.activeScreen() === 'tracker' ? 90 : 95;
    this.demoId = setInterval(() => {
      if (this.cursor() >= this.text().length || this.finished()) {
        this.stopDemo();
        return;
      }
      this.handleCharInput(this.text()[this.cursor()]);
    }, intervalMs);
  }

  stopDemo(): void {
    if (this.demoId !== null) {
      clearInterval(this.demoId);
      this.demoId = null;
    }
    this.demoRunning.set(false);
  }

  private buildPassage(
    mode: TestMode,
    duration: TestDuration,
    nextPassage: boolean,
    modeChanged: boolean
  ): string {
    if (mode === 'words') {
      const wordCount = duration === 15 ? 24 : duration === 30 ? 38 : 65;
      return generateWordPassage(wordCount, {
        punctuation: this.state.punctuationEnabled(),
        numbers: this.state.numbersEnabled(),
      });
    }

    if (mode === 'custom') {
      const custom = this.state.customText().replace(/\s+/g, ' ').trim();
      return custom.length > 0 ? custom : PASSAGES.sprint[0];
    }

    if (mode === 'drill') {
      const weakKeys = this.state.topWeakKeys().map((k) => k.rawKey);
      return generateWeakKeyDrillPassage(weakKeys, 28);
    }

    const list = PASSAGES[mode];
    if (nextPassage) {
      this.passageIdx = (this.passageIdx + 1) % list.length;
    } else if (modeChanged) {
      this.passageIdx = 0;
    }
    return list[this.passageIdx % list.length];
  }

  private playSound(kind: 'key' | 'space' | 'error' | 'complete'): void {
    if (!this.state.soundEnabled() || this.demoRunning()) return;
    switch (kind) {
      case 'key':
        this.sound.playKey();
        break;
      case 'space':
        this.sound.playSpace();
        break;
      case 'error':
        this.sound.playError();
        break;
      case 'complete':
        this.sound.playComplete();
        break;
    }
  }

  private startTimer(): void {
    if (this.started()) return;
    this.started.set(true);
    this.startTimeMs = Date.now();

    this.sampleId = setInterval(() => {
      this.updateWpm();
    }, 350);

    this.timerId = setInterval(() => {
      const next = this.timeLeft() - 1;
      this.timeLeft.set(Math.max(0, next));
      this.updateWpm();
      this.wpmSamples.update((list) => [...list.slice(-39), this.liveWpm()]);
      if (next <= 0) {
        this.finishTest();
      }
    }, 1000);
  }

  private updateWpm(): void {
    if (!this.started() || this.startTimeMs === 0) {
      this.liveWpm.set(0);
      return;
    }
    const elapsedSec = Math.max(0.5, (Date.now() - this.startTimeMs) / 1000);
    const wpm = Math.round(this.correctChars() / 5 / (elapsedSec / 60));
    this.liveWpm.set(wpm);
    if (wpm > this.peakWpm()) {
      this.peakWpm.set(wpm);
    }
  }

  private finishTest(): void {
    if (this.finished()) return;
    this.finished.set(true);
    this.stopTimers();
    this.playSound('complete');

    const duration = this.state.duration();
    const mode = this.state.mode();
    const elapsedSec = this.startTimeMs > 0
      ? Math.max(1, (Date.now() - this.startTimeMs) / 1000)
      : Math.max(1, duration - this.timeLeft());

    const netWpm = Math.round(this.correctChars() / 5 / (elapsedSec / 60));
    const rawWpm = Math.round(this.totalTyped() / 5 / (elapsedSec / 60));
    const peakWpm = Math.max(this.peakWpm(), netWpm);
    const accuracyPrecise = this.accuracyPrecise();
    const missedChars = Math.max(0, this.totalTyped() - this.correctChars());
    const target = this.state.targetWpm();
    const delta = netWpm - target;
    const targetDeltaText =
      delta >= 0
        ? `+${delta} WPM above target`
        : `${delta} WPM vs target`;

    this.liveWpm.set(netWpm);
    this.peakWpm.set(peakWpm);
    const samples =
      this.wpmSamples().length === 0
        ? [Math.max(0, Math.round(netWpm * 0.75)), netWpm]
        : [...this.wpmSamples().slice(-39), netWpm];
    this.wpmSamples.set(samples);

    const splits = computeSplits(samples, Math.max(1, Math.round(elapsedSec)));
    const runMissed = this.missedKeys();
    const weakKeys = this.topMissedKeys();

    if (Object.keys(runMissed).length > 0) {
      this.state.addWeakKeys(runMissed);
    }

    const draft: SprintResult = {
      presetKey: getPresetKey(duration, mode),
      label: getPresetLabel(duration, mode),
      duration,
      mode,
      netWpm,
      rawWpm: Math.max(rawWpm, netWpm),
      peakWpm,
      targetDeltaText,
      targetCleared: netWpm >= target,
      isPersonalBest: false,
      badgeText: '',
      accuracyPercent: accuracyPrecise,
      accuracyText: `${accuracyPrecise.toFixed(1).replace(/\.0$/, '')}%`,
      correctChars: this.correctChars(),
      missedChars,
      totalTyped: this.totalTyped(),
      bestStreak: this.bestStreak(),
      comboText: `Combo x${getComboMultiplier(this.bestStreak())}`,
      isSamplePreset: false,
      wpmSamples: samples,
      splits,
      weakKeys,
    };

    const recorded = this.state.recordRunResult(draft);
    this.lastResult.set(recorded);
  }

  private recordMissedKey(expected: string): void {
    const key = expected.toLowerCase();
    this.missedKeys.update((map) => ({
      ...map,
      [key]: (map[key] ?? 0) + 1,
    }));
  }

  private pushToast(label: string): void {
    const id = ++this.toastSeq;
    this.toasts.update((list) => [...list, { id, label }]);
    setTimeout(() => {
      this.toasts.update((list) => list.filter((item) => item.id !== id));
    }, 950);
  }

  private stopTimers(): void {
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
    if (this.sampleId !== null) {
      clearInterval(this.sampleId);
      this.sampleId = null;
    }
    this.stopDemo();
  }
}
