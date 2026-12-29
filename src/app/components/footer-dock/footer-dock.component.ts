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
        <div role="tablist" aria-label="Challenge mode" class="inline-flex items-center gap-gutter-xs p-gutter-xs rounded-full bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant">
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
            <app-icon name="bolt" svgClass="w-4 h-4" />
            <span class="font-label text-label-lg">Sprint</span>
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
            <app-icon name="quote" svgClass="w-4 h-4" />
            <span class="font-label text-label-lg">Quotes</span>
          </button>
        </div>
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

  readonly durationChange = output<TestDuration>();
  readonly modeChange = output<TestMode>();
  readonly actionClick = output<void>();

  readonly durations: TestDuration[] = [15, 30, 60];
}
