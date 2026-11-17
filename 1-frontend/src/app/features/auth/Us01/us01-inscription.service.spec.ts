import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { beforeEach, describe, expect, it } from 'vitest';
import { Us01InscriptionService } from './us01-inscription.service';

describe('Us01InscriptionService', () => {
  let service: Us01InscriptionService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Us01InscriptionService);
  });

  it('crée un passager sans trajet ni mot de passe', async () => {
    const user = await firstValueFrom(
      service.register({ role: 'passenger', fullName: '  Nour Hamdi ', email: 'nour@exemple.tn', password: 'motdepasse1' }),
    );
    expect(user.role).toBe('passenger');
    expect(user.fullName).toBe('Nour Hamdi');
    expect(user.driverRoute).toBeUndefined();
    expect('password' in user).toBe(false);
  });

  it('déduit la station de la destination pour un chauffeur', async () => {
    const user = await firstValueFrom(
      service.register({ role: 'driver', fullName: 'Walid Jlassi', email: 'walid@exemple.tn', password: 'motdepasse1', destinationId: 10 }),
    );
    expect(user.driverRoute).toEqual({
      destinationId: 10,
      destinationName: 'Sousse',
      stationId: 3,
      stationName: 'Moncef Bey',
    });
  });

  it('refuse un e-mail déjà utilisé, sans tenir compte de la casse ni des espaces', async () => {
    await expect(
      firstValueFrom(
        service.register({ role: 'passenger', fullName: 'Autre', email: '  PASSAGER@test.tn ', password: 'motdepasse1' }),
      ),
    ).rejects.toThrow('email-exists');
  });

  it('refuse un chauffeur sans destination valide', async () => {
    await expect(
      firstValueFrom(
        service.register({ role: 'driver', fullName: 'Chauffeur', email: 'c@exemple.tn', password: 'motdepasse1', destinationId: 999 }),
      ),
    ).rejects.toThrow('invalid-route');
  });
});