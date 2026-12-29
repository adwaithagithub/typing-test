import { Component, ElementRef, HostListener, computed, effect, inject, signal, untracked, viewChild } from '@angular/core';
import {
  ScreenId,
  TestDuration,
  TestMode,
} from './models/tapforge.model';
import { TapForgeStateService } from './services/tapforge-state.service';
import { TypingEngineService } from './services/typing-engine.service';
import { HeaderComponent } from './components/header/header.component';
import { FooterDockComponent } from './components/footer-dock/footer-dock.component';
import { ResultModalComponent } from './components/result-modal/result-modal.component';
import { CustomTextModalComponent } from './components/custom-text-modal/custom-text-modal.component';
import { SprintInsightsComponent } from './components/sprint-insights/sprint-insights.component';
import { TrackerInsightsComponent } from './components/tracker-insights/tracker-insights.component';
import { RevealOnScrollDirective } from './directives/reveal-on-scroll.directive';
import { SprintArenaScreenComponent } from './screens/sprint-arena/sprint-arena.component';
import { LiveTrackerScreenComponent } from './screens/live-tracker/live-tracker.component';
import { ResultsSummaryScreenComponent } from './screens/results-summary/results-summary.component';

@Component({
  selector: 'app-root',
  imports: [
    HeaderComponent,
    FooterDockComponent,
    ResultModalComponent,
    CustomTextModalComponent,
    SprintInsightsComponent,
    TrackerInsightsComponent,
    RevealOnScrollDirective,
    SprintArenaScreenComponent,
    LiveTrackerScreenComponent,
    ResultsSummaryScreenComponent,
  ],
  template: `
    <div class="max-w-5xl mx-auto px-gutter-md md:px-page-margin">
      <!-- First Fold: Full-Viewport Typing Workspace -->
      <div class="min-h-screen flex flex-col justify-between py-gutter-md md:py-gutter-lg gap-gutter-lg">
        @if (!state.zenMode()) {
          <app-header
            [activeScreen]="state.activeScreen()"
            [isDark]="state.isDark()"
            [targetLabel]="headerTargetLabel()"
            [comboLabel]="headerComboLabel()"
            [showDemoButton]="state.activeScreen() !== 'results'"
            [demoRunning]="engine.demoRunning()"
            [streakPopTick]="engine.streakPopTick()"
            [dailyStreakCount]="state.dailyStreakCount()"
            (screenChange)="onScreenChange($event)"
            (demoClick)="engine.toggleDemo()"
            (themeToggle)="state.toggleTheme()"
          />
        }

        @switch (state.activeScreen()) {
          @case ('sprint') {
            <app-sprint-arena-screen
              (viewResults)="onScreenChange('results')"
              (scrollToDetails)="scrollToDetails()"
            />
          }
          @case ('tracker') {
            <app-live-tracker-screen
              (viewResults)="onScreenChange('results')"
              (scrollToDetails)="scrollToDetails()"
            />
          }
          @case ('results') {
            <app-results-summary-screen
              (openSprintArena)="onOpenSprintArena()"
              (nextChallenge)="onNextChallengeFromResults()"
            />
          }
        }

        @if (!state.zenMode()) {
          <app-footer-dock
            [duration]="state.duration()"
            [mode]="state.mode()"
            [punctuationEnabled]="state.punctuationEnabled()"
            [numbersEnabled]="state.numbersEnabled()"
            [actionLabel]="state.activeScreen() === 'results' ? 'New Sprint' : 'Restart Sprint'"
            (durationChange)="onDurationChange($event)"
            (modeChange)="onModeChange($event)"
            (customModeClick)="openCustomModal()"
            (punctuationToggle)="onTogglePunctuation()"
            (numbersToggle)="onToggleNumbers()"
            (actionClick)="onFooterAction()"
          />
        }
      </div>

      <!-- Below-the-Fold Insights & Controls (revealed only on scroll) -->
      @if (!state.zenMode() && state.activeScreen() !== 'results') {
        <div
          #detailsSection
          appRevealOnScroll
          class="pt-gutter-xl pb-gutter-xl"
        >
          @if (state.activeScreen() === 'sprint') {
            <app-sprint-insights
              (viewResults)="onScreenChange('results')"
              (scrollToTop)="scrollToTop()"
            />
          } @else if (state.activeScreen() === 'tracker') {
            <app-tracker-insights
              (scrollToTop)="scrollToTop()"
            />
          }
        </div>
      }
    </div>

    @if (showResultModal() && engine.lastResult(); as completedResult) {
      <app-result-modal
        [result]="completedResult"
        (closeModal)="closeResultModal()"
        (retry)="onRetryFromModal()"
        (nextChallenge)="onNextFromModal()"
        (viewSummary)="onViewResultsFromModal()"
      />
    }

    @if (showCustomModal()) {
      <app-custom-text-modal
        [initialText]="state.customText()"
        (closeModal)="closeCustomModal()"
        (saveText)="onSaveCustomText($event)"
      />
    }
  `,
})
export class AppComponent {
  readonly state = inject(TapForgeStateService);
  readonly engine = inject(TypingEngineService);
  readonly showResultModal = signal<boolean>(false);
  readonly showCustomModal = signal<boolean>(false);

  private readonly detailsSectionRef = viewChild<ElementRef<HTMLDivElement>>('detailsSection');

  constructor() {
    effect(() => {
      const result = this.engine.lastResult();
      if (result && untracked(() => this.state.activeScreen()) !== 'results') {
        this.showResultModal.set(true);
      } else if (!result) {
        this.showResultModal.set(false);
      }
    });
  }

  readonly headerTargetLabel = computed(() => {
    if (this.state.activeScreen() === 'tracker') {
      return this.engine.paceDeltaText();
    }
    return `Target ${this.state.targetWpm()} WPM`;
  });

  readonly headerComboLabel = computed(() => {
    if (this.state.activeScreen() === 'results') {
      return this.state.getResultForPreset(this.state.duration(), this.state.mode()).comboText;
    }
    return this.engine.comboText();
  });

  @HostListener('document:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (this.showCustomModal()) {
      if (event.key === 'Escape') {
        event.preventDefault();
        this.closeCustomModal();
      }
      return;
    }

    if (this.showResultModal()) {
      if (event.key === 'Escape') {
        event.preventDefault();
        this.closeResultModal();
      } else if (event.key === 'Enter') {
        event.preventDefault();
        this.onNextFromModal();
      }
      return;
    }

    if (this.state.activeScreen() === 'results') {
      return;
    }

    if (event.key === 'Escape') {
      if (this.state.zenMode()) {
        this.state.setZenMode(false);
      } else {
        this.engine.reset(false);
      }
      return;
    }

    if (event.isComposing || event.ctrlKey || event.metaKey || event.altKey) {
      return;
    }

    if (event.key === 'Backspace') {
      event.preventDefault();
      this.engine.markKeydownHandled();
      this.engine.handleBackspace();
      return;
    }

    if (event.key.length === 1) {
      event.preventDefault();
      const activeEl = document.activeElement as HTMLElement | null;
      if (activeEl && activeEl.tagName === 'BUTTON') {
        activeEl.blur();
      }
      this.engine.markKeydownHandled();
      this.engine.handleCharInput(event.key);
    }
  }

  closeResultModal(): void {
    this.showResultModal.set(false);
  }

  openCustomModal(): void {
    this.showResultModal.set(false);
    this.engine.stopDemo();
    this.showCustomModal.set(true);
  }

  closeCustomModal(): void {
    this.showCustomModal.set(false);
  }

  onSaveCustomText(text: string): void {
    this.state.setCustomText(text);
    this.state.setMode('custom');
    this.showCustomModal.set(false);
    this.engine.reset(false, this.state.duration(), 'custom');
    if (this.state.activeScreen() === 'results') {
      this.state.setScreen('sprint');
    }
  }

  onTogglePunctuation(): void {
    this.state.togglePunctuation();
    if (this.state.activeScreen() !== 'results' && this.state.mode() === 'words') {
      this.engine.reset(false, this.state.duration(), 'words');
    }
  }

  onToggleNumbers(): void {
    this.state.toggleNumbers();
    if (this.state.activeScreen() !== 'results' && this.state.mode() === 'words') {
      this.engine.reset(false, this.state.duration(), 'words');
    }
  }

  onRetryFromModal(): void {
    this.showResultModal.set(false);
    this.engine.reset(false);
  }

  onNextFromModal(): void {
    this.showResultModal.set(false);
    this.engine.reset(true);
  }

  onViewResultsFromModal(): void {
    this.showResultModal.set(false);
    this.engine.stopDemo();
    this.state.setScreen('results');
  }

  onScreenChange(screen: ScreenId): void {
    if (screen === this.state.activeScreen()) return;
    this.showResultModal.set(false);
    if (screen === 'results') {
      this.engine.stopDemo();
    } else if (this.state.activeScreen() === 'results') {
      this.engine.reset(false);
    }
    this.state.setScreen(screen);
  }

  onDurationChange(duration: TestDuration): void {
    this.showResultModal.set(false);
    this.state.setDuration(duration);
    if (this.state.activeScreen() !== 'results') {
      this.engine.reset(false, duration, this.state.mode());
    }
  }

  onModeChange(mode: TestMode): void {
    this.showResultModal.set(false);
    this.state.setMode(mode);
    if (this.state.activeScreen() !== 'results') {
      this.engine.reset(false, this.state.duration(), mode);
    }
  }

  onFooterAction(): void {
    this.showResultModal.set(false);
    if (this.state.activeScreen() === 'results') {
      this.engine.reset(true);
      this.state.setScreen('tracker');
    } else {
      this.engine.reset(false);
    }
  }

  onOpenSprintArena(): void {
    this.showResultModal.set(false);
    this.engine.reset(false);
    this.state.setScreen('sprint');
  }

  onNextChallengeFromResults(): void {
    this.showResultModal.set(false);
    this.engine.reset(true);
    this.state.setScreen('tracker');
    this.scrollToTop();
  }

  scrollToDetails(): void {
    this.detailsSectionRef()?.nativeElement.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  }

  scrollToTop(): void {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }
}
