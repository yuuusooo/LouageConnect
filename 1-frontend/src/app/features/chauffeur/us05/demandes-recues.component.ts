import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import {
  LcAlertComponent,
  LcButtonComponent,
  LcEmptyStateComponent,
  LcPageHeaderComponent,
  LcRequestCardComponent,
  LcSpinnerComponent,
} from '../../../shared/ui';
import { DriverRoute, TripRequest } from '../../../core/models';
import { Us05DemandesRecuesService } from './us05-demandes-recues.service';

type ScreenState = 'loading' | 'empty' | 'error' | 'content';

const LOAD_ERROR_FALLBACK = 'Impossible de charger les demandes. Réessayez dans un instant.';

@Component({
  selector: 'app-demandes-recues',
  standalone: true,
  imports: [
    LcAlertComponent,
    LcButtonComponent,
    LcEmptyStateComponent,
    LcPageHeaderComponent,
    LcRequestCardComponent,
    LcSpinnerComponent,
  ],
  templateUrl: './demandes-recues.component.html',
  styleUrl: './demandes-recues.component.scss',
})
export class DemandesRecuesComponent implements OnInit {
  private readonly service = inject(Us05DemandesRecuesService);
  private readonly router = inject(Router);

  protected readonly state = signal<ScreenState>('loading');
  protected readonly driverRoute = signal<DriverRoute | null>(null);
  protected readonly requests = signal<TripRequest[]>([]);
  protected readonly errorMessage = signal(LOAD_ERROR_FALLBACK);

  /** Texte de l'état vide : « … les nouvelles demandes vers {destination} apparaissent ici. » */
  protected readonly emptyText = computed(
    () =>
      `Revenez plus tard : les nouvelles demandes vers ${
        this.driverRoute()?.destinationName ?? 'votre destination'
      } apparaissent ici.`,
  );

  ngOnInit(): void {
    this.load();
  }

  /** Charge les demandes (états : chargement, vide, erreur, contenu). */
  protected load(): void {
    this.state.set('loading');
    this.service.getReceivedRequests().subscribe({
      next: ({ route, requests }) => {
        this.driverRoute.set(route);
        this.requests.set(requests);
        this.state.set(requests.length > 0 ? 'content' : 'empty');
      },
      error: (error: Error) => {
        this.errorMessage.set(error?.message || LOAD_ERROR_FALLBACK);
        this.state.set('error');
      },
    });
  }

  /** Mène à l'écran de US06. */
  protected propose(request: TripRequest): void {
    this.router.navigate(['/chauffeur/demandes', request.id, 'proposer']);
  }
}