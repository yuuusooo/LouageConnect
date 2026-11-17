import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class Us08AccepterPropositionService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'http://localhost:3000/api';

  accepterProposition(proposalId: number, requestId: number): Observable<any> {
    // On récupère l'utilisateur connecté depuis le sessionStorage
    const rawUser = sessionStorage.getItem('lc_user');
    let userId = '';
    if (rawUser) {
      userId = JSON.parse(rawUser).id;
    }

    // On prépare le header attendu par le middleware de Rayen
    const headers = new HttpHeaders({
      'x-user-id': String(userId)
    });

    // On envoie la requête POST au backend
    return this.http.post(`${this.apiUrl}/proposals/${proposalId}/accept`, {}, { headers });
  }
}