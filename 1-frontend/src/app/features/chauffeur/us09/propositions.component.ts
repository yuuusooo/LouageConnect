import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import {
  LcAlertComponent, LcButtonComponent, LcEmptyStateComponent,
  LcPageHeaderComponent, LcProposalCardComponent, LcSpinnerComponent,
} from '../../../shared/ui';
import { formatDate, formatHeure, formatPassagers } from '../../../core/utils/format';
import { ProposalView, Us09PropositionsService } from './us09-propositions.service';

@Component({
  selector: 'app-propositions',
  imports: [
    LcAlertComponent, LcButtonComponent, LcEmptyStateComponent,
    LcPageHeaderComponent, LcProposalCardComponent, LcSpinnerComponent,
  ],
  templateUrl: './propositions.component.html',
  styleUrl: './propositions.component.scss',
})
export class PropositionsComponent {
  private readonly service = inject(Us09PropositionsService);
  private readonly router = inject(Router);

  readonly items = signal<ProposalView[]>([]);
  readonly loading = signal(true);
  readonly error = signal<string | null>(null);

  protected readonly formatDate = formatDate;
  protected readonly formatHeure = formatHeure;
  protected readonly formatPassagers = formatPassagers;

  constructor() {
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
}