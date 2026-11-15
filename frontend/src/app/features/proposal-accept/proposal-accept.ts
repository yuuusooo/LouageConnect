import { Component, input, output } from '@angular/core';
import type { Proposal } from '../../core/models';

// US08 — Accepter une proposition et confirmer le trajet
// Owner: OUREGHI Elaa · Spec: docs/user-stories/US08-proposal-accept.md
// Embedded component (no route of its own): the proposal-list page renders
//   <app-proposal-accept [proposal]="..." (done)="reload()" />
// Emit `done` after a successful action so the host page refreshes its list.
@Component({
  selector: 'app-proposal-accept',
  template: `<button type="button" disabled>Accepter une proposition et confirmer le trajet (US08 à implémenter)</button>`,
})
export class ProposalAccept {
  proposal = input.required<Proposal>();
  done = output<void>();
}
