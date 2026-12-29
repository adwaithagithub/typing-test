import { Component, computed, inject, output } from '@angular/core';
import { TapForgeStateService } from '../../services/tapforge-state.service';
import { IconComponent } from '../../components/icon/icon.component';

@Component({
  selector: 'app-results-summary-screen',
  imports: [IconComponent],
  template: `
    <main class="flex-1 flex flex-col items-center justify-center">
      <!-- Simple Result Summary Card -->
      <section
        aria-label="Sprint result overview"
        class="animate-surface-enter w-full max-w-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-lg border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg md:p-gutter-xl shadow-sm flex flex-col gap-gutter-lg"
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
        <div class="flex items-center gap-gutter-md py-gutter-sm">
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
        <div class="grid grid-cols-3 gap-gutter-sm sm:gap-gutter-md">
          <div class="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low p-gutter-md flex flex-col gap-gutter-xs">
            <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Accuracy</span>
            <span class="font-headline text-headline-lg-mobile text-success tabular-nums leading-none">
              {{ result().accuracyText }}
            </span>
            <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
              {{ result().correctChars }} / {{ result().correctChars + result().missedChars }}
            </span>
          </div>

          <div class="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low p-gutter-md flex flex-col gap-gutter-xs">
            <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Raw Speed</span>
            <span class="font-headline text-headline-lg-mobile text-light-on-surface dark:text-dark-on-surface tabular-nums leading-none">
              {{ result().rawWpm }}
            </span>
            <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">WPM gross</span>
          </div>

          <div class="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low p-gutter-md flex flex-col gap-gutter-xs">
            <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Best Streak</span>
            <span class="font-headline text-headline-lg-mobile text-light-on-surface dark:text-dark-on-surface tabular-nums leading-none">
              {{ result().bestStreak }}
            </span>
            <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">clean chars</span>
          </div>
        </div>

        <!-- Actions -->
        <div class="flex flex-wrap items-center justify-end gap-gutter-sm pt-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant">
          <button
            type="button"
            (click)="openSprintArena.emit()"
            class="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low active:translate-y-0.5 transition-transform duration-key-press ease-key-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary whitespace-nowrap"
          >
            <span class="font-label text-label-lg">Open Sprint Arena</span>
          </button>

          <button
            type="button"
            (click)="nextChallenge.emit()"
            class="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow-sm border border-light-primary dark:border-dark-primary hover:bg-light-primary-container dark:hover:bg-dark-primary-container active:translate-y-0.5 transition-transform duration-key-press ease-key-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary whitespace-nowrap"
          >
            <span class="font-label text-label-lg">Next Challenge</span>
          </button>
        </div>
      </section>
    </main>
  `,
})
export class ResultsSummaryScreenComponent {
  readonly state = inject(TapForgeStateService);

  readonly openSprintArena = output<void>();
  readonly nextChallenge = output<void>();

  readonly result = computed(() =>
    this.state.getResultForPreset(this.state.duration(), this.state.mode())
  );
}
