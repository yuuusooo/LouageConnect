import { Injectable, signal } from '@angular/core';
import { Observable, of, switchMap, throwError, timer } from 'rxjs';
import { TRIP_REQUESTS_TEST } from '../data/test-data';
import { TripRequest } from '../models';

/** Simulations disponibles pour tester les états de l'écran (paramètre d'URL ?etat=). */
export type TripRequestSimulation = 'vide' | 'erreur';

/**
 * Store en mémoire des demandes de trajet, partagé entre les US (US03 ajoute, US04 lit).
 * Simule l'API : à remplacer par des appels HTTP sans changer les signatures publiques.
 * Les données sont perdues au rechargement de la page.
 */
@Injectable({ providedIn: 'root' })
export class TripRequestService {
  private readonly store = signal<TripRequest[]>(TRIP_REQUESTS_TEST.map(r => ({ ...r })));

  /** Demandes du passager, des plus récentes aux plus anciennes (createdAt, puis id décroissant). */
  listForPassenger(passengerId: number, simulate?: TripRequestSimulation): Observable<TripRequest[]> {
    return timer(400).pipe(
      switchMap(() => {
        if (simulate === 'erreur') return throwError(() => new Error('simulated-error'));
        const mine =
          simulate === 'vide' ? [] : this.store().filter(r => r.passengerId === passengerId);
        return of(
          mine
            .map(r => ({ ...r }))
            .sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? '') || b.id - a.id),
        );
      }),
    );
  }

  /** Ajoute une demande « En attente » (utilisé par US03). */
  add(data: Omit<TripRequest, 'id' | 'status' | 'createdAt' | 'updatedAt'>): TripRequest {
    const now = new Date().toISOString();
    const created: TripRequest = {
      ...data,
      id: this.store().reduce((max, r) => Math.max(max, r.id), 0) + 1,
      status: 'pending',
      createdAt: now,
      updatedAt: now,
    };
    this.store.update(list => [...list, created]);
    return created;
  }
}