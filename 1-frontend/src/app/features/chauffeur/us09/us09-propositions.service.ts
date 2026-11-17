import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { API_CONFIG } from '../../../core/config/api.config';
import { Proposal, TripRequest } from '../../../core/models';
import { AuthService } from '../../../core/services/auth.service';

export interface ProposalView {
  proposal: Proposal;
  request?: TripRequest;
}

@Injectable({ providedIn: 'root' })
export class Us09PropositionsService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);
  private readonly apiUrl = API_CONFIG.baseUrl;

  list(): Observable<ProposalView[]> {
    const user = this.auth.currentUser();
    if (!user) {
      return throwError(() => new Error('not-authenticated'));
    }

    const headers = new HttpHeaders({
      Authorization: `Bearer ${user.id}`,
    });

    return this.http.get<ProposalView[]>(`${this.apiUrl}/proposals/mine`, { headers });
  }
}