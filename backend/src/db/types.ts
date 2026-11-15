// Row shapes of schema.sql. Keep in sync with the schema.
import type { ProposalStatus, RequestStatus } from '../shared/statuses';

export type Role = 'passenger' | 'driver' | 'admin';

export interface UserRow {
  id: number;
  role: Role;
  name: string;
  email: string;
  password_hash: string;
  created_at: string;
}

export interface StationRow {
  id: number;
  name: string;
}

export interface TripRequestRow {
  id: number;
  passenger_id: number;
  origin_station_id: number;
  destination_station_id: number;
  travel_date: string; // YYYY-MM-DD
  travel_time: string; // HH:MM:SS
  passengers_count: number;
  status: RequestStatus;
  created_at: string;
}

export interface ProposalRow {
  id: number;
  request_id: number;
  driver_id: number;
  departure_time: string; // HH:MM:SS
  available_seats: number;
  status: ProposalStatus;
  created_at: string;
}
