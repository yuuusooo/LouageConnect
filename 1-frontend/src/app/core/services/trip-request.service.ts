import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, map, throwError, timer, switchMap } from 'rxjs';
import { API_CONFIG } from '../config/api.config';
import { TripRequest } from '../models';
import { AuthService } from './auth.service';

/** Simulations disponibles pour tester les états de l'écran (paramètre d'URL ?etat=). */
export type TripRequestSimulation = 'vide' | 'erreur';

interface ListMineResponse {
  data: TripRequest[];
}

@Injectable({ providedIn: 'root' })
export class TripRequestService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly apiUrl = API_CONFIG.baseUrl;

  /** Demandes du passager connecté depuis l'API MySQL (GET /api/trip-requests/mine). */
  listForPassenger(passengerId: number, simulate?: TripRequestSimulation): Observable<TripRequest[]> {
    if (simulate === 'erreur') {
      return timer(300).pipe(switchMap(() => throwError(() => new Error('simulated-error'))));
    }
    if (simulate === 'vide') {
      return timer(300).pipe(map(() => []));
    }

    const activeId = this.auth.currentUser()?.id ?? passengerId;
    const headers = new HttpHeaders({
      Authorization: `Bearer ${activeId}`,
    });

    return this.http
      .get<ListMineResponse>(`${this.apiUrl}/trip-requests/mine`, { headers })
      .pipe(map((res) => res.data ?? []));
  }
}