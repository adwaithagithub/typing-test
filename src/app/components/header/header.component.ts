import { Component, computed, effect, input, output, signal } from '@angular/core';
import { ScreenId, TARGET_WPM } from '../../models/tapforge.model';
import { IconComponent, IconName } from '../icon/icon.component';

@Component({
  selector: 'app-header',
  imports: [IconComponent],
  template: `
    <header class="flex flex-wrap items-center justify-between gap-gutter-md">
      <!-- Brand Zone -->
      <div class="flex items-center gap-gutter-sm shrink-0">
        <button
          type="button"
          (click)="screenChange.emit('sprint')"
          aria-label="Go to TapForge Sprint Arena"
          class="w-10 h-10 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center shadow-sm hover:bg-light-primary-container dark:hover:bg-dark-primary-container transition-colors duration-key-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
        >
          <app-icon [name]="brandIcon()" [filled]="true" svgClass="w-5 h-5" />
        </button>
        <div>
          <h1 class="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface leading-none whitespace-nowrap">
            TapForge
          </h1>
          <p class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap mt-0.5">
            {{ subtitle() }}
          </p>
        </div>
      </div>

      <!-- Screen Navigation -->
      <nav aria-label="TapForge views" class="order-3 md:order-2 w-full md:w-auto flex items-center justify-center md:justify-start">
        <div class="inline-flex items-center gap-gutter-xs p-gutter-xs rounded-full bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
          @for (item of navItems; track item.id) {
            <button
              type="button"
              (click)="screenChange.emit(item.id)"
              [attr.aria-current]="activeScreen() === item.id ? 'page' : null"
              class="inline-flex items-center justify-center h-8 px-gutter-md rounded-full font-label text-label-sm whitespace-nowrap shrink-0 transition-colors duration-key-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
              [class]="activeScreen() === item.id
                ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary shadow-sm'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'"
            >
              {{ item.label }}
            </button>
          }
        </div>
      </nav>

      <!-- Right Telemetry & Actions -->
      <div class="order-2 md:order-3 flex flex-wrap items-center gap-gutter-sm shrink-0">
        <!-- Daily Streak Badge (local) -->
        @if (dailyStreakCount() > 0) {
          <span
            role="status"
            aria-label="Daily practice streak"
            class="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant whitespace-nowrap shrink-0"
          >
            <app-icon name="calendar" svgClass="w-3.5 h-3.5 text-light-primary dark:text-dark-primary" />
            <span class="font-label text-label-sm tabular-nums">{{ dailyStreakCount() }}d</span>
          </span>
        }

        <!-- Target / Pace Delta Badge -->
        <span
          role="status"
          class="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container whitespace-nowrap shrink-0"
        >
          <app-icon name="flag" svgClass="w-3.5 h-3.5" />
          <span class="font-label text-label-sm tabular-nums">{{ targetLabel() }}</span>
        </span>

        <!-- Combo Streak Badge -->
        <span
          role="status"
          class="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full bg-streak text-on-streak whitespace-nowrap shrink-0"
          [class.animate-streak-pop]="popActive()"
        >
          <app-icon name="flame" [filled]="true" svgClass="w-3.5 h-3.5" />
          <span class="font-label text-label-sm tabular-nums">{{ comboLabel() }}</span>
        </span>

        <!-- Watch Demo Button (Sprint & Tracker screens) -->
        @if (showDemoButton()) {
          <button
            type="button"
            (click)="demoClick.emit()"
            class="inline-flex items-center justify-center gap-gutter-xs h-9 px-gutter-md rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-primary dark:text-dark-primary border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low active:translate-y-0.5 transition-transform duration-key-press ease-key-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary whitespace-nowrap shrink-0"
          >
            <app-icon [name]="demoRunning() ? 'square' : 'play'" svgClass="w-3.5 h-3.5" />
            <span class="font-label text-label-lg">{{ demoRunning() ? 'Stop Demo' : 'Watch Demo' }}</span>
          </button>
        }

        <!-- Theme Toggle Button -->
        <button
          type="button"
          (click)="themeToggle.emit()"
          [attr.aria-label]="isDark() ? 'Switch to light theme' : 'Switch to dark theme'"
          class="inline-flex items-center justify-center w-9 h-9 rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface-variant dark:text-dark-on-surface-variant border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low hover:text-light-primary dark:hover:text-dark-primary active:translate-y-0.5 transition-transform duration-key-press ease-key-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary shrink-0"
        >
          <app-icon [name]="isDark() ? 'sun' : 'moon'" svgClass="w-4 h-4" />
        </button>
      </div>
    </header>
  `,
})
export class HeaderComponent {
  readonly activeScreen = input.required<ScreenId>();
  readonly isDark = input.required<boolean>();
  readonly targetLabel = input<string>(`Target ${TARGET_WPM} WPM`);
  readonly comboLabel = input<string>('Combo x1');
  readonly showDemoButton = input<boolean>(false);
  readonly demoRunning = input<boolean>(false);
  readonly streakPopTick = input<number>(0);
  readonly dailyStreakCount = input<number>(0);

  readonly screenChange = output<ScreenId>();
  readonly demoClick = output<void>();
  readonly themeToggle = output<void>();

  readonly navItems: { id: ScreenId; label: string }[] = [
    { id: 'sprint', label: 'Sprint Arena' },
    { id: 'tracker', label: 'Live Tracker' },
    { id: 'results', label: 'Results' },
  ];

  readonly popActive = signal<boolean>(false);
  private popTimer: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    effect(() => {
      const tick = this.streakPopTick();
      if (tick > 0) {
        if (this.popTimer) clearTimeout(this.popTimer);
        this.popActive.set(false);
        queueMicrotask(() => {
          this.popActive.set(true);
          this.popTimer = setTimeout(() => this.popActive.set(false), 260);
        });
      }
    });
  }

  readonly brandIcon = computed<IconName>(() =>
    this.activeScreen() === 'sprint' ? 'keyboard' : 'speed'
  );

  readonly subtitle = computed(() => {
    switch (this.activeScreen()) {
      case 'sprint':
        return 'Precision Speed Challenges';
      case 'tracker':
        return 'Live WPM Tracker';
      case 'results':
        return 'Results Summary';
    }
  });
}
