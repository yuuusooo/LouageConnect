import { Component, Input } from '@angular/core';

@Component({
  selector: 'lc-stat-tile',
  standalone: true,
  template: `
    <div class="tile">
      <p class="value">{{ value }}</p>
      <p class="label">{{ label }}</p>
    </div>
  `,
  styles: [`
    :host { display: block; }
    .tile { padding: 16px 20px; background: var(--lc-surface); border: 1px solid var(--lc-line); border-top: 4px solid var(--lc-signal); border-radius: var(--lc-r-md); }
    .value { font: 700 32px/40px var(--lc-font-title); color: var(--lc-ink); }
    .label { font-size: 14px; line-height: 20px; color: var(--lc-muted); }
  `],
})
export class LcStatTileComponent {
  @Input({ required: true }) label!: string;
  @Input({ required: true }) value!: number;
}
