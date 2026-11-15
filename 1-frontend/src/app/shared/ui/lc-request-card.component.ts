import { Component, Input } from '@angular/core';
import { TripRequest, statusColor } from '../../core/models';
import { formatDate, formatHeure, formatPassagers } from '../../core/utils/format';
import { LcRouteLineComponent } from './lc-route-line.component';
import { LcStatusBadgeComponent } from './lc-status-badge.component';

/**
 * <lc-request-card [request]="demande">
 *   <lc-button footer variant="secondary">Voir les propositions</lc-button>
 * </lc-request-card>
 */
@Component({
  selector: 'lc-request-card',
  standalone: true,
  imports: [LcRouteLineComponent, LcStatusBadgeComponent],
  template: `
    <article class="card" [style.border-top-color]="'var(--lc-st-' + color + '-bar)'">
      <div class="head">
        <lc-route-line [from]="request.stationName" [to]="request.destinationName" />
        <lc-status-badge [status]="request.status" />
      </div>
      <p class="meta">{{ date }} · {{ time }} · {{ passengers }}</p>
      <div class="footer"><ng-content select="[footer]" /></div>
    </article>
  `,
  styles: [`
    :host { display: block; }
    .card { background: var(--lc-surface); border: 1px solid var(--lc-line); border-top: 4px solid; border-radius: var(--lc-r-md); padding: 16px 20px; }
    .head { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; flex-wrap: wrap; }
    .meta { margin-top: 8px; font-size: 14px; line-height: 20px; color: var(--lc-muted); }
    .footer { display: flex; justify-content: flex-end; gap: 8px; margin-top: 16px; flex-wrap: wrap; }
    .footer:empty { display: none; }
  `],
})
export class LcRequestCardComponent {
  @Input({ required: true }) request!: TripRequest;
  get color() { return statusColor(this.request.status); }
  get date() { return formatDate(this.request.travelDate); }
  get time() { return formatHeure(this.request.travelTime); }
  get passengers() { return formatPassagers(this.request.passengerCount); }
}
