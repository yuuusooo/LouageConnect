import { Injectable } from '@angular/core';
import { Observable, of, switchMap, throwError, timer } from 'rxjs';
import { DriverRoute, TripRequest } from '../../../core/models';
import { TRIP_REQUESTS_TEST, USERS_TEST } from '../../../core/data/test-data';

/** Durée simulée d'un appel réseau, pour voir l'état « chargement ». */
const SIMULATED_LATENCY_MS = 300;

/**
 * Chauffeur de test connecté (en attendant l'authentification, US02).
 * - 'chauffeur1@test.tn' : Bab Saadoun → Béja
 * - 'chauffeur2@test.tn' : Bab Saadoun → Bizerte
 */
const TEST_DRIVER_EMAIL = 'chauffeur1@test.tn';

export interface ReceivedRequests {
  route: DriverRoute;      // trajet unique du chauffeur
  requests: TripRequest[]; // demandes que l'API autorise ce chauffeur à voir
}

/**
 * Service propre à US05. Il simule le backend avec core/data/test-data.ts
 * et sera remplacé par un appel à l'API (le filtrage est fait côté serveur).
 */
@Injectable({ providedIn: 'root' })
export class Us05DemandesRecuesService {
  getReceivedRequests(): Observable<ReceivedRequests> {
    return timer(SIMULATED_LATENCY_MS).pipe(
      switchMap((): Observable<ReceivedRequests> => {
        const driver = USERS_TEST.find(
          (u) => u.role === 'driver' && u.email === TEST_DRIVER_EMAIL,
        );
        const route = driver?.driverRoute;
        if (!route) {
          return throwError(() => new Error("Aucun trajet n'est associé à votre compte."));
        }

        const requests = TRIP_REQUESTS_TEST
          // destination exactement égale à celle du chauffeur (jamais les autres destinations de la station)
          .filter((r) => r.destinationId === route.destinationId)
          // demandes confirmées ou annulées : plus proposées
          .filter((r) => r.status === 'pending' || r.status === 'proposed')
          // les départs les plus proches en premier
          .sort(
            (a, b) =>
              a.travelDate.localeCompare(b.travelDate) || a.travelTime.localeCompare(b.travelTime),
          );

        return of({ route, requests });
      }),
    );
  }
}