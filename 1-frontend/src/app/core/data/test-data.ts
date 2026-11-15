import { Proposal, TripRequest, User } from '../models';

// Jeu de données de test COMMUN à tout le groupe (en attendant le back-end).
// Pas de mot de passe haché ici : le mot de passe de test sert uniquement à simuler la connexion.

export const USERS_TEST: (User & { password: string })[] = [
  { id: 1, fullName: 'Amine Trabelsi', email: 'passager@test.tn', password: 'passager123', role: 'passenger' },
  { id: 2, fullName: 'Karim Ben Salah', email: 'chauffeur1@test.tn', password: 'chauffeur123', role: 'driver',
    driverRoute: { destinationId: 2, destinationName: 'Béja', stationId: 1, stationName: 'Bab Saadoun' } },
  { id: 3, fullName: 'Sami Gharbi', email: 'chauffeur2@test.tn', password: 'chauffeur123', role: 'driver',
    driverRoute: { destinationId: 1, destinationName: 'Bizerte', stationId: 1, stationName: 'Bab Saadoun' } },
  { id: 4, fullName: 'Administrateur', email: 'admin@test.tn', password: 'admin123', role: 'admin' },
];

export const TRIP_REQUESTS_TEST: TripRequest[] = [
  { id: 1, passengerId: 1, destinationId: 2, stationName: 'Bab Saadoun', destinationName: 'Béja',
    travelDate: '2026-11-18', travelTime: '16:30', passengerCount: 2, status: 'pending' },
  { id: 2, passengerId: 1, destinationId: 1, stationName: 'Bab Saadoun', destinationName: 'Bizerte',
    travelDate: '2026-11-19', travelTime: '09:00', passengerCount: 1, status: 'proposed' },
];

export const PROPOSALS_TEST: Proposal[] = [
  { id: 1, tripRequestId: 2, driverId: 3, driverName: 'Sami Gharbi',
    departureTime: '09:30', availableSeats: 3, status: 'pending' },
];
