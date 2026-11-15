import { Component, input, output } from '@angular/core';
import type { Proposal } from '../../core/models';

// US13 — Annuler une proposition de départ
// Owner: BOUDHIR Med Youssef · Spec: docs/user-stories/US13-proposal-cancel.md
// Embedded component (no route of its own): the driver-proposals page renders
//   <app-proposal-cancel [proposal]="..." (done)="reload()" />
// Emit `done` after a successful action so the host page refreshes its list.
@Component({
  selector: 'app-proposal-cancel',
  template: `<button type="button" disabled>Annuler une proposition de départ (US13 à implémenter)</button>`,
})
export class ProposalCancel {
  proposal = input.required<Proposal>();
  done = output<void>();
}
