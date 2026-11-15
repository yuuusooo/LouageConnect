import { Destination, Station } from '../models';

// Données initiales de la base (3 stations, 17 destinations).
// En production, les récupérer depuis l'API ; ces constantes servent aux maquettes et aux tests.
// Les identifiants supposent l'insertion dans l'ordre du script SQL.

export const STATIONS: Station[] = [
  { id: 1, name: 'Bab Saadoun' },
  { id: 2, name: 'Bab Aliwa' },
  { id: 3, name: 'Moncef Bey' },
];

export const DESTINATIONS: Destination[] = [
  // Bab Saadoun
  { id: 1, stationId: 1, name: 'Bizerte' },
  { id: 2, stationId: 1, name: 'Béja' },
  { id: 3, stationId: 1, name: 'Jendouba' },
  { id: 4, stationId: 1, name: 'Le Kef' },
  { id: 5, stationId: 1, name: 'Tabarka' },
  // Bab Aliwa
  { id: 6, stationId: 2, name: 'Nabeul' },
  { id: 7, stationId: 2, name: 'Hammamet' },
  { id: 8, stationId: 2, name: 'Kélibia' },
  { id: 9, stationId: 2, name: 'Zaghouan' },
  // Moncef Bey
  { id: 10, stationId: 3, name: 'Sousse' },
  { id: 11, stationId: 3, name: 'Monastir' },
  { id: 12, stationId: 3, name: 'Kairouan' },
  { id: 13, stationId: 3, name: 'El Jem' },
  { id: 14, stationId: 3, name: 'Mahdia' },
  { id: 15, stationId: 3, name: 'Sfax' },
  { id: 16, stationId: 3, name: 'Gabès' },
  { id: 17, stationId: 3, name: 'Sidi Bouzid' },
];

/** Destinations d'une station : alimente la liste « Destination » après le choix de la station. */
export function destinationsOf(stationId: number): Destination[] {
  return DESTINATIONS.filter(d => d.stationId === stationId);
}
