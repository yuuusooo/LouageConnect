import { Component, computed, input } from '@angular/core';
import { PROPOSAL_STATUS_LABELS, REQUEST_STATUS_LABELS } from '../../core/models';

/** Shared status label: <app-status-badge kind="request" [status]="req.status" /> */
@Component({
  selector: 'app-status-badge',
  template: `<span class="badge" [attr.data-status]="status()">{{ label() }}</span>`,
  styles: `
    .badge {
      display: inline-block;
      padding: 0.15rem 0.6rem;
      border-radius: 999px;
      font-size: 0.8rem;
      background: #e5e7eb;
    }
    [data-status='CONFIRMED'],
    [data-status='ACCEPTED'] {
      background: #bbf7d0;
    }
    [data-status='PROPOSED'] {
      background: #bfdbfe;
    }
    [data-status='CANCELLED'],
    [data-status='REFUSED'] {
      background: #fecaca;
    }
  `,
})
export class StatusBadge {
  kind = input.required<'request' | 'proposal'>();
  status = input.required<string>();

  label = computed(() => {
    const labels: Record<string, string> =
      this.kind() === 'request' ? REQUEST_STATUS_LABELS : PROPOSAL_STATUS_LABELS;
    return labels[this.status()] ?? this.status();
  });
}
