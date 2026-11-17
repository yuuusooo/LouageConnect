import { Injectable } from '@angular/core';
import { Observable, of, switchMap, throwError, timer } from 'rxjs';
import { DESTINATIONS, STATIONS } from '../../../core/data/reference-data';
import { USERS_TEST } from '../../../core/data/test-data';
import { DriverRoute, Role, User } from '../../../core/models';

/** Rôles proposés à l'inscription : l'administrateur n'est jamais proposé. */
export type RegistrationRole = Exclude<Role, 'admin'>;

export interface RegistrationInput {
  role: RegistrationRole;
  fullName: string;
  email: string;
  password: string;
  /** Chauffeur uniquement : un seul trajet, donc une seule destination. */
  destinationId?: number;
}

/** Codes d'erreur renvoyés par register(). */
export type RegistrationErrorCode = 'email-exists' | 'invalid-route';

/**
 * Inscription simulée (US01), en attendant le back-end.
 * Vérifie l'unicité de l'e-mail sur USERS_TEST uniquement : le compte créé n'est PAS conservé,
 * il ne permet donc pas encore de se connecter. À remplacer par l'API (POST inscription).
 */
@Injectable({ providedIn: 'root' })
export class Us01InscriptionService {
  register(input: RegistrationInput): Observable<User> {
    return timer(400).pipe(
      switchMap(() => {
        const email = input.email.trim().toLowerCase();
        if (USERS_TEST.some(u => u.email.toLowerCase() === email)) {
          return throwError(() => new Error('email-exists' satisfies RegistrationErrorCode));
        }

        let driverRoute: DriverRoute | undefined;
        if (input.role === 'driver') {
          driverRoute = this.buildDriverRoute(input.destinationId);
          if (!driverRoute) {
            return throwError(() => new Error('invalid-route' satisfies RegistrationErrorCode));
          }
        }

        const user: User = {
          id: Math.max(0, ...USERS_TEST.map(u => u.id)) + 1,
          fullName: input.fullName.trim(),
          email: input.email.trim(),
          role: input.role,
          ...(driverRoute ? { driverRoute } : {}),
        };
        return of(user);
      }),
    );
  }

  /** La station est déduite de la destination (table driver_routes). */
  private buildDriverRoute(destinationId: number | undefined): DriverRoute | undefined {
    const destination = DESTINATIONS.find(d => d.id === destinationId);
    const station = destination && STATIONS.find(s => s.id === destination.stationId);
    if (!destination || !station) return undefined;
    return {
      destinationId: destination.id,
      destinationName: destination.name,
      stationId: station.id,
      stationName: station.name,
    };
  }
}