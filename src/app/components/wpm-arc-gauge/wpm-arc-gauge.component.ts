import { Component, computed, input } from '@angular/core';
import { GAUGE_ARC_LENGTH, MAX_GAUGE_WPM, TARGET_WPM } from '../../models/tapforge.model';

@Component({
  selector: 'app-wpm-arc-gauge',
  template: `
    <div class="flex items-center gap-gutter-lg">
      <div class="relative flex flex-col items-center justify-center">
        <svg viewBox="0 0 180 105" class="w-44 h-28 overflow-visible" aria-hidden="true">
          <!-- Track Arc -->
          <path
            d="M 20 90 A 70 70 0 0 1 160 90"
            fill="none"
            stroke="#EEEDF7"
            stroke-width="12"
            stroke-linecap="round"
            class="dark:opacity-20"
          />
          <!-- Dynamic Target Tick -->
          <line
            [attr.x1]="tickCoords().x1"
            [attr.y1]="tickCoords().y1"
            [attr.x2]="tickCoords().x2"
            [attr.y2]="tickCoords().y2"
            stroke="#F59E0B"
            stroke-width="3"
            stroke-linecap="round"
          />
          <!-- Active WPM Arc -->
          <path
            d="M 20 90 A 70 70 0 0 1 160 90"
            fill="none"
            [attr.stroke]="strokeColor()"
            stroke-width="12"
            stroke-linecap="round"
            [attr.stroke-dasharray]="arcLength"
            [attr.stroke-dashoffset]="dashOffset()"
            style="transition: stroke-dashoffset 220ms cubic-bezier(0.2, 0, 0, 1);"
          />
        </svg>
        <div class="-mt-10 flex flex-col items-center">
          <span class="font-display text-display-lg-mobile md:text-display-lg text-light-primary dark:text-dark-primary tabular-nums leading-none">
            {{ wpm() }}
          </span>
          <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant mt-0.5">
            LIVE WPM
          </span>
        </div>
      </div>

      <div class="flex flex-col items-start gap-gutter-xs">
        <span class="px-gutter-sm py-gutter-xs rounded-full bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-sm whitespace-nowrap">
          {{ tier() }}
        </span>
        <span class="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant whitespace-nowrap">
          Target pace: {{ targetWpm() }} WPM
        </span>
      </div>
    </div>
  `,
})
export class WpmArcGaugeComponent {
  readonly wpm = input.required<number>();
  readonly tier = input.required<string>();
  readonly isDark = input.required<boolean>();
  readonly targetWpm = input<number>(TARGET_WPM);

  readonly arcLength = GAUGE_ARC_LENGTH;

  readonly dashOffset = computed(() => {
    const clamped = Math.min(MAX_GAUGE_WPM, Math.max(0, this.wpm()));
    return (GAUGE_ARC_LENGTH - (clamped / MAX_GAUGE_WPM) * GAUGE_ARC_LENGTH).toFixed(1);
  });

  readonly tickCoords = computed(() => {
    const ratio = Math.min(1, Math.max(0, this.targetWpm() / MAX_GAUGE_WPM));
    const angle = Math.PI * (1 - ratio);
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    return {
      x1: Math.round((90 + 62 * cos) * 10) / 10,
      y1: Math.round((90 - 62 * sin) * 10) / 10,
      x2: Math.round((90 + 78 * cos) * 10) / 10,
      y2: Math.round((90 - 78 * sin) * 10) / 10,
    };
  });

  readonly strokeColor = computed(() => (this.isDark() ? '#B8C4FF' : '#00288E'));
}
