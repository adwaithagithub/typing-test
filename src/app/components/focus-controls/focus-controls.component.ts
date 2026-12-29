import { Component, inject } from '@angular/core';
import { CaretStyle, TARGET_WPM_OPTIONS } from '../../models/tapforge.model';
import { TapForgeStateService } from '../../services/tapforge-state.service';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'app-focus-controls',
  imports: [IconComponent],
  template: `
    <article class="bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-md border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md shadow-sm flex flex-col gap-gutter-md h-full">
      <div class="flex items-center justify-between gap-gutter-sm">
        <div class="flex items-center gap-gutter-xs">
          <app-icon name="sliders" svgClass="w-4 h-4 text-light-primary dark:text-dark-primary" />
          <h2 class="font-title text-title-sm text-light-on-surface dark:text-dark-on-surface">
            Focus &amp; Feel
          </h2>
        </div>
        <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Saved locally
        </span>
      </div>

      <!-- Target WPM -->
      <div class="flex flex-col gap-gutter-xs">
        <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Target WPM
        </span>
        <div role="radiogroup" aria-label="Target WPM" class="grid grid-cols-4 gap-gutter-xs p-gutter-xs rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant">
          @for (opt of targetOptions; track opt) {
            <button
              type="button"
              role="radio"
              [attr.aria-checked]="state.targetWpm() === opt"
              (click)="state.setTargetWpm(opt)"
              class="h-8 rounded font-label text-label-sm tabular-nums transition-colors duration-key-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
              [class]="state.targetWpm() === opt
                ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow-sm'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'"
            >
              {{ opt }}
            </button>
          }
        </div>
      </div>

      <!-- Caret Style -->
      <div class="flex flex-col gap-gutter-xs">
        <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Caret Style
        </span>
        <div role="radiogroup" aria-label="Caret style" class="grid grid-cols-3 gap-gutter-xs p-gutter-xs rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant">
          @for (opt of caretOptions; track opt.value) {
            <button
              type="button"
              role="radio"
              [attr.aria-checked]="state.caretStyle() === opt.value"
              (click)="state.setCaretStyle(opt.value)"
              class="h-8 rounded font-label text-label-sm transition-colors duration-key-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
              [class]="state.caretStyle() === opt.value
                ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow-sm'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'"
            >
              {{ opt.label }}
            </button>
          }
        </div>
      </div>

      <!-- Sound & Zen Toggles -->
      <div class="grid grid-cols-2 gap-gutter-sm">
        <button
          type="button"
          (click)="state.toggleSound()"
          [attr.aria-pressed]="state.soundEnabled()"
          class="flex items-center justify-center gap-gutter-xs h-9 px-gutter-sm rounded border transition-colors duration-key-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
          [class]="state.soundEnabled()
            ? 'bg-light-secondary-container dark:bg-dark-secondary-container text-light-on-secondary-container dark:text-dark-on-secondary-container border-light-primary/30 dark:border-dark-primary/30'
            : 'bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface-variant dark:text-dark-on-surface-variant border-light-outline-variant dark:border-dark-outline-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'"
        >
          <app-icon [name]="state.soundEnabled() ? 'volume-2' : 'volume-x'" svgClass="w-4 h-4" />
          <span class="font-label text-label-sm">{{ state.soundEnabled() ? 'Sound On' : 'Sound Off' }}</span>
        </button>

        <button
          type="button"
          (click)="onToggleZen()"
          [attr.aria-pressed]="state.zenMode()"
          class="flex items-center justify-center gap-gutter-xs h-9 px-gutter-sm rounded border transition-colors duration-key-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
          [class]="state.zenMode()
            ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border-light-primary dark:border-dark-primary'
            : 'bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface-variant dark:text-dark-on-surface-variant border-light-outline-variant dark:border-dark-outline-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'"
        >
          <app-icon [name]="state.zenMode() ? 'eye-off' : 'eye'" svgClass="w-4 h-4" />
          <span class="font-label text-label-sm">{{ state.zenMode() ? 'Exit Zen' : 'Zen Mode' }}</span>
        </button>
      </div>

      <!-- Compact Shortcuts Guide -->
      <div class="mt-auto pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
        <span class="inline-flex items-center gap-1.5">
          <kbd class="px-1.5 py-0.5 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[11px] text-light-on-surface dark:text-dark-on-surface">Space</kbd>
          next word
        </span>
        <span class="inline-flex items-center gap-1.5">
          <kbd class="px-1.5 py-0.5 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[11px] text-light-on-surface dark:text-dark-on-surface">Bksp</kbd>
          edit word
        </span>
        <span class="inline-flex items-center gap-1.5">
          <kbd class="px-1.5 py-0.5 rounded bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant font-mono text-[11px] text-light-on-surface dark:text-dark-on-surface">Esc</kbd>
          restart
        </span>
      </div>
    </article>
  `,
})
export class FocusControlsComponent {
  readonly state = inject(TapForgeStateService);

  readonly targetOptions = TARGET_WPM_OPTIONS;
  readonly caretOptions: { value: CaretStyle; label: string }[] = [
    { value: 'line', label: 'Line' },
    { value: 'block', label: 'Block' },
    { value: 'underline', label: 'Underline' },
  ];

  onToggleZen(): void {
    const enabling = !this.state.zenMode();
    this.state.toggleZenMode();
    if (enabling && typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }
}
