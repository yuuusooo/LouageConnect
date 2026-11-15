import { inject } from '@angular/core';
import { CanActivateFn, RedirectCommand, Router } from '@angular/router';
import { Role } from '../models';
import { AuthService } from '../services/auth.service';

/** Page réservée à un rôle. Usage : { canActivate: [roleGuard], data: { role: 'passenger' } } */
export const roleGuard: CanActivateFn = route => {
  const user = inject(AuthService).currentUser();
  const expected = route.data['role'] as Role;
  if (user && user.role === expected) return true;
  const router = inject(Router);
  return new RedirectCommand(router.parseUrl('/connexion'), { state: { flash: 'unauthorized' } });
};