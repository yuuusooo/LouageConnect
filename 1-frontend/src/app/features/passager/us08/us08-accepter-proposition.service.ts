import { Injectable } from '@angular/core';
import { Observable, timer, mergeMap } from 'rxjs';
import { PROPOSALS_TEST, TRIP_REQUESTS_TEST } from '../../../core/data/test-data';

@Injectable({ providedIn: 'root' })
export class Us08AccepterPropositionService {

  accepterProposition(proposalId: number, requestId: number): Observable<boolean> {
    // 1. Trouver la demande et la passer en "Confirmée"
    const request = TRIP_REQUESTS_TEST.find(r => r.id === requestId);
    if (request) {
      request.status = 'confirmed';
    }

    // 2. Parcourir toutes les propositions de cette demande
    PROPOSALS_TEST.forEach(p => {
      if (p.tripRequestId === requestId) {
        if (p.id === proposalId) {
          // C'est la proposition choisie -> Acceptée
          p.status = 'accepted';
        } else {
          // Les autres -> Non retenues (Plus disponible)
          p.status = 'not_selected';
        }
      }
    });

    // 3. On simule un délai réseau de 300ms et on renvoie true (succès)
    return timer(300).pipe(mergeMap(() => [true]));
  }
}