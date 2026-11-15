// Contrat commun du groupe, aligné sur la base de données MySQL (voir LouageConnect_Guide_Interfaces_Angular.md, partie 6).
// Ne pas modifier sans prévenir tout le monde.
// Les champs TypeScript sont en camelCase et reprennent les colonnes SQL (travel_date → travelDate).
// Si l'API renvoie du snake_case, convertir dans les services, jamais dans les composants.

export type Role = 'passenger' | 'driver' | 'admin';

// Valeurs identiques aux ENUM de la base
export type TripRequestStatus = 'pending' | 'proposed' | 'confirmed' | 'cancelled';
export type ProposalStatus = 'pending' | 'accepted' | 'refused' | 'not_selected' | 'cancelled';
export type Status = TripRequestStatus | ProposalStatus;

export const MAX_PASSENGERS = 10; // trip_requests.passenger_count : 1 à 10
export const MAX_SEATS = 10;      // proposals.available_seats : 1 à 10

export interface Station {
  id: number;
  name: string;
}

export interface Destination {
  id: number;
  stationId: number; // une destination appartient à une seule station
  name: string;
}

/** Trajet unique d'un chauffeur (table driver_routes). La station est déduite de la destination. */
export interface DriverRoute {
  destinationId: number;
  destinationName: string;
  stationId: number;
  stationName: string;
}

/** Utilisateur connecté (table users, sans password_hash). */
export interface User {
  id: number;
  fullName: string;
  email: string;
  role: Role;
  driverRoute?: DriverRoute; // chauffeur uniquement
}

/** Table trip_requests, avec le nom de la station et de la destination (jointures) pour l'affichage. */
export interface TripRequest {
  id: number;
  passengerId: number;
  destinationId: number;
  stationName: string;      // station de départ, déduite de la destination
  destinationName: string;
  travelDate: string;       // AAAA-MM-JJ
  travelTime: string;       // HH:mm ou HH:mm:ss
  passengerCount: number;   // 1 à 10
  status: TripRequestStatus;
  createdAt?: string;
  updatedAt?: string;
}

/** Table proposals, avec le nom du chauffeur (jointure). */
export interface Proposal {
  id: number;
  tripRequestId: number;
  driverId: number;
  driverName: string;
  departureTime: string;    // HH:mm ou HH:mm:ss
  availableSeats: number;   // 1 à 10
  status: ProposalStatus;
  createdAt?: string;
  updatedAt?: string;
}

/** Libellés affichés à l'écran. Ne jamais afficher la valeur brute (« not_selected »). */
export const STATUS_LABELS: Record<Status, string> = {
  pending: 'En attente',
  proposed: 'Proposée',
  confirmed: 'Confirmée',
  accepted: 'Acceptée',
  refused: 'Refusée',
  not_selected: 'Non retenue',
  cancelled: 'Annulée',
};

/** Clé de couleur (variables --lc-st-<clé>-bg / -fg / -bar de _tokens.scss). */
export type StatusColor = 'en-attente' | 'proposee' | 'confirmee' | 'refusee' | 'annulee';
export function statusColor(s: Status): StatusColor {
  switch (s) {
    case 'pending': return 'en-attente';
    case 'proposed': return 'proposee';
    case 'confirmed':
    case 'accepted': return 'confirmee';
    case 'refused': return 'refusee';
    default: return 'annulee'; // cancelled, not_selected
  }
}
