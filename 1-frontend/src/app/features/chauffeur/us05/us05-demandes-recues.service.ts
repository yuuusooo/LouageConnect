import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Observable, catchError, map, throwError } from 'rxjs';
import { API_CONFIG } from '../../../core/config/api.config';
import { AuthService } from '../../../core/services/auth.service';
import { DriverRoute, TripRequest } from '../../../core/models';

const DEFAULT_TEST_DRIVER_ID = 2;

export interface ReceivedRequests {
  route: DriverRoute;
  requests: TripRequest[];
}

interface DriverRequestsApiResponse {
  driverRoute: DriverRoute;
  requests: TripRequest[];
}

@Injectable({ providedIn: 'root' })
export class Us05DemandesRecuesService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly apiUrl = API_CONFIG.baseUrl;

  private getAuthHeaders(): HttpHeaders {
    const userId = this.auth.currentUser()?.id ?? DEFAULT_TEST_DRIVER_ID;
    return new HttpHeaders({
      Authorization: `Bearer ${userId}`,
    });
  }

  getReceivedRequests(): Observable<ReceivedRequests> {
    return this.http
      .get<DriverRequestsApiResponse>(`${this.apiUrl}/trip-requests/driver`, {
        headers: this.getAuthHeaders(),
      })
      .pipe(
        map((res) => ({
          route: res.driverRoute,
          requests: res.requests,
        })),
        catchError((err) => this.handleError(err)),
      );
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    const backendMessage =
      error?.error?.message ||
      (error.status === 0
        ? 'Impossible de joindre le serveur. Vérifiez que le backend est démarré.'
        : 'Impossible de charger les demandes. Réessayez dans un instant.');
    return throwError(() => new Error(backendMessage));
  }
}