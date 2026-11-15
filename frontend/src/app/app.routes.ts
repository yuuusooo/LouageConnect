import { Routes } from '@angular/router';
import { roleGuard } from './core/role.guard';

// Pre-wired: each space lazy-loads its own routes file (src/app/routes/), so members
// do not need to edit this file to add their pages.
export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'auth/login' },
  { path: 'auth', loadChildren: () => import('./routes/auth.routes').then((m) => m.AUTH_ROUTES) },
  {
    path: 'passenger',
    canActivate: [roleGuard('passenger')],
    loadChildren: () => import('./routes/passenger.routes').then((m) => m.PASSENGER_ROUTES),
  },
  {
    path: 'driver',
    canActivate: [roleGuard('driver')],
    loadChildren: () => import('./routes/driver.routes').then((m) => m.DRIVER_ROUTES),
  },
  {
    path: 'admin',
    canActivate: [roleGuard('admin')],
    loadChildren: () => import('./routes/admin.routes').then((m) => m.ADMIN_ROUTES),
  },
  { path: '**', redirectTo: 'auth/login' },
];
