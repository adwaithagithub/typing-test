import { Component, computed, inject, output } from '@angular/core';
import { TapForgeStateService } from '../../services/tapforge-state.service';
import { TypingEngineService } from '../../services/typing-engine.service';
import { IconComponent } from '../icon/icon.component';
import { FocusControlsComponent } from '../focus-controls/focus-controls.component';

@Component({
  selector: 'app-sprint-insights',
  imports: [IconComponent, FocusControlsComponent],
  template: `
    <section aria-label="Practice insights and focus controls" class="grid grid-cols-1 lg:grid-cols-2 gap-gutter-md">
      <!-- Left: Weak Keys & Recent Progress -->
      <article class="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-md border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md shadow-sm flex flex-col gap-gutter-md h-full">
        <div class="flex items-center justify-between gap-gutter-sm">
          <div class="flex items-center gap-gutter-xs">
            <app-icon name="target" svgClass="w-4 h-4 text-light-primary dark:text-dark-primary" />
            <h2 class="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">
              Weak Keys &amp; Practice
            </h2>
          </div>
          @if (state.topWeakKeys().length > 0) {
            <button
              type="button"
              (click)="state.clearWeakKeys()"
              class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-error dark:hover:text-dark-error transition-colors"
            >
              Clear
            </button>
          }
        </div>

        <!-- Compact Local Stats Strip -->
        <div class="grid grid-cols-3 gap-gutter-sm">
          <div class="rounded bg-light-surface-container-low dark:bg-dark-surface-container-low px-gutter-sm py-gutter-xs flex flex-col">
            <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Daily Streak</span>
            <span class="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface tabular-nums leading-tight">
              {{ state.dailyStreakCount() }}d
            </span>
          </div>
          <div class="rounded bg-light-surface-container-low dark:bg-dark-surface-container-low px-gutter-sm py-gutter-xs flex flex-col">
            <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Runs Logged</span>
            <span class="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface tabular-nums leading-tight">
              {{ state.sessionStats().completedCount }}
            </span>
          </div>
          <div class="rounded bg-light-surface-container-low dark:bg-dark-surface-container-low px-gutter-sm py-gutter-xs flex flex-col">
            <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">Best WPM</span>
            <span class="font-headline text-title-lg text-light-primary dark:text-dark-primary tabular-nums leading-tight">
              {{ state.sessionStats().bestWpm }}
            </span>
          </div>
        </div>

        <!-- Cumulative Weak Keys -->
        <div class="flex flex-col gap-gutter-xs">
          <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Most Missed Keys
          </span>
          @if (state.topWeakKeys().length > 0) {
            <div class="flex flex-wrap items-center gap-gutter-xs">
              @for (item of state.topWeakKeys(); track item.rawKey) {
                <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container font-mono text-mono-key tabular-nums">
                  <span>{{ item.label }}</span>
                  <span class="opacity-75">×{{ item.count }}</span>
                </span>
              }
            </div>
          } @else {
            <p class="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Finish a sprint to track missed keys and unlock targeted drills.
            </p>
          }
        </div>

        <!-- Recent Sprints Snippet -->
        @if (recentRuns().length > 0) {
          <div class="flex flex-col gap-gutter-xs pt-gutter-xs border-t border-light-outline-variant dark:border-dark-outline-variant">
            <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Recent Sprints
            </span>
            <div class="flex flex-col gap-1">
              @for (run of recentRuns(); track run.completedAt ?? $index) {
                <div class="flex items-center justify-between text-label-sm font-label tabular-nums py-1 px-gutter-sm rounded bg-light-surface-container-low dark:bg-dark-surface-container-low">
                  <span class="text-light-on-surface dark:text-dark-on-surface">{{ run.label }}</span>
                  <span class="text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    <strong class="text-light-primary dark:text-dark-primary">{{ run.netWpm }}</strong> WPM · {{ run.accuracyText }}
                  </span>
                </div>
              }
            </div>
          </div>
        }

        <!-- Drill Weak Keys Action -->
        <div class="mt-auto pt-gutter-xs flex items-center justify-between gap-gutter-sm">
          <button
            type="button"
            (click)="onStartDrill()"
            class="inline-flex items-center justify-center gap-gutter-xs h-9 px-gutter-md rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow-sm border border-light-primary dark:border-dark-primary hover:bg-light-primary-container dark:hover:bg-dark-primary-container active:translate-y-0.5 transition-transform duration-key-press ease-key-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary whitespace-nowrap"
          >
            <app-icon name="target" svgClass="w-4 h-4" />
            <span class="font-label text-label-sm">Drill Weak Keys</span>
          </button>
          <button
            type="button"
            (click)="viewResults.emit()"
            class="font-label text-label-sm text-light-primary dark:text-dark-primary hover:underline whitespace-nowrap"
          >
            View Full Log
          </button>
        </div>
      </article>

      <!-- Right: Focus & Feel Controls -->
      <app-focus-controls />
    </section>
  `,
})
export class SprintInsightsComponent {
  readonly state = inject(TapForgeStateService);
  readonly engine = inject(TypingEngineService);
  readonly viewResults = output<void>();
  readonly scrollToTop = output<void>();

  readonly recentRuns = computed(() => this.state.history().slice(0, 3));

  onStartDrill(): void {
    this.engine.startWeakKeyDrill();
    this.scrollToTop.emit();
  }
}
