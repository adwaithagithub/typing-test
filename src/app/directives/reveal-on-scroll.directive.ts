import {
  Directive,
  ElementRef,
  OnDestroy,
  afterNextRender,
  inject,
  signal,
} from '@angular/core';

@Directive({
  selector: '[appRevealOnScroll]',
  host: {
    class: 'transition-all duration-500 ease-out will-change-[opacity,transform]',
    '[class.opacity-0]': '!revealed()',
    '[class.translate-y-6]': '!revealed()',
    '[class.pointer-events-none]': '!revealed()',
    '[class.opacity-100]': 'revealed()',
    '[class.translate-y-0]': 'revealed()',
  },
})
export class RevealOnScrollDirective implements OnDestroy {
  private readonly hostRef = inject(ElementRef<HTMLElement>);
  readonly revealed = signal<boolean>(false);
  private observer: IntersectionObserver | null = null;

  constructor() {
    afterNextRender(() => {
      const el = this.hostRef.nativeElement;

      if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
        this.revealed.set(true);
        return;
      }

      this.observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              this.revealed.set(true);
            } else if (entry.boundingClientRect.top > window.innerHeight * 0.9) {
              this.revealed.set(false);
            }
          }
        },
        {
          threshold: 0.12,
        }
      );

      this.observer.observe(el);
    });
  }

  ngOnDestroy(): void {
    this.observer?.disconnect();
  }
}
