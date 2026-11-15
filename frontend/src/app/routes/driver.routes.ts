import { Routes } from '@angular/router';

// Pre-wired routes of the driver space (lazy-loaded from app.routes.ts).
export const DRIVER_ROUTES: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'requests' },
  { path: 'requests', loadComponent: () => import('../features/driver-requests/driver-requests').then((m) => m.DriverRequests) },
  { path: 'requests/:id/propose', loadComponent: () => import('../features/proposal-create/proposal-create').then((m) => m.ProposalCreate) },
  { path: 'proposals', loadComponent: () => import('../features/driver-proposals/driver-proposals').then((m) => m.DriverProposals) },
];
