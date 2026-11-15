import { Component, Input } from '@angular/core';
import { STATUS_LABELS, Status, statusColor } from '../../core/models';

@Component({
  selector: 'lc-status-badge',
  standalone: true,
  template: `
    <span class="badge" [style.background]="'var(--lc-st-' + color + '-bg)'" [style.color]="'var(--lc-st-' + color + '-fg)'">
      <span class="dot" [style.background]="'var(--lc-st-' + color + '-fg)'"></span>{{ label }}
    </span>
  `,
  styles: [`
    .badge { display: inline-flex; align-items: center; gap: 6px; padding: 2px 10px; border-radius: var(--lc-r-pill);
      font: 600 12px/16px var(--lc-font-body); white-space: nowrap; }
    .dot { width: 6px; height: 6px; border-radius: 50%; }
  `],
})
export class LcStatusBadgeComponent {
  @Input({ required: true }) status!: Status;
  get color() { return statusColor(this.status); }
  get label() { return STATUS_LABELS[this.status]; }
}
