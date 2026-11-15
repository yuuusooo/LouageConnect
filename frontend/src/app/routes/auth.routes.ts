import { Routes } from '@angular/router';

// Pre-wired routes of the auth space (lazy-loaded from app.routes.ts).
export const AUTH_ROUTES: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  { path: 'register', loadComponent: () => import('../features/register/register').then((m) => m.Register) },
  { path: 'login', loadComponent: () => import('../features/login/login').then((m) => m.Login) },
];
