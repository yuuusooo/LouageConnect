import { Injectable, inject } from '@angular/core';
import { Observable, delay, of, throwError } from 'rxjs';
import { PROPOSALS_TEST, TRIP_REQUESTS_TEST } from '../../../core/data/test-data';
import { Proposal, TripRequest } from '../../../core/models';
import { AuthService } from '../../../core/services/auth.service';

export interface ProposalView {
  proposal: Proposal;
  request?: TripRequest;
}

// Données d'exemple propres à US09 (chauffeur2@test.tn, id 3) pour voir tous les statuts.
const SAMPLE_REQUESTS: TripRequest[] = [
  { id: 101, passengerId: 1, destinationId: 1, stationName: 'Bab Saadoun', destinationName: 'Bizerte',
    travelDate: '2026-11-20', travelTime: '08:00', passengerCount: 3, status: 'confirmed' },
  { id: 102, passengerId: 1, destinationId: 1, stationName: 'Bab Saadoun', destinationName: 'Bizerte',
    travelDate: '2026-11-21', travelTime: '14:00', passengerCount: 1, status: 'proposed' },
  { id: 103, passengerId: 1, destinationId: 1, stationName: 'Bab Saadoun', destinationName: 'Bizerte',
    travelDate: '2026-11-22', travelTime: '10:30', passengerCount: 2, status: 'confirmed' },
  { id: 104, passengerId: 1, destinationId: 1, stationName: 'Bab Saadoun', destinationName: 'Bizerte',
    travelDate: '2026-11-23', travelTime: '16:00', passengerCount: 4, status: 'proposed' },
];

const SAMPLE_PROPOSALS: Proposal[] = [
  { id: 101, tripRequestId: 101, driverId: 3, driverName: 'Sami Gharbi', departureTime: '08:15', availableSeats: 4, status: 'accepted' },
  { id: 102, tripRequestId: 102, driverId: 3, driverName: 'Sami Gharbi', departureTime: '14:30', availableSeats: 2, status: 'refused' },
  { id: 103, tripRequestId: 103, driverId: 3, driverName: 'Sami Gharbi', departureTime: '10:45', availableSeats: 3, status: 'not_selected' },
  { id: 104, tripRequestId: 104, driverId: 3, driverName: 'Sami Gharbi', departureTime: '16:00', availableSeats: 5, status: 'cancelled' },
];

/** Propositions du chauffeur connecté, avec leur demande. À remplacer par l'API. */
@Injectable({ providedIn: 'root' })
export class Us09PropositionsService {
  private readonly auth = inject(AuthService);

  list(): Observable<ProposalView[]> {
    const user = this.auth.currentUser();
    if (!user) return throwError(() => new Error('not-authenticated'));

    const requests = [...TRIP_REQUESTS_TEST, ...SAMPLE_REQUESTS];
    const items = [...PROPOSALS_TEST, ...SAMPLE_PROPOSALS]
      .filter(p => p.driverId === user.id)
      .sort((a, b) => b.id - a.id)
      .map(proposal => ({ proposal, request: requests.find(r => r.id === proposal.tripRequestId) }));

    return of(items).pipe(delay(400));
  }
}