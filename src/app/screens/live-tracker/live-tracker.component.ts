import { Component, inject, output } from '@angular/core';
import { TapForgeStateService } from '../../services/tapforge-state.service';
import { TypingEngineService } from '../../services/typing-engine.service';
import { WpmArcGaugeComponent } from '../../components/wpm-arc-gauge/wpm-arc-gauge.component';
import { TypingStageComponent } from '../../components/typing-stage/typing-stage.component';

@Component({
  selector: 'app-live-tracker-screen',
  imports: [WpmArcGaugeComponent, TypingStageComponent],
  template: `
    <main class="flex-1 flex flex-col justify-center gap-gutter-lg">
      <!-- Real-Time WPM Tracker Deck (Arc Gauge + Live Telemetry) -->
      <section aria-label="Real-time WPM tracker">
        <article class="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-md border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md md:p-gutter-lg shadow-sm flex flex-col md:flex-row items-center justify-between gap-gutter-lg">
          <!-- Animated WPM Arc Gauge -->
          <app-wpm-arc-gauge
            [wpm]="engine.liveWpm()"
            [tier]="engine.speedTier()"
            [isDark]="state.isDark()"
          />

          <!-- Live Telemetry Metrics -->
          <div class="grid grid-cols-3 gap-gutter-md w-full md:w-auto md:min-w-[360px]">
            <div class="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low p-gutter-md flex flex-col items-center gap-gutter-xs">
              <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">PEAK</span>
              <span class="font-headline text-headline-lg-mobile text-light-on-surface dark:text-dark-on-surface tabular-nums leading-none">
                {{ engine.peakWpm() }}
              </span>
            </div>
            <div class="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low p-gutter-md flex flex-col items-center gap-gutter-xs">
              <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">ACCURACY</span>
              <span class="font-headline text-headline-lg-mobile text-success tabular-nums leading-none">
                {{ engine.accuracy() }}%
              </span>
            </div>
            <div class="rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low p-gutter-md flex flex-col items-center gap-gutter-xs">
              <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">TIME</span>
              <span class="font-headline text-headline-lg-mobile text-light-on-surface dark:text-dark-on-surface tabular-nums leading-none">
                {{ engine.timeLeft() }}s
              </span>
            </div>
          </div>
        </article>
      </section>

      <!-- Full-Width Typing Stage -->
      <app-typing-stage
        idleHint="Smooth caret tracks every keystroke"
        activeHint="Live WPM updates every beat"
        ariaLabel="Typing test area. Start typing to begin tracking live WPM."
        [showInlineStreak]="true"
        [includePeakInSummary]="true"
        (viewResults)="viewResults.emit()"
        (nextChallenge)="engine.reset(true)"
      />
    </main>
  `,
})
export class LiveTrackerScreenComponent {
  readonly state = inject(TapForgeStateService);
  readonly engine = inject(TypingEngineService);
  readonly viewResults = output<void>();
}
