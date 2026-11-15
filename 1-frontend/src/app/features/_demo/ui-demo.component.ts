import { Component } from '@angular/core';
import { PROPOSALS_TEST, TRIP_REQUESTS_TEST } from '../../core/data/test-data';
import {
  LcAlertComponent, LcButtonComponent, LcConfirmDialogComponent, LcEmptyStateComponent, LcFieldComponent,
  LcPageHeaderComponent, LcProposalCardComponent, LcRequestCardComponent, LcSpinnerComponent,
  LcStatTileComponent, LcStatusBadgeComponent,
} from '../../shared/ui';
import { STATIONS, destinationsOf } from '../../core/data/reference-data';

/** Page de vérification temporaire : route /demo-ui. À supprimer avant le rendu. */
@Component({
  selector: 'app-ui-demo',
  standalone: true,
  imports: [
    LcAlertComponent, LcButtonComponent, LcConfirmDialogComponent, LcEmptyStateComponent, LcFieldComponent,
    LcPageHeaderComponent, LcProposalCardComponent, LcRequestCardComponent, LcSpinnerComponent,
    LcStatTileComponent, LcStatusBadgeComponent,
  ],
  template: `
    <div class="lc-public">
      <span class="lc-public__brand">LouageConnect · aperçu des composants</span>
      <div class="lc-page">
        <lc-page-header title="Mes demandes">
          <lc-button actions>Nouvelle demande</lc-button>
        </lc-page-header>

        <lc-alert type="success">Votre demande est publiée.</lc-alert>
        <lc-alert type="error">E-mail ou mot de passe incorrect.</lc-alert>

        <div class="lc-list lc-list--2col">
          @for (d of demandes; track d.id) {
            <lc-request-card [request]="d">
              <lc-button footer variant="secondary">Voir les propositions</lc-button>
            </lc-request-card>
          }
          @for (p of propositions; track p.id) {
            <lc-proposal-card [proposal]="p">
              <lc-button footer variant="secondary">Refuser</lc-button>
              <lc-button footer (click)="dialog = true">Accepter</lc-button>
            </lc-proposal-card>
          }
        </div>

        <section class="lc-section">
          <h2>Formulaire</h2>
          <div class="lc-form-card" style="margin-left:0">
            <lc-field label="Station de départ">
              <select (change)="onStation($any($event.target).value)">
                <option value="">Choisir une station</option>
                @for (s of stations; track s.id) { <option [value]="s.id">{{ s.name }}</option> }
              </select>
            </lc-field>
            <lc-field label="Destination" hint="Les destinations dépendent de la station choisie.">
              <select [disabled]="!destinations.length">
                <option value="">Choisir une destination</option>
                @for (d of destinations; track d.id) { <option [value]="d.id">{{ d.name }}</option> }
              </select>
            </lc-field>
            <lc-field label="Heure souhaitée" error="Indiquez une heure."><input type="time" /></lc-field>
            <lc-button type="submit">Publier la demande</lc-button>
            <lc-button variant="ghost">Annuler</lc-button>
          </div>
        </section>

        <section class="lc-section">
          <h2>Divers</h2>
          <p style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px">
            <lc-status-badge status="pending" /><lc-status-badge status="proposed" />
            <lc-status-badge status="confirmed" /><lc-status-badge status="accepted" />
            <lc-status-badge status="refused" /><lc-status-badge status="not_selected" />
            <lc-status-badge status="cancelled" />
          </p>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-bottom:16px">
            <lc-stat-tile label="Demandes" [value]="12" />
            <lc-stat-tile label="Propositions" [value]="8" />
            <lc-stat-tile label="Confirmations" [value]="5" />
          </div>
          <lc-empty-state title="Aucune demande pour le moment" text="Publiez votre première demande pour recevoir des propositions de départ.">
            <lc-button action>Nouvelle demande</lc-button>
          </lc-empty-state>
          <lc-spinner label="Chargement" />
        </section>
      </div>
    </div>

    @if (dialog) {
      <lc-confirm-dialog title="Confirmer ce trajet ?"
        message="Vous confirmez le départ de 9 h 30 avec Sami Gharbi. Les autres propositions ne seront plus disponibles."
        confirmLabel="Confirmer le trajet" (confirmed)="dialog = false" (cancelled)="dialog = false" />
    }
  `,
})
export class UiDemoComponent {
  demandes = TRIP_REQUESTS_TEST;
  propositions = PROPOSALS_TEST;
  stations = STATIONS;
  destinations = destinationsOf(0);
  dialog = false;

  onStation(id: string) { this.destinations = destinationsOf(Number(id)); }
}
