import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_CONFIG } from '../../../core/config/api.config';
import { Proposal } from '../../../core/models';

@Injectable({ providedIn: 'root' })
export class Us13AnnulerPropositionService {
  private readonly http = inject(HttpClient);

  cancel(proposalId: number): Observable<Proposal> {
    return this.http.patch<Proposal>(`${API_CONFIG.baseUrl}/proposals/${proposalId}/driver-cancel`, {});
  }
}