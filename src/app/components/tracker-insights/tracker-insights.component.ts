import { Component, inject, output } from '@angular/core';
import { TapForgeStateService } from '../../services/tapforge-state.service';
import { TypingEngineService } from '../../services/typing-engine.service';
import { PaceChartComponent } from '../pace-chart/pace-chart.component';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'app-tracker-insights',
  imports: [PaceChartComponent, IconComponent],
  template: `
    <section aria-label="Live pace curve and run breakdown" class="grid grid-cols-1 lg:grid-cols-2 gap-gutter-md">
      <!-- Left: Live Pace Curve -->
      <article class="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-md border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md shadow-sm flex flex-col h-full">
        <app-pace-chart
          [samples]="engine.wpmSamples()"
          [targetWpm]="state.targetWpm()"
          [isDark]="state.isDark()"
        />
      </article>

      <!-- Right: Live Run Breakdown -->
      <article class="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-md border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md shadow-sm flex flex-col gap-gutter-md h-full">
        <div class="flex items-center justify-between gap-gutter-sm">
          <div class="flex items-center gap-gutter-xs">
            <app-icon name="speed" svgClass="w-4 h-4 text-light-primary dark:text-dark-primary" />
            <h2 class="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">
              Live Run Breakdown
            </h2>
          </div>
          <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            {{ engine.paceDeltaText() }}
          </span>
        </div>

        <div class="grid grid-cols-3 gap-gutter-sm">
          <div class="rounded bg-light-surface-container-low dark:bg-dark-surface-container-low p-gutter-sm flex flex-col items-center gap-gutter-xs">
            <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">WORDS</span>
            <span class="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface tabular-nums leading-none">
              {{ engine.wordsCompleted() }}
            </span>
          </div>
          <div class="rounded bg-light-surface-container-low dark:bg-dark-surface-container-low p-gutter-sm flex flex-col items-center gap-gutter-xs">
            <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">RAW WPM</span>
            <span class="font-headline text-title-lg text-light-primary dark:text-dark-primary tabular-nums leading-none">
              {{ engine.rawWpmLive() }}
            </span>
          </div>
          <div class="rounded bg-light-surface-container-low dark:bg-dark-surface-container-low p-gutter-sm flex flex-col items-center gap-gutter-xs">
            <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">ERRORS</span>
            <span
              class="font-headline text-title-lg tabular-nums leading-none"
              [class]="engine.errorCount() > 0 ? 'text-light-error dark:text-dark-error' : 'text-success'"
            >
              {{ engine.errorCount() }}
            </span>
          </div>
        </div>

        <!-- Missed Keys This Run -->
        <div class="flex flex-col gap-gutter-xs">
          <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Missed Keys This Run
          </span>
          @if (engine.topMissedKeys().length > 0) {
            <div class="flex flex-wrap items-center gap-gutter-xs">
              @for (item of engine.topMissedKeys(); track item.rawKey) {
                <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container font-mono text-mono-key tabular-nums">
                  <span>{{ item.label }}</span>
                  <span class="opacity-75">×{{ item.count }}</span>
                </span>
              }
            </div>
          } @else {
            <span class="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Clean run so far — zero missed keys.
            </span>
          }
        </div>

        <div class="mt-auto pt-gutter-xs flex items-center justify-between gap-gutter-sm">
          <button
            type="button"
            (click)="onStartDrill()"
            class="inline-flex items-center justify-center gap-gutter-xs h-9 px-gutter-md rounded bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-primary dark:text-dark-primary border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary dark:hover:border-dark-primary transition-colors whitespace-nowrap"
          >
            <app-icon name="target" svgClass="w-4 h-4" />
            <span class="font-label text-label-sm">Drill Weak Keys</span>
          </button>
          <button
            type="button"
            (click)="onToggleZen()"
            class="inline-flex items-center gap-1 font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary transition-colors whitespace-nowrap"
          >
            <app-icon name="eye" svgClass="w-3.5 h-3.5" />
            Zen Mode
          </button>
        </div>
      </article>
    </section>
  `,
})
export class TrackerInsightsComponent {
  readonly state = inject(TapForgeStateService);
  readonly engine = inject(TypingEngineService);
  readonly scrollToTop = output<void>();

  onStartDrill(): void {
    this.engine.startWeakKeyDrill();
    this.scrollToTop.emit();
  }

  onToggleZen(): void {
    this.state.toggleZenMode();
    this.scrollToTop.emit();
  }
}
