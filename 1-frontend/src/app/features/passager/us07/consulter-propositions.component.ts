import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin } from 'rxjs';
import { Proposal, TripRequest } from '../../../core/models';
import {
  LcAlertComponent, LcButtonComponent, LcConfirmDialogComponent, LcEmptyStateComponent, 
  LcPageHeaderComponent, LcProposalCardComponent, LcRequestCardComponent, LcSpinnerComponent,
} from '../../../shared/ui';
import { Us07ConsulterPropositionsService } from './us07-consulter-propositions.service';
import { Us08AccepterPropositionService } from '../us08/us08-accepter-proposition.service';
import { formatHeure } from '../../../core/utils/format'; // Pour afficher "17 h" dans la modale

@Component({
  selector: 'app-consulter-propositions',
  standalone: true,
  imports: [
    LcAlertComponent, LcButtonComponent, LcConfirmDialogComponent, LcEmptyStateComponent, 
    LcPageHeaderComponent, LcProposalCardComponent, LcRequestCardComponent, LcSpinnerComponent,
  ],
  templateUrl: './consulter-propositions.component.html',
  styleUrl: './consulter-propositions.component.scss',
})
export class ConsulterPropositionsComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(Us07ConsulterPropositionsService);
  private readonly us08Service = inject(Us08AccepterPropositionService); // <-- NOUVEAU

  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly request = signal<TripRequest | null>(null);
  readonly proposals = signal<Proposal[]>([]);

  // --- NOUVEAU : États pour US08 ---
  readonly successMessage = signal<string | null>(null);
  readonly showConfirmDialog = signal(false);
  readonly selectedProposal = signal<Proposal | null>(null);
  readonly isAccepting = signal(false);

  // Pour afficher le message de la modale
  dialogMessage = '';

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.loading.set(true);
    this.error.set(null);
    this.successMessage.set(null);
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

  // --- NOUVEAU : Logique US08 ---

  // Ouvre la modale
  openAcceptDialog(proposal: Proposal): void {
    this.selectedProposal.set(proposal);
    // On prépare le texte demandé dans le context.md
    this.dialogMessage = `Vous confirmez le départ de ${formatHeure(proposal.departureTime)} avec ${proposal.driverName}. Les autres propositions ne seront plus disponibles.`;
    this.showConfirmDialog.set(true);
  }

  // Annule l'ouverture de la modale
  cancelAccept(): void {
    this.showConfirmDialog.set(false);
    this.selectedProposal.set(null);
  }

  // Confirme le trajet
  confirmAccept(): void {
    const proposal = this.selectedProposal();
    const req = this.request();
    if (!proposal || !req) return;

    this.isAccepting.set(true);
    this.us08Service.accepterProposition(proposal.id, req.id).subscribe({
      next: () => {
        this.showConfirmDialog.set(false);
        this.isAccepting.set(false);
        this.successMessage.set('Votre trajet est confirmé.');
        this.load(); // Recharge les données pour mettre à jour l'affichage (statuts)
      },
      error: () => {
        this.isAccepting.set(false);
        this.error.set('Une erreur est survenue lors de la confirmation.');
      }
    });
  }
}