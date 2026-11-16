import { Injectable, inject } from '@angular/core';
import { Observable, mergeMap, of, throwError, timer } from 'rxjs';
import { PROPOSALS_TEST, TRIP_REQUESTS_TEST } from '../../../core/data/test-data';
import { Proposal, TripRequest, User } from '../../../core/models';
import { AuthService } from '../../../core/services/auth.service';

export interface SendProposalData {
  tripRequestId: number;
  departureTime: string; // HH:mm
  availableSeats: number;
}

/**
 * Accès aux données de l'US06, en version « données de test ».
 * À remplacer par des appels HTTP vers l'API quand le backend sera prêt :
 * garder les mêmes noms de méthodes et les mêmes types de retour,
 * le composant n'aura alors pas à changer.
 * Le chauffeur est celui qui est connecté (AuthService.currentUser()).
 */
@Injectable({ providedIn: 'root' })
export class Us06ProposerDepartService {
  private readonly auth = inject(AuthService);

  /** Chauffeur connecté, ou null si personne n'est connecté ou si ce n'est pas un chauffeur. */
  private get driver(): User | null {
    const user = this.auth.currentUser();
    return user?.role === 'driver' && user.driverRoute ? user : null;
  }

  /** Récupère la demande à laquelle le chauffeur veut répondre. */
  getRequest(id: number): Observable<TripRequest> {
    const driver = this.driver;
    if (!driver) return this.fail('Connectez-vous avec un compte chauffeur pour proposer un départ.');

    const request = TRIP_REQUESTS_TEST.find(r => r.id === id);
    const error = this.checkRequest(request, driver);
    if (error) return this.fail(error);
    return this.later({ ...request! });
  }

  /** Enregistre la proposition ; la demande passe à « proposed ». */
  sendProposal(data: SendProposalData): Observable<Proposal> {
    const driver = this.driver;
    if (!driver) return this.fail('Connectez-vous avec un compte chauffeur pour proposer un départ.');

    const request = TRIP_REQUESTS_TEST.find(r => r.id === data.tripRequestId);
    const error = this.checkRequest(request, driver);
    if (error) return this.fail(error);
    if (data.availableSeats < request!.passengerCount) {
      return this.fail(`Il faut au moins ${request!.passengerCount} places pour accueillir les passagers de cette demande.`);
    }

    const proposal: Proposal = {
      id: Math.max(0, ...PROPOSALS_TEST.map(p => p.id)) + 1,
      tripRequestId: request!.id,
      driverId: driver.id,
      driverName: driver.fullName,
      departureTime: data.departureTime,
      availableSeats: data.availableSeats,
      status: 'pending',
    };
    PROPOSALS_TEST.push(proposal);
    request!.status = 'proposed';
    return this.later(proposal);
  }

  /** Règles que l'API appliquera (permissions et statuts). */
  private checkRequest(request: TripRequest | undefined, driver: User): string | null {
    if (!request) return 'Cette demande est introuvable.';
    if (request.destinationId !== driver.driverRoute?.destinationId) {
      return 'Cette demande ne correspond pas à votre trajet.';
    }
    if (request.status === 'confirmed' || request.status === 'cancelled') {
      return "Cette demande n'est plus disponible.";
    }
    return null;
  }

  private later<T>(value: T): Observable<T> {
    return timer(300).pipe(mergeMap(() => of(value))); // simule le temps de réponse d'une API
  }

  private fail(message: string): Observable<never> {
    return timer(300).pipe(mergeMap(() => throwError(() => new Error(message))));
  }
}