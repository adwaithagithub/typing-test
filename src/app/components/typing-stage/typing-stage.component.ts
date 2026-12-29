import {
  Component,
  ElementRef,
  afterNextRender,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  viewChild,
  viewChildren,
  OnDestroy,
} from '@angular/core';
import { CaretStyle } from '../../models/tapforge.model';
import { TypingEngineService } from '../../services/typing-engine.service';
import { IconComponent } from '../icon/icon.component';

@Component({
  selector: 'app-typing-stage',
  imports: [IconComponent],
  template: `
    <section aria-label="Typing passage stage" class="relative">
      <div
        #stageCard
        tabindex="0"
        role="textbox"
        [attr.aria-label]="ariaLabel()"
        (click)="focusStage()"
        class="relative overflow-hidden bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-lg border border-light-outline-variant dark:border-dark-outline-variant shadow-sm p-gutter-lg md:p-gutter-xl focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary cursor-text"
      >
        <!-- Top Timer Progress Bar (transform scaleX only) -->
        <div class="absolute top-0 left-0 right-0 h-1 bg-light-surface-container dark:bg-dark-surface-container">
          <div
            class="h-full bg-light-primary dark:bg-dark-primary origin-left transition-transform duration-caret-glide ease-caret-glide"
            [style.transform]="'scaleX(' + engine.progressRatio() + ')'"
          ></div>
        </div>

        <!-- Stage Header Row -->
        <div class="flex flex-wrap items-center justify-between gap-gutter-sm mb-gutter-md">
          <div class="flex flex-wrap items-center gap-gutter-sm">
            <span
              role="status"
              class="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full"
              [class]="engine.hadError()
                ? 'bg-light-error-container dark:bg-dark-error-container text-light-on-error-container dark:text-dark-on-error-container'
                : 'bg-success-container text-on-success-container'"
            >
              <span class="font-label text-label-sm">{{ engine.statusBadgeText() }}</span>
            </span>
            <span class="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {{ stageHintText() }}
            </span>
          </div>

          <div class="flex items-center gap-gutter-md font-mono text-mono-key text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            @if (zenMode()) {
              <span>
                <strong class="text-light-primary dark:text-dark-primary">{{ engine.liveWpm() }}</strong> WPM · {{ engine.timeLeft() }}s
              </span>
              <button
                type="button"
                (click)="exitZen.emit()"
                class="inline-flex items-center gap-1 px-gutter-sm py-1 rounded bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:border-light-primary dark:hover:border-dark-primary font-label text-label-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary"
              >
                <app-icon name="eye-off" svgClass="w-3.5 h-3.5" />
                <span>Exit Zen</span>
              </button>
            } @else if (showInlineStreak()) {
              <span>
                Streak <strong class="text-light-on-surface dark:text-dark-on-surface">{{ engine.streak() }}</strong>
              </span>
            }
            <span>{{ engine.cursor() }} / {{ engine.text().length }}</span>
          </div>
        </div>

        <!-- Floating Milestone Toast Anchor -->
        <div class="pointer-events-none absolute top-12 right-6 z-10 flex flex-col items-end gap-gutter-xs">
          @for (toast of engine.toasts(); track toast.id) {
            <div class="animate-float-toast px-gutter-sm py-gutter-xs rounded-full bg-streak text-on-streak font-label text-label-sm shadow-sm">
              {{ toast.label }}
            </div>
          }
        </div>

        <!-- Full-Width Single-Line Centered Typing Track (Starts from Middle) -->
        <div #passageWrapper class="relative w-full py-gutter-sm select-none overflow-hidden">
          <!-- Centered Gliding Caret Anchor -->
          @switch (caretStyle()) {
            @case ('block') {
              <div
                aria-hidden="true"
                class="pointer-events-none absolute left-1/2 top-1/2 -translate-y-1/2 rounded-sm bg-light-primary/25 dark:bg-dark-primary/30 border border-light-primary/60 dark:border-dark-primary/60 z-20"
                [class.caret-idle]="!engine.started() || engine.finished()"
                [style.width.px]="caretWidth()"
                [style.height.px]="caretHeight()"
              ></div>
            }
            @case ('underline') {
              <div
                aria-hidden="true"
                class="pointer-events-none absolute left-1/2 bottom-2 h-1 rounded-full bg-light-primary dark:bg-dark-primary z-20"
                [class.caret-idle]="!engine.started() || engine.finished()"
                [style.width.px]="caretWidth()"
              ></div>
            }
            @default {
              <div
                aria-hidden="true"
                class="pointer-events-none absolute left-1/2 -translate-x-1.5 top-1/2 -translate-y-1/2 w-1 rounded-full bg-light-primary dark:bg-dark-primary z-20"
                [class.caret-idle]="!engine.started() || engine.finished()"
                [style.height.px]="caretHeight()"
              ></div>
            }
          }

          <!-- Left-edge fade once typed text fills past the left boundary -->
          @if (hasOverflowLeft()) {
            <div
              aria-hidden="true"
              class="pointer-events-none absolute top-0 left-0 bottom-0 w-16 z-10 bg-gradient-to-r from-light-surface-container-lowest dark:from-dark-surface-container-lowest to-transparent"
            ></div>
          }

          <!-- Single-Line Full-Width Text Track anchored at 50% initially -->
          <div
            #textTrack
            class="relative left-1/2 inline-block whitespace-pre will-change-transform transition-transform duration-caret-glide ease-caret-glide font-mono text-mono-stage-mobile md:text-mono-stage tracking-wide leading-relaxed text-light-on-surface-variant dark:text-dark-on-surface-variant"
            [style.transform]="'translate3d(' + (-trackOffsetX()) + 'px, 0, 0)'"
          >@for (ch of engine.chars(); track $index) {<span #charSpan [class]="charClass($index)">{{ ch }}</span>}</div>

          <!-- Right-edge fade while upcoming text extends beyond the container -->
          @if (hasOverflowRight()) {
            <div
              aria-hidden="true"
              class="pointer-events-none absolute top-0 right-0 bottom-0 w-16 z-10 bg-gradient-to-l from-light-surface-container-lowest dark:from-dark-surface-container-lowest to-transparent"
            ></div>
          }
        </div>

        <!-- Hidden input for mobile virtual keyboard capture -->
        <input
          #mobileInput
          type="text"
          autocomplete="off"
          autocapitalize="off"
          autocorrect="off"
          spellcheck="false"
          aria-label="Mobile typing input"
          (input)="onMobileInput($event)"
          class="sr-only"
        />
      </div>

      <!-- Completion Summary Card -->
      @if (engine.finished()) {
        <div class="animate-surface-enter mt-gutter-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest rounded-lg border border-light-primary dark:border-dark-primary p-gutter-lg shadow-md">
          <article class="flex flex-col md:flex-row md:items-center justify-between gap-gutter-lg">
            <div class="flex flex-col gap-gutter-xs">
              <div class="flex items-center gap-gutter-sm">
                <app-icon name="trophy" [filled]="true" svgClass="w-6 h-6 text-streak" />
                <h2 class="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                  Sprint Complete
                </h2>
              </div>
              <p class="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                {{ completionCopy() }}
              </p>
            </div>

            <div class="flex flex-wrap items-center gap-gutter-sm shrink-0">
              <button
                type="button"
                (click)="viewResults.emit()"
                class="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low active:translate-y-0.5 transition-transform duration-key-press ease-key-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary whitespace-nowrap"
              >
                <span class="font-label text-label-lg">View Results</span>
              </button>

              <button
                type="button"
                (click)="nextChallenge.emit()"
                class="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow-sm border border-light-primary dark:border-dark-primary hover:bg-light-primary-container dark:hover:bg-dark-primary-container active:translate-y-0.5 transition-transform duration-key-press ease-key-press focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary whitespace-nowrap"
              >
                <span class="font-label text-label-lg">Next Challenge</span>
              </button>
            </div>
          </article>
        </div>
      }
    </section>
  `,
})
export class TypingStageComponent implements OnDestroy {
  readonly engine = inject(TypingEngineService);

  readonly idleHint = input<string>('Start typing or tap Watch Demo');
  readonly activeHint = input<string>('Sprint active — keep the streak alive');
  readonly showInlineStreak = input<boolean>(false);
  readonly ariaLabel = input<string>('Typing test area. Start typing to begin the sprint.');
  readonly includePeakInSummary = input<boolean>(false);
  readonly caretStyle = input<CaretStyle>('line');
  readonly zenMode = input<boolean>(false);

  readonly viewResults = output<void>();
  readonly nextChallenge = output<void>();
  readonly exitZen = output<void>();

  private readonly stageCardRef = viewChild<ElementRef<HTMLDivElement>>('stageCard');
  private readonly passageWrapperRef = viewChild<ElementRef<HTMLDivElement>>('passageWrapper');
  private readonly textTrackRef = viewChild<ElementRef<HTMLDivElement>>('textTrack');
  private readonly mobileInputRef = viewChild<ElementRef<HTMLInputElement>>('mobileInput');
  private readonly charSpanRefs = viewChildren<ElementRef<HTMLSpanElement>>('charSpan');

  readonly trackOffsetX = signal<number>(0);
  readonly caretHeight = signal<number>(36);
  readonly caretWidth = signal<number>(18);
  readonly hasOverflowLeft = signal<boolean>(false);
  readonly hasOverflowRight = signal<boolean>(true);

  private resizeObserver: ResizeObserver | null = null;
  private readonly onWindowResize = () => this.updateTrackPosition();

  readonly stageHintText = computed(() =>
    this.engine.started() && !this.engine.finished() ? this.activeHint() : this.idleHint()
  );

  readonly completionCopy = computed(() => {
    const res = this.engine.lastResult();
    if (!res) {
      return `You hit ${this.engine.liveWpm()} WPM with ${this.engine.accuracy()}% accuracy and a peak streak of ${this.engine.bestStreak()} keystrokes.`;
    }
    if (this.includePeakInSummary()) {
      return `You finished at ${res.netWpm} WPM (peak ${res.peakWpm} WPM) with ${res.accuracyText} accuracy and a ${res.bestStreak}-keystroke streak.`;
    }
    return `You hit ${res.netWpm} WPM with ${res.accuracyText} accuracy and a peak streak of ${res.bestStreak} keystrokes.`;
  });

  constructor() {
    effect(() => {
      // Track signals that shift the centered text track
      this.engine.cursor();
      this.engine.text();
      this.charSpanRefs();
      queueMicrotask(() => this.updateTrackPosition());
    });

    afterNextRender(() => {
      this.updateTrackPosition();
      window.addEventListener('resize', this.onWindowResize);

      const wrapper = this.passageWrapperRef()?.nativeElement;
      if (wrapper && typeof ResizeObserver !== 'undefined') {
        this.resizeObserver = new ResizeObserver(() => this.updateTrackPosition());
        this.resizeObserver.observe(wrapper);
      }

      if (typeof document !== 'undefined' && document.fonts?.ready) {
        document.fonts.ready.then(() => this.updateTrackPosition());
      }
    });
  }

  ngOnDestroy(): void {
    window.removeEventListener('resize', this.onWindowResize);
    this.resizeObserver?.disconnect();
  }

  charClass(index: number): string {
    const state = this.engine.charStates()[index] ?? 'pending';
    const isJustTyped = index === this.engine.cursor() - 1;
    const base = 'transition-colors duration-caret-glide';

    if (state === 'correct') {
      return isJustTyped
        ? `${base} text-success animate-char-pop`
        : `${base} text-success`;
    }
    if (state === 'error') {
      return isJustTyped
        ? `${base} text-light-error dark:text-dark-error bg-light-error-container dark:bg-dark-error-container rounded-sm animate-char-shake`
        : `${base} text-light-error dark:text-dark-error bg-light-error-container dark:bg-dark-error-container rounded-sm`;
    }
    return base;
  }

  focusStage(): void {
    this.stageCardRef()?.nativeElement.focus();
    this.mobileInputRef()?.nativeElement.focus();
  }

  onMobileInput(event: Event): void {
    const inputEl = event.target as HTMLInputElement;
    const value = inputEl.value;
    inputEl.value = '';
    if (!value || this.engine.wasKeydownRecentlyHandled()) {
      return;
    }
    for (const ch of value) {
      this.engine.handleCharInput(ch);
    }
  }

  private updateTrackPosition(): void {
    const wrapperEl = this.passageWrapperRef()?.nativeElement;
    const trackEl = this.textTrackRef()?.nativeElement;
    const spans = this.charSpanRefs();
    if (!wrapperEl || !trackEl || !spans.length) return;

    const cur = this.engine.cursor();
    const clampedIdx = Math.max(0, Math.min(cur, spans.length - 1));
    const targetSpan = spans[clampedIdx]?.nativeElement;
    if (!targetSpan) return;

    const atEnd = cur >= spans.length;
    const activeX = atEnd
      ? targetSpan.offsetLeft + targetSpan.offsetWidth
      : targetSpan.offsetLeft;

    const halfWidth = wrapperEl.clientWidth / 2;
    const trackWidth = trackEl.scrollWidth;

    this.trackOffsetX.set(Math.round(activeX * 10) / 10);
    this.caretHeight.set(Math.max(24, Math.round(targetSpan.offsetHeight - 8)));
    this.caretWidth.set(Math.max(12, Math.round(targetSpan.offsetWidth)));
    this.hasOverflowLeft.set(activeX > halfWidth - 8);
    this.hasOverflowRight.set(trackWidth - activeX > halfWidth + 4);
  }
}
