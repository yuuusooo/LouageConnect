import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { Proposal, TripRequest } from '../../../core/models';
import { AuthService } from '../../../core/services/auth.service';
import { API_CONFIG } from '../../../core/config/api.config';

export interface SendProposalData {
  tripRequestId: number;
  departureTime: string; // HH:mm
  availableSeats: number;
}

// Les composants lisent e.message : on convertit l'erreur HTTP en Error(message)
const toError = (err: HttpErrorResponse) =>
  throwError(() => new Error(
    err.status === 0
      ? 'Le serveur est injoignable. Réessayez.'
      : err.error?.message ?? 'Une erreur est survenue. Réessayez.'
  ));

/**
 * Accès aux données de l'US06 via l'API :
 *  - GET  /trip-requests/:id            → la demande à laquelle répondre
 *  - POST /trip-requests/:id/proposals  → enregistre la proposition
 * Le jeton de connexion est ajouté par authInterceptor.
 */
@Injectable({ providedIn: 'root' })
export class Us06ProposerDepartService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);

  /** Récupère la demande à laquelle le chauffeur veut répondre. */
  getRequest(id: number): Observable<TripRequest> {
    if (!this.isDriver()) return this.notDriver();
    return this.http
      .get<TripRequest>(`${API_CONFIG.baseUrl}/trip-requests/${id}`)
      .pipe(catchError(toError));
  }

  /** Enregistre la proposition ; la demande passe à « proposed » (géré par le backend). */
  sendProposal(data: SendProposalData): Observable<Proposal> {
    if (!this.isDriver()) return this.notDriver();
    return this.http
      .post<Proposal>(`${API_CONFIG.baseUrl}/trip-requests/${data.tripRequestId}/proposals`, {
        departureTime: data.departureTime,
        availableSeats: data.availableSeats,
      })
      .pipe(catchError(toError));
  }

  private isDriver(): boolean {
    return this.auth.currentUser()?.role === 'driver';
  }

  private notDriver(): Observable<never> {
    return throwError(() => new Error('Connectez-vous avec un compte chauffeur pour proposer un départ.'));
  }
}