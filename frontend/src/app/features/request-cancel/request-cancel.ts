import { Component, input, output } from '@angular/core';
import type { TripRequest } from '../../core/models';

// US11 — Annuler une demande non confirmée
// Owner: KORTAS Salsabil · Spec: docs/user-stories/US11-request-cancel.md
// Embedded component (no route of its own): the request-list page renders
//   <app-request-cancel [request]="..." (done)="reload()" />
// Emit `done` after a successful action so the host page refreshes its list.
@Component({
  selector: 'app-request-cancel',
  template: `<button type="button" disabled>Annuler une demande non confirmée (US11 à implémenter)</button>`,
})
export class RequestCancel {
  request = input.required<TripRequest>();
  done = output<void>();
}
