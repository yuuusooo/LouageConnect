import { Component, input, output } from '@angular/core';
import type { Proposal } from '../../core/models';

// US10 — Refuser une proposition
// Owner: FERCHICHI Rayen · Spec: docs/user-stories/US10-proposal-refuse.md
// Embedded component (no route of its own): the proposal-list page renders
//   <app-proposal-refuse [proposal]="..." (done)="reload()" />
// Emit `done` after a successful action so the host page refreshes its list.
@Component({
  selector: 'app-proposal-refuse',
  template: `<button type="button" disabled>Refuser une proposition (US10 à implémenter)</button>`,
})
export class ProposalRefuse {
  proposal = input.required<Proposal>();
  done = output<void>();
}
