import { Component, computed, input, output, signal } from '@angular/core';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'app-custom-text-modal',
  imports: [IconComponent],
  template: `
    <div
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-gutter-md"
      (click)="closeModal.emit()"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="custom-text-title"
        class="animate-surface-enter w-full max-w-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-lg border border-light-outline-variant dark:border-dark-outline-variant shadow-xl p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-md"
        (click)="$event.stopPropagation()"
      >
        <div class="flex items-start justify-between gap-gutter-md">
          <div class="flex flex-col gap-gutter-xs">
            <div class="flex items-center gap-gutter-xs">
              <app-icon name="file-text" svgClass="w-5 h-5 text-light-primary dark:text-dark-primary" />
              <h2
                id="custom-text-title"
                class="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface leading-none"
              >
                Custom Passage
              </h2>
            </div>
            <p class="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Paste any article, notes, or code snippet to practice your own text.
            </p>
          </div>
          <button
            type="button"
            (click)="closeModal.emit()"
            aria-label="Close custom text dialog"
            class="inline-flex items-center justify-center w-9 h-9 rounded bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary shrink-0"
          >
            <app-icon name="x" svgClass="w-4 h-4" />
          </button>
        </div>

        <div class="flex flex-col gap-gutter-xs">
          <textarea
            rows="5"
            [value]="draft()"
            (input)="onInput($event)"
            placeholder="Paste or type your custom practice passage here..."
            aria-label="Custom passage text"
            class="w-full rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md font-mono text-body-md text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary resize-none"
          ></textarea>
          <div class="flex items-center justify-between font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            <span>{{ wordCount() }} words · {{ charCount() }} chars</span>
            <span>Line breaks collapse into spaces</span>
          </div>
        </div>

        <div class="flex flex-wrap items-center justify-end gap-gutter-sm pt-gutter-sm border-t border-light-outline-variant dark:border-dark-outline-variant">
          <button
            type="button"
            (click)="closeModal.emit()"
            class="inline-flex items-center justify-center h-9 px-gutter-lg rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
          >
            <span class="font-label text-label-lg">Cancel</span>
          </button>
          <button
            type="button"
            [disabled]="!isValid()"
            (click)="onSave()"
            class="inline-flex items-center justify-center h-9 px-gutter-lg rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow-sm border border-light-primary dark:border-dark-primary hover:bg-light-primary-container dark:hover:bg-dark-primary-container disabled:opacity-45 disabled:pointer-events-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
          >
            <span class="font-label text-label-lg">Start Typing</span>
          </button>
        </div>
      </div>
    </div>
  `,
})
export class CustomTextModalComponent {
  readonly initialText = input.required<string>();
  readonly closeModal = output<void>();
  readonly saveText = output<string>();

  readonly draft = signal<string>('');
  private initialized = false;

  ngOnInit(): void {
    if (!this.initialized) {
      this.draft.set(this.initialText());
      this.initialized = true;
    }
  }

  readonly cleanedText = computed(() => this.draft().replace(/\s+/g, ' ').trim());
  readonly charCount = computed(() => this.cleanedText().length);
  readonly wordCount = computed(() => {
    const cleaned = this.cleanedText();
    return cleaned ? cleaned.split(' ').length : 0;
  });
  readonly isValid = computed(() => this.charCount() >= 5);

  onInput(event: Event): void {
    const el = event.target as HTMLTextAreaElement;
    this.draft.set(el.value);
  }

  onSave(): void {
    const cleaned = this.cleanedText();
    if (cleaned.length >= 5) {
      this.saveText.emit(cleaned);
    }
  }
}
