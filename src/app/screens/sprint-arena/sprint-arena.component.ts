import { Component, inject, output } from '@angular/core';
import { TapForgeStateService } from '../../services/tapforge-state.service';
import { TypingEngineService } from '../../services/typing-engine.service';
import { IconComponent } from '../../components/icon/icon.component';
import { TypingStageComponent } from '../../components/typing-stage/typing-stage.component';

@Component({
  selector: 'app-sprint-arena-screen',
  imports: [IconComponent, TypingStageComponent],
  template: `
    <main class="flex-1 flex flex-col justify-center gap-gutter-lg">
      <!-- Focused Hero Intro -->
      @if (!state.zenMode()) {
        <header class="text-center flex flex-col items-center gap-gutter-xs">
          <h2 class="font-display text-headline-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface tracking-tight text-balance">
            Test your typing skills
          </h2>
          <p class="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-lg text-balance">
            Measure your speed, sharpen your accuracy, and keep your streak alive across timed sprints.
          </p>
        </header>
      }

      <!-- Live Telemetry HUD -->
      @if (!state.zenMode()) {
        <section aria-label="Live typing metrics" class="grid grid-cols-2 md:grid-cols-4 gap-gutter-sm md:gap-gutter-md">
          <!-- WPM -->
          <article class="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-md border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-gutter-sm shadow-sm flex flex-col justify-between">
            <div class="flex items-center justify-between gap-gutter-xs">
              <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">WPM</span>
              <app-icon name="speed" svgClass="w-4 h-4 text-light-primary dark:text-dark-primary" />
            </div>
            <div class="font-display text-headline-lg-mobile md:text-headline-lg text-light-primary dark:text-dark-primary tabular-nums">
              {{ engine.liveWpm() }}
            </div>
          </article>

          <!-- Accuracy -->
          <article class="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-md border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-gutter-sm shadow-sm flex flex-col justify-between">
            <div class="flex items-center justify-between gap-gutter-xs">
              <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">ACCURACY</span>
              <app-icon name="check-circle" svgClass="w-4 h-4 text-success" />
            </div>
            <div class="font-display text-headline-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {{ engine.accuracy() }}%
            </div>
          </article>

          <!-- Streak -->
          <article class="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-md border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-gutter-sm shadow-sm flex flex-col justify-between">
            <div class="flex items-center justify-between gap-gutter-xs">
              <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">STREAK</span>
              <app-icon name="flame" [filled]="true" svgClass="w-4 h-4 text-streak" />
            </div>
            <div class="flex items-center gap-gutter-xs">
              <span class="font-display text-headline-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
                {{ engine.streak() }}
              </span>
              <span class="font-label text-label-sm text-light-secondary dark:text-dark-secondary tabular-nums">
                x{{ engine.multiplier() }}
              </span>
            </div>
          </article>

          <!-- Timer -->
          <article class="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-md border border-light-outline-variant dark:border-dark-outline-variant px-gutter-md py-gutter-sm shadow-sm flex flex-col justify-between">
            <div class="flex items-center justify-between gap-gutter-xs">
              <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">TIME LEFT</span>
              <span
                role="status"
                [attr.aria-label]="engine.started() && !engine.finished() ? 'Timer running' : 'Timer ready'"
                class="inline-block w-2.5 h-2.5 rounded-full transition-colors duration-200"
                [class]="engine.finished()
                  ? 'bg-light-primary dark:bg-dark-primary'
                  : engine.started()
                    ? 'bg-success'
                    : 'bg-light-outline-variant dark:bg-dark-outline-variant'"
              ></span>
            </div>
            <div class="font-display text-headline-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface tabular-nums">
              {{ engine.timeLeft() }}s
            </div>
          </article>
        </section>
      }

      <!-- Full-Width Typing Stage -->
      <app-typing-stage
        idleHint="Start typing or tap Watch Demo"
        activeHint="Sprint active — keep the streak alive"
        ariaLabel="Typing test area. Start typing to begin the sprint."
        [showInlineStreak]="false"
        [includePeakInSummary]="false"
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
            <span>Scroll for weak keys &amp; controls</span>
            <app-icon name="chevron-down" svgClass="w-3.5 h-3.5" />
          </button>
        </div>
      }
    </main>
  `,
})
export class SprintArenaScreenComponent {
  readonly state = inject(TapForgeStateService);
  readonly engine = inject(TypingEngineService);
  readonly viewResults = output<void>();
  readonly scrollToDetails = output<void>();
}
