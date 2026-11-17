import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Observable, catchError, map, throwError } from 'rxjs';
import { Proposal, TripRequest } from '../../../core/models';
import { AuthService } from '../../../core/services/auth.service';

const API_URL = 'http://localhost:3000/api';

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
 * Accès aux données de l'US07 via l'API (GET /api/trip-requests/:id/proposals).
 * Mêmes noms de méthodes et mêmes types de retour qu'avec les données de test.
 */
@Injectable({ providedIn: 'root' })
export class Us07ConsulterPropositionsService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);

  /** Demande du passager connecté. Le backend refuse celle d'un autre passager. */
  getRequest(id: number): Observable<TripRequest> {
    return this.fetch(id).pipe(map(r => r.request));
  }

  /** Propositions reçues pour une demande. */
  getProposals(tripRequestId: number): Observable<Proposal[]> {
    return this.fetch(tripRequestId).pipe(map(r => r.proposals));
  }

  // Un seul appel à l'API pour les deux méthodes.
  // Authorization: Bearer <id> est accepté par le backend en attendant le vrai jeton d'US02.
  private fetch(id: number): Observable<ProposalsResponse> {
    const user = this.auth.currentUser();
    const headers = new HttpHeaders({ Authorization: `Bearer ${user?.id ?? ''}` });
    return this.http
      .get<ProposalsResponse>(`${API_URL}/trip-requests/${id}/proposals`, { headers })
      .pipe(catchError(toError));
  }
}