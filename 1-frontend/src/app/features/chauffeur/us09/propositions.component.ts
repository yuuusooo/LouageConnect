import { Component, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import {
  LcAlertComponent, LcButtonComponent, LcConfirmDialogComponent, LcEmptyStateComponent,
  LcPageHeaderComponent, LcProposalCardComponent, LcSpinnerComponent,
} from '../../../shared/ui';
import { formatDate, formatHeure, formatPassagers } from '../../../core/utils/format';
import { Proposal } from '../../../core/models';
import { Us13AnnulerPropositionService } from '../us13/us13-annuler-proposition.service';
import { ProposalView, Us09PropositionsService } from './us09-propositions.service';

@Component({
  selector: 'app-propositions',
  imports: [
    LcAlertComponent, LcButtonComponent, LcConfirmDialogComponent, LcEmptyStateComponent,
    LcPageHeaderComponent, LcProposalCardComponent, LcSpinnerComponent,
  ],
  templateUrl: './propositions.component.html',
  styleUrl: './propositions.component.scss',
})
export class PropositionsComponent {
  private readonly service = inject(Us09PropositionsService);
  private readonly cancelService = inject(Us13AnnulerPropositionService);
  private readonly router = inject(Router);

  readonly items = signal<ProposalView[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  // US13
  readonly proposalToCancel = signal<Proposal | null>(null);
  readonly cancelling = signal(false);
  readonly success = signal<string | null>(null);
  readonly cancelError = signal<string | null>(null);

  protected readonly formatDate = formatDate;
  protected readonly formatHeure = formatHeure;
  protected readonly formatPassagers = formatPassagers;

  constructor() {
    this.load();
  }

  private load(): void {
    this.service.list().subscribe({
      next: items => {
        this.items.set(items);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Impossible de charger vos propositions. Réessayez dans un instant.');
        this.loading.set(false);
      },
    });
  }

  goToRequests(): void {
    this.router.navigateByUrl('/chauffeur/demandes');
  }

  openCancelDialog(proposal: Proposal): void {
    this.success.set(null);
    this.cancelError.set(null);
    this.proposalToCancel.set(proposal);
  }

  closeCancelDialog(): void {
    this.proposalToCancel.set(null);
  }

  confirmCancel(): void {
    const proposal = this.proposalToCancel();
    if (!proposal || this.cancelling()) return;

    this.cancelling.set(true);
    this.cancelService.cancel(proposal.id).subscribe({
      next: () => {
        this.proposalToCancel.set(null);
        this.cancelling.set(false);
        this.success.set('Votre proposition est annulée.');
        this.load();
      },
      error: (err: HttpErrorResponse) => {
        this.proposalToCancel.set(null);
        this.cancelling.set(false);
        this.cancelError.set(err.error?.message ?? "Impossible d'annuler la proposition. Réessayez dans un instant.");
        this.load();
      },
    });
  }
}