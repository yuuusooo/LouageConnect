import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Observable, catchError, map, throwError } from 'rxjs';
import { API_CONFIG } from '../../../core/config/api.config';
import { Destination, Station, TripRequest } from '../../../core/models';
import { USERS_TEST } from '../../../core/data/test-data';
import { AuthService } from '../../../core/services/auth.service';
export interface PublishTripRequestInput {
  stationId: number;
  destinationId: number;
  travelDate: string;
  travelTime: string;
  passengerCount: number;
}

interface PublishTripRequestResponse {
  message: string;
  data: TripRequest;
}

@Injectable({ providedIn: 'root' })
export class Us03PublierDemandeService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = API_CONFIG.baseUrl;

  /** Date du jour au format local AAAA-MM-JJ pour l'attribut [min] du champ date. */
  todayIso(): string {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  /**
   * Prépare l'en-tête d'authentification.
   * Dès que US02 (connexion) sera intégré, le jeton lu depuis `localStorage` sera utilisé automatiquement.
   */
  private readonly auth = inject(AuthService);
 private getAuthHeaders(): HttpHeaders {
  const userId = this.auth.currentUser()?.id ?? 1;
  return new HttpHeaders({
    Authorization: `Bearer ${userId}`,
  });
}

  getStations(): Observable<Station[]> {
    return this.http
      .get<Station[]>(`${this.apiUrl}/stations`)
      .pipe(catchError((err) => this.handleError(err)));
  }

  getDestinationsByStation(stationId: number): Observable<Destination[]> {
    return this.http
      .get<Destination[]>(`${this.apiUrl}/destinations`, {
        params: { stationId: String(stationId) },
      })
      .pipe(catchError((err) => this.handleError(err)));
  }

  publish(input: PublishTripRequestInput): Observable<TripRequest> {
    return this.http
      .post<PublishTripRequestResponse>(`${this.apiUrl}/trip-requests`, input, {
        headers: this.getAuthHeaders(),
      })
      .pipe(
        map((res) => res.data),
        catchError((err) => this.handleError(err))
      );
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    const backendMessage =
      error?.error?.message ||
      (error.status === 0
        ? 'Impossible de joindre le serveur. Vérifiez que le backend est démarré.'
        : "Votre demande n'a pas pu être publiée. Réessayez dans un instant.");
    return throwError(() => new Error(backendMessage));
  }
}