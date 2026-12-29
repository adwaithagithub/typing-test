import { Component, input } from '@angular/core';

export type IconName =
  | 'keyboard'
  | 'speed'
  | 'flag'
  | 'flame'
  | 'play'
  | 'square'
  | 'moon'
  | 'sun'
  | 'check-circle'
  | 'trophy'
  | 'bolt'
  | 'quote'
  | 'refresh'
  | 'verified'
  | 'x';

@Component({
  selector: 'app-icon',
  template: `
    @switch (name()) {
      @case ('keyboard') {
        <svg [class]="svgClass()" viewBox="0 0 24 24" [attr.fill]="filled() ? 'currentColor' : 'none'" [attr.stroke]="filled() ? 'none' : 'currentColor'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          @if (filled()) {
            <path d="M4 5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2H4Zm2 4h2v2H6V9Zm3 0h2v2H9V9Zm3 0h2v2h-2V9Zm3 0h2v2h-2V9Zm3 0h2v2h-2V9ZM6 12h2v2H6v-2Zm3 0h2v2H9v-2Zm3 0h2v2h-2v-2Zm3 0h2v2h-2v-2Zm3 0h2v2h-2v-2ZM8 15h8v2H8v-2Z" />
          } @else {
            <rect width="20" height="14" x="2" y="5" rx="2" />
            <path d="M6 9h.01M10 9h.01M14 9h.01M18 9h.01M6 13h.01M10 13h.01M14 13h.01M18 13h.01M8 16h8" />
          }
        </svg>
      }
      @case ('speed') {
        <svg [class]="svgClass()" viewBox="0 0 24 24" [attr.fill]="filled() ? 'currentColor' : 'none'" [attr.stroke]="filled() ? 'none' : 'currentColor'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          @if (filled()) {
            <path d="M12 4C6.48 4 2 8.48 2 14c0 2.09.64 4.03 1.74 5.63.36.53 1.07.69 1.63.38.57-.32.77-1.03.46-1.6A7.96 7.96 0 0 1 4.5 14C4.5 9.86 7.86 6.5 12 6.5s7.5 3.36 7.5 7.5c0 1.6-.5 3.09-1.36 4.31-.36.52-.2 1.24.33 1.59.54.35 1.26.2 1.62-.33A9.94 9.94 0 0 0 22 14c0-5.52-4.48-10-10-10Zm5.44 5.83-4.61 3.07a1.75 1.75 0 1 0 1.52 2.41l3.09-5.48Z" />
          } @else {
            <path d="m12 14 4-4" />
            <path d="M3.34 19a10 10 0 1 1 17.32 0" />
          }
        </svg>
      }
      @case ('flag') {
        <svg [class]="svgClass()" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
          <line x1="4" x2="4" y1="22" y2="15" />
        </svg>
      }
      @case ('flame') {
        <svg [class]="svgClass()" viewBox="0 0 24 24" [attr.fill]="filled() ? 'currentColor' : 'none'" [attr.stroke]="filled() ? 'none' : 'currentColor'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          @if (filled()) {
            <path d="M13.5 2.1c.26-.29.74-.14.78.25.25 2.4 1.38 4.1 2.72 5.45C18.78 9.59 20 11.72 20 14a8 8 0 1 1-16 0c0-2.66 1.37-5.04 3.45-6.64.35-.27.85-.02.83.42-.06 1.07.28 1.98.89 2.66-.04-2.83 1.56-5.6 4.33-8.34Z" />
          } @else {
            <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
          }
        </svg>
      }
      @case ('play') {
        <svg [class]="svgClass()" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l10.8-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14Z" />
        </svg>
      }
      @case ('square') {
        <svg [class]="svgClass()" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <rect x="6" y="6" width="12" height="12" rx="2" />
        </svg>
      }
      @case ('moon') {
        <svg [class]="svgClass()" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
        </svg>
      }
      @case ('sun') {
        <svg [class]="svgClass()" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
        </svg>
      }
      @case ('check-circle') {
        <svg [class]="svgClass()" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="10" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      }
      @case ('trophy') {
        <svg [class]="svgClass()" viewBox="0 0 24 24" [attr.fill]="filled() ? 'currentColor' : 'none'" [attr.stroke]="filled() ? 'none' : 'currentColor'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          @if (filled()) {
            <path d="M6 3h12v2h3a1 1 0 0 1 1 1v2a4 4 0 0 1-4 4h-.38A6.01 6.01 0 0 1 13 16.92V19h4v2H7v-2h4v-2.08A6.01 6.01 0 0 1 6.38 12H6a4 4 0 0 1-4-4V6a1 1 0 0 1 1-1h3V3Zm0 4H4v1a2 2 0 0 0 2 2V7Zm12 3a2 2 0 0 0 2-2V7h-2v3Z" />
          } @else {
            <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
            <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
            <path d="M4 22h16" />
            <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
            <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
            <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
          }
        </svg>
      }
      @case ('bolt') {
        <svg [class]="svgClass()" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z" />
        </svg>
      }
      @case ('quote') {
        <svg [class]="svgClass()" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z" />
          <path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3c0 1 0 1 1 1z" />
        </svg>
      }
      @case ('refresh') {
        <svg [class]="svgClass()" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
          <path d="M21 3v5h-5" />
          <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
          <path d="M8 16H3v5" />
        </svg>
      }
      @case ('verified') {
        <svg [class]="svgClass()" viewBox="0 0 24 24" [attr.fill]="filled() ? 'currentColor' : 'none'" [attr.stroke]="filled() ? 'none' : 'currentColor'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          @if (filled()) {
            <path d="M12 2 9.4 4.1 6.1 4.2 5 7.4 2.3 9.4 3.2 12.6 2.3 15.8 5 17.8l1.1 3.2 3.3.1L12 23l2.6-1.9 3.3-.1 1.1-3.2 2.7-2-.9-3.2.9-3.2L19 7.4l-1.1-3.2-3.3-.1L12 2Zm-1.1 13.7-3.6-3.6 1.4-1.4 2.2 2.2 4.9-4.9 1.4 1.4-6.3 6.3Z" />
          } @else {
            <path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z" />
            <path d="m9 12 2 2 4-4" />
          }
        </svg>
      }
      @case ('x') {
        <svg [class]="svgClass()" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M18 6 6 18" />
          <path d="m6 6 12 12" />
        </svg>
      }
    }
  `,
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      line-height: 1;
      flex-shrink: 0;
    }
  `,
})
export class IconComponent {
  readonly name = input.required<IconName>();
  readonly filled = input<boolean>(false);
  readonly svgClass = input<string>('w-4 h-4');
}
