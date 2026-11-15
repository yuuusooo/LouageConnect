import { Component, Input } from '@angular/core';

@Component({
  selector: 'lc-route-line',
  standalone: true,
  template: `
    <div class="route" [attr.aria-label]="'De ' + from + ' à ' + to">
      <span class="place">{{ from }}</span>
      <span class="dot start"></span>
      <span class="line"></span>
      <span class="dot end"></span>
      <span class="place">{{ to }}</span>
    </div>
  `,
  styles: [`
    .route { display: flex; align-items: center; gap: 12px; }
    .place { font: 600 18px/26px var(--lc-font-title); color: var(--lc-ink); }
    .line { flex: 0 1 120px; min-width: 32px; height: 2px; background: var(--lc-line); margin: 0 -12px; }
    .dot { width: 10px; height: 10px; border-radius: 50%; flex: none; }
    .start { background: var(--lc-ink); }
    .end { background: var(--lc-signal); }
    @media (max-width: 640px) {
      .route { flex-direction: column; align-items: flex-start; gap: 4px; }
      .line { flex: none; width: 2px; height: 16px; min-width: 0; margin: -4px 0 -4px 4px; }
      .dot { margin-left: 0; }
    }
  `],
})
export class LcRouteLineComponent {
  @Input({ required: true }) from!: string;
  @Input({ required: true }) to!: string;
}
