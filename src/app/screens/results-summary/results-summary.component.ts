import { Component, computed, inject, output } from '@angular/core';
import { FEATURED_PRESETS, PresetRow, SprintResult } from '../../models/tapforge.model';
import { TapForgeStateService } from '../../services/tapforge-state.service';
import { TypingEngineService } from '../../services/typing-engine.service';
import { IconComponent } from '../../components/icon/icon.component';
import { PaceChartComponent } from '../../components/pace-chart/pace-chart.component';

@Component({
  selector: 'app-results-summary-screen',
  imports: [IconComponent, PaceChartComponent],
  template: `
    <main class="flex-1 flex flex-col gap-gutter-md">
      <!-- Top Row: Result Overview + Pace Curve & Splits -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md">
        <!-- Result Summary Card -->
        <section
          aria-label="Sprint result overview"
          class="animate-surface-enter lg:col-span-6 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-lg border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg shadow-sm flex flex-col gap-gutter-md"
        >
          <div class="flex flex-wrap items-center justify-between gap-gutter-sm">
            <span
              role="status"
              class="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full"
              [class]="result().targetCleared
                ? 'bg-success-container text-on-success-container'
                : 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container'"
            >
              <app-icon [name]="result().targetCleared ? 'verified' : 'flag'" [filled]="result().targetCleared" svgClass="w-3.5 h-3.5" />
              <span class="font-label text-label-sm">{{ result().badgeText }}</span>
            </span>
            <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              {{ result().label }}
            </span>
          </div>

          <!-- Primary WPM Score -->
          <div class="flex items-center gap-gutter-md py-gutter-xs">
            <span class="font-display text-display-lg-mobile md:text-display-lg text-light-primary dark:text-dark-primary tabular-nums leading-none">
              {{ result().netWpm }}
            </span>
            <div class="flex flex-col gap-gutter-xs">
              <span class="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface leading-none">
                Net WPM
              </span>
              <span
                class="font-label text-label-sm tabular-nums"
                [class]="result().targetCleared ? 'text-success' : 'text-light-secondary dark:text-dark-secondary'"
              >
                {{ result().targetDeltaText }}
              </span>
            </div>
          </div>

          <!-- 3-Metric Summary Row -->
          <div class="grid grid-cols-3 gap-gutter-sm">
            <div class="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low p-gutter-sm md:p-gutter-md flex flex-col gap-gutter-xs">
              <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Accuracy</span>
              <span class="font-headline text-headline-lg-mobile text-success tabular-nums leading-none">
                {{ result().accuracyText }}
              </span>
              <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                {{ result().correctChars }} / {{ result().correctChars + result().missedChars }}
              </span>
            </div>

            <div class="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low p-gutter-sm md:p-gutter-md flex flex-col gap-gutter-xs">
              <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Raw Speed</span>
              <span class="font-headline text-headline-lg-mobile text-light-on-surface dark:text-dark-on-surface tabular-nums leading-none">
                {{ result().rawWpm }}
              </span>
              <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">WPM gross</span>
            </div>

            <div class="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low p-gutter-sm md:p-gutter-md flex flex-col gap-gutter-xs">
              <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Best Streak</span>
              <span class="font-headline text-headline-lg-mobile text-light-on-surface dark:text-dark-on-surface tabular-nums leading-none">
                {{ result().bestStreak }}
              </span>
              <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">clean chars</span>
            </div>
          </div>

          <!-- Actions -->
          <div class="mt-auto flex flex-wrap items-center justify-end gap-gutter-sm pt-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant">
            <button
              type="button"
              (click)="openSprintArena.emit()"
              class="inline-flex items-center justify-center gap-gutter-sm h-9 px-gutter-md rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low active:translate-y-0.5 transition-transform duration-key-press ease-key-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary whitespace-nowrap"
            >
              <span class="font-label text-label-sm">Open Sprint Arena</span>
            </button>

            <button
              type="button"
              (click)="nextChallenge.emit()"
              class="inline-flex items-center justify-center gap-gutter-sm h-9 px-gutter-md rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow-sm border border-light-primary dark:border-dark-primary hover:bg-light-primary-container dark:hover:bg-dark-primary-container active:translate-y-0.5 transition-transform duration-key-press ease-key-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary whitespace-nowrap"
            >
              <span class="font-label text-label-sm">Next Challenge</span>
            </button>
          </div>
        </section>

        <!-- Pace Curve & Split Pacing Breakdown -->
        <section
          aria-label="Speed curve and split pacing"
          class="animate-surface-enter lg:col-span-6 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-lg border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg shadow-sm flex flex-col gap-gutter-md"
        >
          <app-pace-chart
            [samples]="chartSamples()"
            [targetWpm]="state.targetWpm()"
            [isDark]="state.isDark()"
          />

          <!-- Split Pacing Breakdown -->
          <div class="flex flex-col gap-gutter-xs pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant">
            <div class="flex items-center justify-between gap-gutter-sm">
              <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Split Pacing
              </span>
              <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                Peak {{ result().peakWpm }} WPM
              </span>
            </div>
            <div class="grid grid-cols-3 gap-gutter-sm">
              @for (split of resultSplits(); track split.label) {
                <div class="rounded bg-light-surface-container-low dark:bg-dark-surface-container-low p-gutter-sm flex flex-col items-center gap-0.5">
                  <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                    {{ split.label }}
                  </span>
                  <span class="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface tabular-nums leading-tight">
                    {{ split.wpm }}
                  </span>
                </div>
              }
            </div>
          </div>
        </section>
      </div>

      <!-- Bottom Row: Personal Bests Table + Run History & Weak Keys -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-gutter-md">
        <!-- Personal Bests by Duration & Mode -->
        <section
          aria-label="Personal bests table"
          class="lg:col-span-6 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-lg border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg shadow-sm flex flex-col gap-gutter-sm"
        >
          <div class="flex items-center justify-between gap-gutter-sm">
            <div class="flex items-center gap-gutter-xs">
              <app-icon name="trophy" [filled]="true" svgClass="w-4 h-4 text-streak" />
              <h2 class="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">
                Personal Bests
              </h2>
            </div>
            <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Tap row to inspect
            </span>
          </div>

          <div class="flex flex-col divide-y divide-light-outline-variant dark:divide-dark-outline-variant border border-light-outline-variant dark:border-dark-outline-variant rounded-md overflow-hidden">
            @for (row of presetRows(); track row.preset.presetKey) {
              <button
                type="button"
                (click)="selectPreset(row.preset)"
                class="w-full px-gutter-md py-gutter-sm flex items-center justify-between gap-gutter-sm text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
                [class]="row.isSelected
                  ? 'bg-light-secondary-container/60 dark:bg-dark-secondary-container/60'
                  : 'bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low'"
              >
                <div class="flex items-center gap-gutter-sm min-w-0">
                  <span class="font-label text-label-lg text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">
                    {{ row.preset.label }}
                  </span>
                  @if (row.hasSaved) {
                    <span class="px-1.5 py-0.5 rounded bg-success-container text-on-success-container font-label text-[10px]">
                      Saved
                    </span>
                  } @else {
                    <span class="px-1.5 py-0.5 rounded bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-[10px]">
                      Sample
                    </span>
                  }
                </div>
                <div class="flex items-center gap-gutter-md font-mono text-mono-key tabular-nums shrink-0">
                  <span class="text-light-primary dark:text-dark-primary font-semibold">{{ row.stats.netWpm }} WPM</span>
                  <span class="text-light-on-surface-variant dark:text-dark-on-surface-variant w-12 text-right">{{ row.stats.accuracyText }}</span>
                </div>
              </button>
            }
          </div>
        </section>

        <!-- Run History & Weak Keys -->
        <section
          aria-label="Run history and weak keys"
          class="lg:col-span-6 bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-lg border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg shadow-sm flex flex-col gap-gutter-md"
        >
          <div class="flex items-center justify-between gap-gutter-sm">
            <div class="flex items-center gap-gutter-xs">
              <app-icon name="calendar" svgClass="w-4 h-4 text-light-primary dark:text-dark-primary" />
              <h2 class="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">
                Run History ({{ state.history().length }})
              </h2>
            </div>
            @if (state.history().length > 0) {
              <button
                type="button"
                (click)="state.clearHistory()"
                class="inline-flex items-center gap-1 font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error dark:hover:text-dark-error transition-colors"
              >
                <app-icon name="trash" svgClass="w-3.5 h-3.5" />
                Clear History
              </button>
            }
          </div>

          <!-- Progress Over Time Sparkline (when 2+ runs exist) -->
          @if (historyTrendSamples().length >= 2) {
            <div class="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low px-gutter-md py-gutter-sm flex flex-col gap-1">
              <div class="flex items-center justify-between font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                <span>WPM Over Time</span>
                <span>Avg {{ state.sessionStats().avgWpm }} · Best {{ state.sessionStats().bestWpm }}</span>
              </div>
              <svg viewBox="0 0 360 52" class="w-full h-12 overflow-visible" preserveAspectRatio="none" aria-label="WPM progression over recent runs">
                <path
                  [attr.d]="historySparklinePath()"
                  fill="none"
                  [attr.stroke]="state.isDark() ? '#B8C4FF' : '#00288E'"
                  stroke-width="2.2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
              </svg>
            </div>
          }

          <!-- Run Log -->
          @if (state.history().length > 0) {
            <div class="max-h-40 overflow-y-auto flex flex-col gap-1 pr-1">
              @for (run of state.history(); track run.completedAt ?? $index) {
                <div class="flex items-center justify-between gap-gutter-sm px-gutter-sm py-1.5 rounded bg-light-surface-container-low dark:bg-dark-surface-container-low font-label text-label-sm tabular-nums">
                  <div class="flex items-center gap-gutter-sm min-w-0">
                    <span class="text-light-on-surface dark:text-dark-on-surface whitespace-nowrap">{{ run.label }}</span>
                    <span class="text-light-on-surface-variant dark:text-dark-on-surface-variant truncate">
                      {{ formatRunTime(run.completedAt) }}
                    </span>
                  </div>
                  <div class="flex items-center gap-gutter-sm shrink-0">
                    <strong class="text-light-primary dark:text-dark-primary">{{ run.netWpm }} WPM</strong>
                    <span class="text-success">{{ run.accuracyText }}</span>
                  </div>
                </div>
              }
            </div>
          } @else {
            <div class="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low p-gutter-md text-center font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              No completed runs logged yet. Finish a sprint to build your history and WPM-over-time chart locally.
            </div>
          }

          <!-- Cumulative Weak Keys -->
          <div class="mt-auto pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-col gap-gutter-xs">
            <div class="flex items-center justify-between gap-gutter-sm">
              <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Weak Keys to Drill
              </span>
              <button
                type="button"
                (click)="engine.startWeakKeyDrill()"
                class="inline-flex items-center gap-1 font-label text-label-sm text-light-primary dark:text-dark-primary hover:underline whitespace-nowrap"
              >
                <app-icon name="target" svgClass="w-3.5 h-3.5" />
                Drill Weak Keys
              </button>
            </div>
            @if (state.topWeakKeys().length > 0) {
              <div class="flex flex-wrap items-center gap-gutter-xs">
                @for (item of state.topWeakKeys(); track item.rawKey) {
                  <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container font-mono text-mono-key tabular-nums">
                    <span>{{ item.label }}</span>
                    <span class="opacity-75">×{{ item.count }}</span>
                  </span>
                }
              </div>
            } @else {
              <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                No missed keys recorded yet.
              </span>
            }
          </div>
        </section>
      </div>
    </main>
  `,
})
export class ResultsSummaryScreenComponent {
  readonly state = inject(TapForgeStateService);
  readonly engine = inject(TypingEngineService);

  readonly openSprintArena = output<void>();
  readonly nextChallenge = output<void>();

  readonly result = computed<SprintResult>(() =>
    this.state.getResultForPreset(this.state.duration(), this.state.mode())
  );

  readonly chartSamples = computed<number[]>(() => this.result().wpmSamples ?? []);

  readonly resultSplits = computed(() => {
    const res = this.result();
    if (res.splits && res.splits.length > 0) return res.splits;
    const third = Math.max(1, Math.round(res.duration / 3));
    return [
      { label: `0–${third}s`, wpm: res.netWpm },
      { label: `${third}–${third * 2}s`, wpm: res.netWpm },
      { label: `${third * 2}–${res.duration}s`, wpm: res.netWpm },
    ];
  });

  readonly presetRows = computed(() =>
    FEATURED_PRESETS.map((preset) => ({
      preset,
      stats: this.state.getResultForPreset(preset.duration, preset.mode),
      hasSaved: this.state.hasSavedResult(preset.duration, preset.mode),
      isSelected: this.state.duration() === preset.duration && this.state.mode() === preset.mode,
    }))
  );

  readonly historyTrendSamples = computed<number[]>(() =>
    this.state
      .history()
      .slice(0, 15)
      .reverse()
      .map((r) => r.netWpm)
  );

  readonly historySparklinePath = computed(() => {
    const values = this.historyTrendSamples();
    if (values.length < 2) return '';
    const maxVal = Math.max(10, ...values);
    const minVal = Math.max(0, Math.min(...values) - 10);
    const range = Math.max(10, maxVal - minVal);
    const stepX = 360 / Math.max(1, values.length - 1);
    return values
      .map((v, i) => {
        const x = Math.round(i * stepX * 10) / 10;
        const y = Math.round((46 - ((v - minVal) / range) * 40) * 10) / 10;
        return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
      })
      .join(' ');
  });

  selectPreset(preset: PresetRow): void {
    this.state.setDuration(preset.duration);
    this.state.setMode(preset.mode);
  }

  formatRunTime(timestamp?: number): string {
    if (!timestamp) return '';
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
}
