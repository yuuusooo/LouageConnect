import { Injectable } from '@angular/core';
import { Observable, map, of, switchMap, throwError, timer } from 'rxjs';
import { MAX_PASSENGERS, Station, TripRequest } from '../../../core/models';
import { DESTINATIONS, STATIONS } from '../../../core/data/reference-data';
import { TRIP_REQUESTS_TEST, USERS_TEST } from '../../../core/data/test-data';

/** Durée simulée d'un appel réseau, pour voir l'état « chargement ». */
const SIMULATED_LATENCY_MS = 300;

/**
 * Message renvoyé par le « backend simulé » quand la date et l'heure sont passées.
 * À remplacer par le message réel de l'API quand elle sera prête.
 */
export const PAST_DATE_MESSAGE =
  "La date et l'heure souhaitées sont déjà passées. Choisissez un départ à venir.";

/** Données envoyées à l'API : la station n'est pas envoyée, elle se déduit de la destination. */
export interface NewTripRequest {
  destinationId: number;
  travelDate: string; // AAAA-MM-JJ
  travelTime: string; // HH:mm
  passengerCount: number;
}

/**
 * Service propre à US03. Il simule le backend avec core/data/test-data.ts
 * et sera remplacé par un appel à l'API (POST de la demande).
 */
@Injectable({ providedIn: 'root' })
export class Us03PublierDemandeService {
  /** Les 3 stations de départ. */
  getStations(): Observable<Station[]> {
    return timer(SIMULATED_LATENCY_MS).pipe(map(() => STATIONS));
  }

  /** Date du jour (heure locale) au format AAAA-MM-JJ, pour l'attribut min du champ date. */
  todayIso(): string {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${now.getFullYear()}-${month}-${day}`;
  }

  /** Publie une demande. Renvoie une erreur dont le message est affiché dans un lc-alert. */
  publish(request: NewTripRequest): Observable<TripRequest> {
    return timer(SIMULATED_LATENCY_MS).pipe(
      switchMap((): Observable<TripRequest> => {
        const problem = this.check(request);
        if (problem) {
          return throwError(() => new Error(problem));
        }
        const created = this.build(request);
        // Ajout en mémoire : la demande apparaît dans les services des autres US (ex. US04)
        // jusqu'au rechargement de la page. Aucun fichier n'est modifié.
        TRIP_REQUESTS_TEST.push(created);
        return of(created);
      }),
    );
  }

  /** Simule les contrôles du backend (règles de la base et date/heure de US03). */
  private check(request: NewTripRequest): string | null {
    if (!DESTINATIONS.some((d) => d.id === request.destinationId)) {
      return "Cette destination n'est pas disponible.";
    }
    const count = request.passengerCount;
    if (!Number.isInteger(count) || count < 1 || count > MAX_PASSENGERS) {
      return 'Indiquez entre 1 et 10 passagers.';
    }
    // Refus si la date et l'heure souhaitées sont passées ; aujourd'hui reste permis
    // seulement si l'heure est encore dans le futur.
    const departure = new Date(`${request.travelDate}T${request.travelTime}`);
    if (Number.isNaN(departure.getTime()) || departure.getTime() <= Date.now()) {
      return PAST_DATE_MESSAGE;
    }
    return null;
  }

  private build(request: NewTripRequest): TripRequest {
    const destination = DESTINATIONS.find((d) => d.id === request.destinationId)!;
    const station = STATIONS.find((s) => s.id === destination.stationId)!;
    const passenger = USERS_TEST.find((u) => u.role === 'passenger') ?? USERS_TEST[0];
    const nextId = Math.max(0, ...TRIP_REQUESTS_TEST.map((r) => r.id)) + 1;
    const now = new Date().toISOString();

    return {
      id: nextId,
      passengerId: passenger.id,
      destinationId: destination.id,
      stationName: station.name,
      destinationName: destination.name,
      travelDate: request.travelDate,
      travelTime: request.travelTime,
      passengerCount: request.passengerCount,
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    };
  }
}