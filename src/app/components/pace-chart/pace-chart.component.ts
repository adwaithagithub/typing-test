import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-pace-chart',
  template: `
    <div class="flex flex-col gap-gutter-sm h-full">
      <div class="flex items-center justify-between gap-gutter-sm">
        <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Pace Curve
        </span>
        <span class="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
          Target {{ targetWpm() }} WPM
        </span>
      </div>

      <div class="relative flex-1 min-h-[140px] rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low p-gutter-sm flex flex-col justify-center">
        <svg viewBox="0 0 420 120" class="w-full h-32 overflow-visible" preserveAspectRatio="none" aria-label="Live WPM pace curve">
          <!-- Subtle horizontal baseline -->
          <line x1="0" y1="108" x2="420" y2="108" stroke="currentColor" stroke-opacity="0.1" stroke-width="1" />
          <line x1="0" y1="60" x2="420" y2="60" stroke="currentColor" stroke-opacity="0.06" stroke-width="1" />

          <!-- Target WPM reference line -->
          <line
            x1="0"
            [attr.y1]="targetY()"
            x2="420"
            [attr.y2]="targetY()"
            stroke="#F59E0B"
            stroke-width="1.5"
            stroke-dasharray="5 5"
          />

          @if (hasData()) {
            <!-- Soft area fill -->
            <path [attr.d]="areaPath()" [attr.fill]="fillColor()" />

            <!-- Primary WPM line -->
            <path
              [attr.d]="linePath()"
              fill="none"
              [attr.stroke]="strokeColor()"
              stroke-width="2.5"
              stroke-linecap="round"
              stroke-linejoin="round"
            />

            <!-- Latest sample dot -->
            <circle
              [attr.cx]="lastPoint().x"
              [attr.cy]="lastPoint().y"
              r="4"
              [attr.fill]="strokeColor()"
            />
          }
        </svg>

        @if (!hasData()) {
          <div class="absolute inset-0 flex items-center justify-center pointer-events-none px-gutter-md text-center">
            <span class="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Start typing to chart your speed curve against the {{ targetWpm() }} WPM target
            </span>
          </div>
        }
      </div>
    </div>
  `,
})
export class PaceChartComponent {
  readonly samples = input.required<number[]>();
  readonly targetWpm = input.required<number>();
  readonly isDark = input.required<boolean>();

  private readonly chartWidth = 420;
  private readonly chartHeight = 108;
  private readonly topPad = 12;

  readonly hasData = computed(() => this.samples().length > 0);

  private readonly maxY = computed(() => {
    const peakSample = Math.max(0, ...this.samples());
    return Math.max(120, this.targetWpm() + 20, Math.ceil((peakSample + 15) / 20) * 20);
  });

  readonly targetY = computed(() => this.mapY(this.targetWpm()));

  private readonly points = computed(() => {
    const list = this.samples();
    if (list.length === 0) return [];
    const values = list.length === 1 ? [0, list[0]] : list;
    const stepX = this.chartWidth / Math.max(1, values.length - 1);
    return values.map((val, idx) => ({
      x: Math.round(idx * stepX * 10) / 10,
      y: this.mapY(val),
    }));
  });

  readonly linePath = computed(() => {
    const pts = this.points();
    if (pts.length === 0) return '';
    return pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  });

  readonly areaPath = computed(() => {
    const pts = this.points();
    if (pts.length === 0) return '';
    const last = pts[pts.length - 1];
    return `${this.linePath()} L ${last.x} ${this.chartHeight} L 0 ${this.chartHeight} Z`;
  });

  readonly lastPoint = computed(() => {
    const pts = this.points();
    return pts[pts.length - 1] ?? { x: 0, y: this.chartHeight };
  });

  readonly strokeColor = computed(() => (this.isDark() ? '#B8C4FF' : '#00288E'));
  readonly fillColor = computed(() =>
    this.isDark() ? 'rgba(184, 196, 255, 0.14)' : 'rgba(0, 40, 142, 0.08)'
  );

  private mapY(wpm: number): number {
    const usableH = this.chartHeight - this.topPad;
    const ratio = Math.max(0, Math.min(1, wpm / this.maxY()));
    return Math.round((this.chartHeight - ratio * usableH) * 10) / 10;
  }
}
