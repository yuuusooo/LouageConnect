import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Observable, catchError, map, tap, throwError } from 'rxjs';
import { API_CONFIG } from '../../../core/config/api.config';
import { Destination, Station, User } from '../../../core/models';
import { AuthService } from '../../../core/services/auth.service';

export interface UpdateProfilePayload {
  fullName: string;
  currentPassword?: string;
  newPassword?: string;
  destinationId?: number | null;
}

interface ProfileResponse {
  message?: string;
  user: User;
}

const toError = (err: HttpErrorResponse) =>
  throwError(
    () =>
      new Error(
        err.status === 0
          ? 'Impossible de joindre le serveur. Vérifiez que le backend est démarré.'
          : err.error?.message ?? 'Une erreur est survenue lors de la mise à jour du profil.'
      )
  );

@Injectable({ providedIn: 'root' })
export class Us19ProfilService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly apiUrl = API_CONFIG.baseUrl;

  private getAuthHeaders(): HttpHeaders {
    const token = this.auth.token() ?? String(this.auth.currentUser()?.id ?? '');
    return new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });
  }

  getProfile(): Observable<User> {
    return this.http
      .get<ProfileResponse>(`${this.apiUrl}/auth/profile`, { headers: this.getAuthHeaders() })
      .pipe(
        map((res) => res.user),
        tap((user) => this.auth.updateCurrentUser(user)),
        catchError(toError)
      );
  }

  updateProfile(payload: UpdateProfilePayload): Observable<{ message: string; user: User }> {
    return this.http
      .patch<ProfileResponse>(`${this.apiUrl}/auth/profile`, payload, {
        headers: this.getAuthHeaders(),
      })
      .pipe(
        tap((res) => this.auth.updateCurrentUser(res.user)),
        map((res) => ({
          message: res.message || 'Votre profil a été mis à jour.',
          user: res.user,
        })),
        catchError(toError)
      );
  }

  getStations(): Observable<Station[]> {
    return this.http.get<Station[]>(`${this.apiUrl}/stations`).pipe(catchError(toError));
  }

  getDestinationsByStation(stationId: number): Observable<Destination[]> {
    return this.http
      .get<Destination[]>(`${this.apiUrl}/destinations`, {
        params: { stationId: String(stationId) },
      })
      .pipe(catchError(toError));
  }
}