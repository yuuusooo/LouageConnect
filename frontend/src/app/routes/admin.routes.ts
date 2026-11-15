import { Routes } from '@angular/router';

// Pre-wired routes of the admin space (lazy-loaded from app.routes.ts).
export const ADMIN_ROUTES: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  { path: 'dashboard', loadComponent: () => import('../features/admin-dashboard/admin-dashboard').then((m) => m.AdminDashboard) },
];
