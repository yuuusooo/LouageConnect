import { Injectable, inject } from '@angular/core';
import { Observable, mergeMap, of, throwError, timer } from 'rxjs';
import { PROPOSALS_TEST, TRIP_REQUESTS_TEST } from '../../../core/data/test-data';
import { Proposal, TripRequest } from '../../../core/models';
import { AuthService } from '../../../core/services/auth.service';

/**
 * Accès aux données de l'US07, en version « données de test ».
 * À remplacer par des appels HTTP vers l'API quand le backend sera prêt :
 * garder les mêmes noms de méthodes et les mêmes types de retour.
 */
@Injectable({ providedIn: 'root' })
export class Us07ConsulterPropositionsService {
  private readonly auth = inject(AuthService);

  /** Demande du passager connecté. Une demande d'un autre passager est traitée comme introuvable. */
  getRequest(id: number): Observable<TripRequest> {
    const user = this.auth.currentUser();
    const request = TRIP_REQUESTS_TEST.find(r => r.id === id);
    if (user?.role !== 'passenger' || !request || request.passengerId !== user.id) {
      return this.fail('Cette demande est introuvable.');
    }
    return this.later({ ...request });
  }

  /** Propositions reçues pour une demande, de la plus ancienne à la plus récente. */
  getProposals(tripRequestId: number): Observable<Proposal[]> {
    const proposals = PROPOSALS_TEST
      .filter(p => p.tripRequestId === tripRequestId)
      .sort((a, b) => a.id - b.id)
      .map(p => ({ ...p }));
    return this.later(proposals);
  }

  private later<T>(value: T): Observable<T> {
    return timer(300).pipe(mergeMap(() => of(value))); // simule le temps de réponse d'une API
  }

  private fail(message: string): Observable<never> {
    return timer(300).pipe(mergeMap(() => throwError(() => new Error(message))));
  }
}
