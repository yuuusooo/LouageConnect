import { Routes } from '@angular/router';

// Pre-wired routes of the passenger space (lazy-loaded from app.routes.ts).
export const PASSENGER_ROUTES: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'requests' },
  { path: 'requests/new', loadComponent: () => import('../features/request-create/request-create').then((m) => m.RequestCreate) },
  { path: 'requests', loadComponent: () => import('../features/request-list/request-list').then((m) => m.RequestList) },
  { path: 'requests/:id/proposals', loadComponent: () => import('../features/proposal-list/proposal-list').then((m) => m.ProposalList) },
];
