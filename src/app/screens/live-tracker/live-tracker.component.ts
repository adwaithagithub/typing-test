import { Component, inject, output } from '@angular/core';
import { TapForgeStateService } from '../../services/tapforge-state.service';
import { TypingEngineService } from '../../services/typing-engine.service';
import { WpmArcGaugeComponent } from '../../components/wpm-arc-gauge/wpm-arc-gauge.component';
import { IconComponent } from '../../components/icon/icon.component';
import { TypingStageComponent } from '../../components/typing-stage/typing-stage.component';

@Component({
  selector: 'app-live-tracker-screen',
  imports: [WpmArcGaugeComponent, IconComponent, TypingStageComponent],
  template: `
    <main class="flex-1 flex flex-col justify-center gap-gutter-lg">
      <!-- Focused Hero Intro -->
      @if (!state.zenMode()) {
        <header class="text-center flex flex-col items-center gap-gutter-xs">
          <h2 class="font-display text-headline-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface tracking-tight text-balance">
            Test your typing skills
          </h2>
          <p class="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-lg text-balance">
            Track your live WPM pace against your {{ state.targetWpm() }} WPM target with real-time precision.
          </p>
        </header>
      }

      <!-- Real-Time WPM Tracker Deck (Arc Gauge + Live Telemetry) -->
      @if (!state.zenMode()) {
        <section aria-label="Real-time WPM tracker">
          <article class="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-md border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md md:p-gutter-lg shadow-sm flex flex-col md:flex-row items-center justify-between gap-gutter-lg">
            <!-- Animated WPM Arc Gauge -->
            <app-wpm-arc-gauge
              [wpm]="engine.liveWpm()"
              [tier]="engine.speedTier()"
              [isDark]="state.isDark()"
              [targetWpm]="state.targetWpm()"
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
      }

      <!-- Full-Width Typing Stage -->
      <app-typing-stage
        idleHint="Smooth caret tracks every keystroke"
        activeHint="Live WPM updates every beat"
        ariaLabel="Typing test area. Start typing to begin tracking live WPM."
        [showInlineStreak]="true"
        [includePeakInSummary]="true"
        [caretStyle]="state.caretStyle()"
        [zenMode]="state.zenMode()"
        (exitZen)="state.setZenMode(false)"
        (viewResults)="viewResults.emit()"
        (nextChallenge)="engine.reset(true)"
      />

      <!-- Subtle Scroll Cue for Below-the-Fold Panels -->
      @if (!state.zenMode()) {
        <div class="flex justify-center">
          <button
            type="button"
            (click)="scrollToDetails.emit()"
            class="inline-flex items-center gap-1.5 px-gutter-sm py-1 rounded-full font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
          >
            <span>Scroll for pace chart &amp; breakdown</span>
            <app-icon name="chevron-down" svgClass="w-3.5 h-3.5" />
          </button>
        </div>
      }
    </main>
  `,
})
export class LiveTrackerScreenComponent {
  readonly state = inject(TapForgeStateService);
  readonly engine = inject(TypingEngineService);
  readonly viewResults = output<void>();
  readonly scrollToDetails = output<void>();
}
