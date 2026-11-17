import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import {
  LcAlertComponent,
  LcButtonComponent,
  LcEmptyStateComponent,
  LcPageHeaderComponent,
  LcRequestCardComponent,
  LcSpinnerComponent,
} from '../../../shared/ui';
import { TripRequest } from '../../../core/models';
import { AuthService } from '../../../core/services/auth.service';
import { TripRequestService, TripRequestSimulation } from '../../../core/services/trip-request.service';

type ViewState = 'loading' | 'error' | 'empty' | 'content';

/** US04 — Mes demandes (/passager/demandes). */
@Component({
  selector: 'app-mes-demandes',
  imports: [
    LcAlertComponent,
    LcButtonComponent,
    LcEmptyStateComponent,
    LcPageHeaderComponent,
    LcRequestCardComponent,
    LcSpinnerComponent,
  ],
  templateUrl: './mes-demandes.component.html',
  styleUrl: './mes-demandes.component.scss',
})
export class MesDemandesComponent {
  private readonly auth = inject(AuthService);
  private readonly service = inject(TripRequestService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  readonly requests = signal<TripRequest[]>([]);
  readonly loading = signal(true);
  readonly failed = signal(false);

  /** Message transmis par US03 : { flash: 'published' } ou { flash: { type: 'success', text: '...' } }. */
  readonly published = signal(this.hasSuccessFlash());

  readonly state = computed<ViewState>(() => {
    if (this.loading()) return 'loading';
    if (this.failed()) return 'error';
    return this.requests().length === 0 ? 'empty' : 'content';
  });

  constructor() {
    this.load();
  }

  load(): void {
    const user = this.auth.currentUser();
    if (!user) return;
    const etat = this.route.snapshot.queryParamMap.get('etat');
    const simulate: TripRequestSimulation | undefined =
      etat === 'vide' || etat === 'erreur' ? etat : undefined;

    this.loading.set(true);
    this.failed.set(false);
    this.service
      .listForPassenger(user.id, simulate)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (list) => {
          this.requests.set(list);
          this.loading.set(false);
        },
        error: () => {
          this.failed.set(true);
          this.loading.set(false);
        },
      });
  }

  newRequest(): void {
    this.router.navigateByUrl('/passager/demandes/nouvelle');
  }

  viewProposals(id: number): void {
    this.router.navigateByUrl(`/passager/demandes/${id}`);
  }

  private hasSuccessFlash(): boolean {
    const state = this.router.currentNavigation()?.extras.state ?? history.state;
    const flash = state?.['flash'];
    if (flash === 'published') return true;
    if (flash && typeof flash === 'object' && flash['type'] === 'success') return true;
    return false;
  }
}