import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Proposal, TripRequest } from '../../../core/models';
import {
  LcAlertComponent, LcButtonComponent, LcEmptyStateComponent, LcPageHeaderComponent,
  LcProposalCardComponent, LcRequestCardComponent, LcSpinnerComponent,
} from '../../../shared/ui';
import { Us07ConsulterPropositionsService } from './us07-consulter-propositions.service';

/**
 * US07 — Consulter les propositions reçues. Route : /passager/demandes/:id
 *
 * Les actions « Accepter » (US08), « Refuser » (US10) et « Annuler la demande » (US11)
 * s'ajoutent dans le template, aux endroits marqués par des commentaires.
 * Après une action, appeler load() pour recharger la demande et ses propositions.
 */
@Component({
  selector: 'app-consulter-propositions',
  standalone: true,
  imports: [
    LcAlertComponent, LcButtonComponent, LcEmptyStateComponent, LcPageHeaderComponent,
    LcProposalCardComponent, LcRequestCardComponent, LcSpinnerComponent,
  ],
  templateUrl: './consulter-propositions.component.html',
  styleUrl: './consulter-propositions.component.scss',
})
export class ConsulterPropositionsComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(Us07ConsulterPropositionsService);

  // États de l'écran : chargement, erreur, contenu (vide = aucune proposition)
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly request = signal<TripRequest | null>(null);
  readonly proposals = signal<Proposal[]>([]);

  ngOnInit(): void {
    this.load();
  }

  /** Charge (ou recharge) la demande et ses propositions. */
  load(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.loading.set(true);
    this.error.set(null);
    forkJoin({
      request: this.service.getRequest(id),
      proposals: this.service.getProposals(id),
    }).subscribe({
      next: ({ request, proposals }) => {
        this.request.set(request);
        this.proposals.set(proposals);
        this.loading.set(false);
      },
      error: (e: Error) => {
        this.error.set(e.message);
        this.loading.set(false);
      },
    });
  }

  countLabel(): string {
    const n = this.proposals().length;
    return n === 1 ? '1 proposition reçue' : `${n} propositions reçues`;
  }

  back(): void {
    this.router.navigate(['/passager/demandes']);
  }
}
