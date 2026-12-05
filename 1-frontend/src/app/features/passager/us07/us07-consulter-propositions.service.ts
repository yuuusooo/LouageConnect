import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, map, throwError } from 'rxjs';
import { Proposal, TripRequest } from '../../../core/models';
import { API_CONFIG } from '../../../core/config/api.config';

interface ProposalsResponse {
  request: TripRequest;
  proposals: Proposal[];
}

// Les composants lisent e.message : on convertit l'erreur HTTP en Error(message)
const toError = (err: HttpErrorResponse) =>
  throwError(() => new Error(
    err.status === 0
      ? 'Le serveur est injoignable. Réessayez.'
      : err.error?.message ?? 'Une erreur est survenue. Réessayez.'
  ));

/**
 * Accès aux données de l'US07 via l'API (GET /trip-requests/:id/proposals).
 * Le jeton de connexion est ajouté par authInterceptor ; le backend vérifie
 * que la demande appartient bien au passager connecté.
 */
@Injectable({ providedIn: 'root' })
export class Us07ConsulterPropositionsService {
  private readonly http = inject(HttpClient);

  /** Demande du passager connecté. */
  getRequest(id: number): Observable<TripRequest> {
    return this.fetch(id).pipe(map(r => r.request));
  }

  /** Propositions reçues pour une demande. */
  getProposals(tripRequestId: number): Observable<Proposal[]> {
    return this.fetch(tripRequestId).pipe(map(r => r.proposals));
  }

  /** US11 — Annuler une demande non confirmée. */
  cancelRequest(id: number): Observable<{ message: string; request: TripRequest }> {
    return this.http
      .patch<{ message: string; request: TripRequest }>(
        `${API_CONFIG.baseUrl}/trip-requests/${id}/cancel`,
        {}
      )
      .pipe(catchError(toError));
  }

  // Un seul appel à l'API pour les deux méthodes.
  private fetch(id: number): Observable<ProposalsResponse> {
    return this.http
      .get<ProposalsResponse>(`${API_CONFIG.baseUrl}/trip-requests/${id}/proposals`)
      .pipe(catchError(toError));
  }
}