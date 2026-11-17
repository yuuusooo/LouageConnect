import { TestBed } from '@angular/core/testing';
import { TripRequestService } from './trip-request.service';
import { firstValueFrom } from 'rxjs';

describe('TripRequestService', () => {
  let service: TripRequestService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TripRequestService);
  });

  it('ne renvoie que les demandes du passager', async () => {
    const list = await firstValueFrom(service.listForPassenger(1));
    expect(list.length).toBe(2);
    expect(list.every(r => r.passengerId === 1)).toBe(true);
    expect(await firstValueFrom(service.listForPassenger(99))).toEqual([]);
  });

  it('trie les plus récentes d\'abord (id décroissant sans createdAt)', async () => {
    const list = await firstValueFrom(service.listForPassenger(1));
    expect(list.map(r => r.id)).toEqual([2, 1]);
  });

  it('place une nouvelle demande en tête avec le statut en attente', async () => {
    const created = service.add({
      passengerId: 1, destinationId: 10, stationName: 'Moncef Bey', destinationName: 'Sousse',
      travelDate: '2026-11-25', travelTime: '08:00', passengerCount: 3,
    });
    expect(created.status).toBe('pending');
    const list = await firstValueFrom(service.listForPassenger(1));
    expect(list[0].id).toBe(created.id);
  });

  it('simule le vide et l\'erreur', async () => {
    expect(await firstValueFrom(service.listForPassenger(1, 'vide'))).toEqual([]);
    await expect(firstValueFrom(service.listForPassenger(1, 'erreur'))).rejects.toThrow();
  });
});