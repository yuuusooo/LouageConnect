import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { API_CONFIG } from '../../../core/config/api.config';
import { Proposal } from '../../../core/models';
import { AuthService } from '../../../core/services/auth.service';

interface RefuseProposalResponse {
  message: string;
  proposal: Proposal;
}

@Injectable({ providedIn: 'root' })
export class Us10RefuserPropositionService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly apiUrl = API_CONFIG.baseUrl;

  refuserProposition(proposalId: number): Observable<RefuseProposalResponse> {
    const userId = this.auth.currentUser()?.id ?? '';
    const headers = new HttpHeaders({
      Authorization: `Bearer ${userId}`,
    });

    return this.http
      .post<RefuseProposalResponse>(
        `${this.apiUrl}/proposals/${proposalId}/refuse`,
        {},
        { headers }
      )
      .pipe(
        catchError((err: HttpErrorResponse) =>
          throwError(
            () =>
              new Error(
                err.status === 0
                  ? 'Le serveur est injoignable. Réessayez.'
                  : err.error?.message ?? 'Impossible de refuser cette proposition.'
              )
          )
        )
      );
  }
}