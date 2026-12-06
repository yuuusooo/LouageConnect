import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, switchMap, throwError, timer } from 'rxjs';
import { API_CONFIG } from '../../../core/config/api.config';
import { TripRequest } from '../../../core/models';

/** Simulations pour tester les états de l'écran (paramètre d'URL ?etat=). */
export type TableauDeBordSimulation = 'vide' | 'erreur';

export interface DashboardDestination {
  destinationId: number;
  destinationName: string;
  stationName: string;
  requestCount: number;
}

/** Réponse de GET /api/admin/dashboard (US12). */
export interface Dashboard {
  totals: { requests: number; proposals: number; confirmations: number };
  byDestination: DashboardDestination[];
  recentRequests: TripRequest[];
}

const EMPTY_DASHBOARD: Dashboard = {
  totals: { requests: 0, proposals: 0, confirmations: 0 },
  byDestination: [],
  recentRequests: [],
};

@Injectable({ providedIn: 'root' })
export class TableauDeBordService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = API_CONFIG.baseUrl;

  /** Le jeton est ajouté par authInterceptor. */
  getDashboard(simulate?: TableauDeBordSimulation): Observable<Dashboard> {
    if (simulate === 'erreur') {
      return timer(300).pipe(switchMap(() => throwError(() => new Error('simulated-error'))));
    }
    if (simulate === 'vide') {
      return timer(300).pipe(map(() => EMPTY_DASHBOARD));
    }
    return this.http.get<Dashboard>(`${this.apiUrl}/admin/dashboard`);
  }
}