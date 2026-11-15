import { inject } from '@angular/core';
import { CanActivateFn, RedirectCommand, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

/** Page réservée aux utilisateurs connectés. */
export const authGuard: CanActivateFn = () => {
  if (inject(AuthService).currentUser()) return true;
  const router = inject(Router);
  return new RedirectCommand(router.parseUrl('/connexion'), { state: { flash: 'unauthorized' } });
};