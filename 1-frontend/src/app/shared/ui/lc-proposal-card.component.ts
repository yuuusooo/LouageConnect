import { Component, Input } from '@angular/core';
import { Proposal, TripRequest, statusColor } from '../../core/models';
import { formatHeure, formatPlaces } from '../../core/utils/format';
import { LcRouteLineComponent } from './lc-route-line.component';
import { LcStatusBadgeComponent } from './lc-status-badge.component';

/**
 * Côté passager : <lc-proposal-card [proposal]="p"> (nom du chauffeur en titre).
 * Côté chauffeur : ajouter [request]="demande" pour afficher le trajet.
 * Une proposition « not_selected » affiche automatiquement « Plus disponible ».
 */
@Component({
  selector: 'lc-proposal-card',
  standalone: true,
  imports: [LcRouteLineComponent, LcStatusBadgeComponent],
  template: `
    <article class="card" [class.off]="unavailable" [style.border-top-color]="'var(--lc-st-' + color + '-bar)'">
      <div class="head">
        <div>
          @if (request) { <lc-route-line [from]="request.stationName" [to]="request.destinationName" /> }
          @else { <h3>{{ proposal.driverName }}</h3> }
        </div>
        <lc-status-badge [status]="proposal.status" />
      </div>
      <p class="meta">Départ à {{ time }} · {{ seats }}</p>
      @if (unavailable) { <p class="off-label">Plus disponible</p> }
      <div class="footer"><ng-content select="[footer]" /></div>
    </article>
  `,
  styles: [`
    :host { display: block; }
    .card { background: var(--lc-surface); border: 1px solid var(--lc-line); border-top: 4px solid; border-radius: var(--lc-r-md); padding: 16px 20px; }
    .card.off { opacity: 0.6; }
    .head { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; flex-wrap: wrap; }
    .meta { margin-top: 8px; font-size: 14px; line-height: 20px; color: var(--lc-muted); }
    .off-label { margin-top: 8px; font: 600 14px/20px var(--lc-font-body); color: var(--lc-muted); }
    .footer { display: flex; justify-content: flex-end; gap: 8px; margin-top: 16px; flex-wrap: wrap; }
    .footer:empty { display: none; }
  `],
})
export class LcProposalCardComponent {
  @Input({ required: true }) proposal!: Proposal;
  @Input() request?: TripRequest;
  get color() { return statusColor(this.proposal.status); }
  get unavailable() { return this.proposal.status === 'not_selected'; }
  get time() { return formatHeure(this.proposal.departureTime); }
  get seats() { return formatPlaces(this.proposal.availableSeats); }
}
