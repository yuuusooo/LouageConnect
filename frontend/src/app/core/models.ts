// API shapes shared by all features. Statuses mirror backend/src/shared/statuses.ts.

export type Role = 'passenger' | 'driver' | 'admin';

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
}

export interface Station {
  id: number;
  name: string;
}

export type RequestStatus = 'PENDING' | 'PROPOSED' | 'CONFIRMED' | 'CANCELLED';
export type ProposalStatus = 'PENDING' | 'ACCEPTED' | 'REFUSED' | 'CANCELLED';

export interface TripRequest {
  id: number;
  origin: Station;
  destination: Station;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  passengersCount: number;
  status: RequestStatus;
}

export interface Proposal {
  id: number;
  requestId: number;
  driver: { id: number; name: string };
  departureTime: string; // HH:mm
  availableSeats: number;
  status: ProposalStatus;
}

export const REQUEST_STATUS_LABELS: Record<RequestStatus, string> = {
  PENDING: 'En attente',
  PROPOSED: 'Proposée',
  CONFIRMED: 'Confirmée',
  CANCELLED: 'Annulée',
};

export const PROPOSAL_STATUS_LABELS: Record<ProposalStatus, string> = {
  PENDING: 'En attente',
  ACCEPTED: 'Acceptée',
  REFUSED: 'Refusée',
  CANCELLED: 'Annulée',
};
