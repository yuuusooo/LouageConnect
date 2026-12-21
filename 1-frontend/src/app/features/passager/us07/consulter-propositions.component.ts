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
import { Us10RefuserPropositionService } from '../us10/us10-refuser-proposition.service';
import { formatHeure } from '../../../core/utils/format';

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
  private readonly us08Service = inject(Us08AccepterPropositionService);
  private readonly us10Service = inject(Us10RefuserPropositionService);

  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly request = signal<TripRequest | null>(null);
  readonly proposals = signal<Proposal[]>([]);

  // États US08 (Accepter)
  readonly successMessage = signal<string | null>(null);
  readonly showConfirmDialog = signal(false);
  readonly selectedProposal = signal<Proposal | null>(null);
  readonly isAccepting = signal(false);
  dialogMessage = '';

  // États US10 (Refuser)
  readonly showRefuseDialog = signal(false);
  readonly proposalToRefuse = signal<Proposal | null>(null);
  readonly isRefusing = signal(false);
  refuseDialogMessage = '';

  // États US11 (Annuler la demande)
  readonly showCancelDialog = signal(false);
  readonly isCancelling = signal(false);
  readonly cancelError = signal<string | null>(null);

  ngOnInit(): void {
    this.load();
  }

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

  // --- Logique US08 : Accepter ---
  openAcceptDialog(proposal: Proposal): void {
    this.selectedProposal.set(proposal);
    this.dialogMessage = `Vous confirmez le départ de ${formatHeure(proposal.departureTime)} avec ${proposal.driverName}. Les autres propositions ne seront plus disponibles.`;
    this.showConfirmDialog.set(true);
  }

  cancelAccept(): void {
    this.showConfirmDialog.set(false);
    this.selectedProposal.set(null);
  }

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
        this.load();
      },
      error: () => {
        this.isAccepting.set(false);
        this.error.set('Une erreur est survenue lors de la confirmation.');
      }
    });
  }

  // --- Logique US10 : Refuser ---
  openRefuseDialog(proposal: Proposal): void {
    this.proposalToRefuse.set(proposal);
    this.refuseDialogMessage = `Voulez-vous vraiment refuser le départ de ${formatHeure(proposal.departureTime)} proposé par ${proposal.driverName} ? Votre demande restera ouverte aux autres chauffeurs.`;
    this.showRefuseDialog.set(true);
  }

  cancelRefuse(): void {
    this.showRefuseDialog.set(false);
    this.proposalToRefuse.set(null);
  }

  confirmRefuse(): void {
    const proposal = this.proposalToRefuse();
    if (!proposal) return;

    this.isRefusing.set(true);
    this.us10Service.refuserProposition(proposal.id).subscribe({
      next: (res) => {
        this.showRefuseDialog.set(false);
        this.proposalToRefuse.set(null);
        this.isRefusing.set(false);
        this.successMessage.set(res.message || 'La proposition a été refusée.');
        this.load();
      },
      error: (err: Error) => {
        this.showRefuseDialog.set(false);
        this.isRefusing.set(false);
        this.error.set(err.message);
      }
    });
  }

  // --- Logique US11 : Annuler la demande ---
  openCancelDialog(): void {
    this.cancelError.set(null);
    this.showCancelDialog.set(true);
  }

  closeCancelDialog(): void {
    this.showCancelDialog.set(false);
  }

  confirmCancel(): void {
    const req = this.request();
    if (!req || this.isCancelling()) return;

    this.isCancelling.set(true);
    this.service.cancelRequest(req.id).subscribe({
      next: (res) => {
        this.showCancelDialog.set(false);
        this.isCancelling.set(false);
        this.successMessage.set(res.message || 'La demande a été annulée.');
        this.load();
      },
      error: (err: Error) => {
        this.showCancelDialog.set(false);
        this.isCancelling.set(false);
        this.cancelError.set(err.message);
      }
    });
  }
}