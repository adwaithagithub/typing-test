import { Component, HostListener, computed, effect, inject, signal, untracked } from '@angular/core';
import {
  ScreenId,
  TARGET_WPM,
  TestDuration,
  TestMode,
} from './models/tapforge.model';
import { TapForgeStateService } from './services/tapforge-state.service';
import { TypingEngineService } from './services/typing-engine.service';
import { HeaderComponent } from './components/header/header.component';
import { FooterDockComponent } from './components/footer-dock/footer-dock.component';
import { ResultModalComponent } from './components/result-modal/result-modal.component';
import { SprintArenaScreenComponent } from './screens/sprint-arena/sprint-arena.component';
import { LiveTrackerScreenComponent } from './screens/live-tracker/live-tracker.component';
import { ResultsSummaryScreenComponent } from './screens/results-summary/results-summary.component';

@Component({
  selector: 'app-root',
  imports: [
    HeaderComponent,
    FooterDockComponent,
    ResultModalComponent,
    SprintArenaScreenComponent,
    LiveTrackerScreenComponent,
    ResultsSummaryScreenComponent,
  ],
  template: `
    <div class="min-h-screen flex flex-col justify-between max-w-5xl mx-auto px-gutter-md md:px-page-margin py-gutter-md md:py-gutter-lg gap-gutter-lg">
      <app-header
        [activeScreen]="state.activeScreen()"
        [isDark]="state.isDark()"
        [targetLabel]="headerTargetLabel()"
        [comboLabel]="headerComboLabel()"
        [showDemoButton]="state.activeScreen() !== 'results'"
        [demoRunning]="engine.demoRunning()"
        [streakPopTick]="engine.streakPopTick()"
        (screenChange)="onScreenChange($event)"
        (demoClick)="engine.toggleDemo()"
        (themeToggle)="state.toggleTheme()"
      />

      @switch (state.activeScreen()) {
        @case ('sprint') {
          <app-sprint-arena-screen (viewResults)="onScreenChange('results')" />
        }
        @case ('tracker') {
          <app-live-tracker-screen (viewResults)="onScreenChange('results')" />
        }
        @case ('results') {
          <app-results-summary-screen
            (openSprintArena)="onOpenSprintArena()"
            (nextChallenge)="onNextChallengeFromResults()"
          />
        }
      }

      <app-footer-dock
        [duration]="state.duration()"
        [mode]="state.mode()"
        [actionLabel]="state.activeScreen() === 'results' ? 'New Sprint' : 'Restart Sprint'"
        (durationChange)="onDurationChange($event)"
        (modeChange)="onModeChange($event)"
        (actionClick)="onFooterAction()"
      />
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
  `,
})
export class AppComponent {
  readonly state = inject(TapForgeStateService);
  readonly engine = inject(TypingEngineService);
  readonly showResultModal = signal<boolean>(false);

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
    return `Target ${TARGET_WPM} WPM`;
  });

  readonly headerComboLabel = computed(() => {
    if (this.state.activeScreen() === 'results') {
      return this.state.getResultForPreset(this.state.duration(), this.state.mode()).comboText;
    }
    return this.engine.comboText();
  });

  @HostListener('document:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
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
      this.engine.reset(false);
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
  }
}
