import { Component, input, output } from '@angular/core';
import { TestDuration, TestMode } from '../../models/tapforge.model';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'app-footer-dock',
  imports: [IconComponent],
  template: `
    <footer class="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant">
      <div class="flex flex-wrap items-center gap-gutter-sm">
        <!-- Duration Tabs -->
        <div role="tablist" aria-label="Sprint duration" class="inline-flex items-center gap-gutter-xs p-gutter-xs rounded-full bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
          @for (d of durations; track d) {
            <button
              role="tab"
              type="button"
              [attr.aria-selected]="duration() === d"
              (click)="durationChange.emit(d)"
              class="inline-flex items-center justify-center h-8 px-gutter-md rounded-full transition-colors duration-key-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary whitespace-nowrap shrink-0"
              [class]="duration() === d
                ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow-sm'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'"
            >
              <span class="font-label text-label-lg tabular-nums">{{ d }}s</span>
            </button>
          }
        </div>

        <!-- Mode Tabs -->
        <div role="tablist" aria-label="Challenge mode" class="inline-flex flex-wrap items-center gap-gutter-xs p-gutter-xs rounded-full bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
          <button
            role="tab"
            type="button"
            [attr.aria-selected]="mode() === 'sprint'"
            (click)="modeChange.emit('sprint')"
            class="inline-flex items-center justify-center h-8 gap-gutter-xs px-gutter-md rounded-full transition-colors duration-key-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary whitespace-nowrap shrink-0"
            [class]="mode() === 'sprint'
              ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow-sm'
              : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'"
          >
            <app-icon name="bolt" svgClass="w-3.5 h-3.5" />
            <span class="font-label text-label-sm">Sprint</span>
          </button>

          <button
            role="tab"
            type="button"
            [attr.aria-selected]="mode() === 'words'"
            (click)="modeChange.emit('words')"
            class="inline-flex items-center justify-center h-8 gap-gutter-xs px-gutter-md rounded-full transition-colors duration-key-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary whitespace-nowrap shrink-0"
            [class]="mode() === 'words'
              ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow-sm'
              : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'"
          >
            <app-icon name="shuffle" svgClass="w-3.5 h-3.5" />
            <span class="font-label text-label-sm">Words</span>
          </button>

          <button
            role="tab"
            type="button"
            [attr.aria-selected]="mode() === 'quotes'"
            (click)="modeChange.emit('quotes')"
            class="inline-flex items-center justify-center h-8 gap-gutter-xs px-gutter-md rounded-full transition-colors duration-key-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary whitespace-nowrap shrink-0"
            [class]="mode() === 'quotes'
              ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow-sm'
              : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'"
          >
            <app-icon name="quote" svgClass="w-3.5 h-3.5" />
            <span class="font-label text-label-sm">Quotes</span>
          </button>

          <button
            role="tab"
            type="button"
            [attr.aria-selected]="mode() === 'code'"
            (click)="modeChange.emit('code')"
            class="inline-flex items-center justify-center h-8 gap-gutter-xs px-gutter-md rounded-full transition-colors duration-key-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary whitespace-nowrap shrink-0"
            [class]="mode() === 'code'
              ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow-sm'
              : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'"
          >
            <app-icon name="code" svgClass="w-3.5 h-3.5" />
            <span class="font-label text-label-sm">Code</span>
          </button>

          <button
            role="tab"
            type="button"
            [attr.aria-selected]="mode() === 'custom'"
            (click)="customModeClick.emit()"
            class="inline-flex items-center justify-center h-8 gap-gutter-xs px-gutter-md rounded-full transition-colors duration-key-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary whitespace-nowrap shrink-0"
            [class]="mode() === 'custom'
              ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow-sm'
              : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'"
          >
            <app-icon name="file-text" svgClass="w-3.5 h-3.5" />
            <span class="font-label text-label-sm">Custom</span>
          </button>

          @if (mode() === 'drill') {
            <span class="inline-flex items-center h-8 gap-gutter-xs px-gutter-md rounded-full bg-streak text-on-streak font-label text-label-sm whitespace-nowrap shrink-0">
              <app-icon name="target" svgClass="w-3.5 h-3.5" />
              Drill
            </span>
          }
        </div>

        <!-- Word Generator Modifiers -->
        @if (mode() === 'words') {
          <div class="inline-flex items-center gap-gutter-xs">
            <button
              type="button"
              (click)="punctuationToggle.emit()"
              [attr.aria-pressed]="punctuationEnabled()"
              class="inline-flex items-center gap-1 h-8 px-gutter-sm rounded border font-label text-label-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary whitespace-nowrap shrink-0"
              [class]="punctuationEnabled()
                ? 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container border-light-primary/30 dark:border-dark-primary/30'
                : 'bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface-variant dark:text-dark-on-surface-variant border-light-outline-variant dark:border-dark-outline-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'"
            >
              <app-icon name="type" svgClass="w-3.5 h-3.5" />
              Punctuation
            </button>
            <button
              type="button"
              (click)="numbersToggle.emit()"
              [attr.aria-pressed]="numbersEnabled()"
              class="inline-flex items-center gap-1 h-8 px-gutter-sm rounded border font-label text-label-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary whitespace-nowrap shrink-0"
              [class]="numbersEnabled()
                ? 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container border-light-primary/30 dark:border-dark-primary/30'
                : 'bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface-variant dark:text-dark-on-surface-variant border-light-outline-variant dark:border-dark-outline-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'"
            >
              <app-icon name="hash" svgClass="w-3.5 h-3.5" />
              Numbers
            </button>
          </div>
        }
      </div>

      <!-- Reset / New Sprint Dock -->
      <div class="flex items-center gap-gutter-sm">
        <button
          type="button"
          (click)="actionClick.emit()"
          class="inline-flex items-center justify-center gap-gutter-sm h-9 px-gutter-md rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-primary dark:text-dark-primary border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low active:translate-y-0.5 transition-transform duration-key-press ease-key-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary whitespace-nowrap shrink-0"
        >
          <app-icon name="refresh" svgClass="w-4 h-4" />
          <span class="font-label text-label-lg">{{ actionLabel() }}</span>
        </button>
      </div>
    </footer>
  `,
})
export class FooterDockComponent {
  readonly duration = input.required<TestDuration>();
  readonly mode = input.required<TestMode>();
  readonly actionLabel = input<string>('Restart Sprint');
  readonly punctuationEnabled = input<boolean>(false);
  readonly numbersEnabled = input<boolean>(false);

  readonly durationChange = output<TestDuration>();
  readonly modeChange = output<TestMode>();
  readonly customModeClick = output<void>();
  readonly punctuationToggle = output<void>();
  readonly numbersToggle = output<void>();
  readonly actionClick = output<void>();

  readonly durations: TestDuration[] = [15, 30, 60];
}
