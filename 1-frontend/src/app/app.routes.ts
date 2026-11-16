import { Routes } from '@angular/router';
import { UiDemoComponent } from './features/_demo/ui-demo.component';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';
import { ConnexionComponent } from './features/auth/us02/connexion.component';
import { AppLayoutComponent } from './features/auth/us02/app-layout.component';
import { DemandeFormComponent } from './features/passager/us03/demande-form.component';
import { PropositionsComponent } from './features/chauffeur/us09/propositions.component';
import { ProposerDepartComponent } from './features/chauffeur/us06/proposer-depart.component';
import { ConsulterPropositionsComponent } from './features/passager/us07/consulter-propositions.component';

export const routes: Routes = [
  { path: 'demo-ui', component: UiDemoComponent },
  { path: 'passager/demandes/nouvelle', loadComponent: () => import('./features/passager/us03/demande-form.component').then(m => m.DemandeFormComponent) },
  { path: 'chauffeur/demandes', loadComponent: () => import('./features/chauffeur/us05/demandes-recues.component').then(m => m.DemandesRecuesComponent) },

  { path: '', pathMatch: 'full', redirectTo: 'connexion' },
  { path: 'connexion', component: ConnexionComponent },
  // US01 : { path: 'inscription', component: ... },

  // Pages connectées : en-tête + navigation. Chaque rôle a son parent protégé.
  {
    path: '',
    component: AppLayoutComponent,
    canActivate: [authGuard],
    children: [
      {
        path: 'passager',
        canActivate: [roleGuard],
        data: { role: 'passenger' },
        children: [
          // US03, US04, US07, US08, US10, US11 : demandes, demandes/nouvelle, demandes/:id
          { path: 'demandes/nouvelle', component: DemandeFormComponent },
          { path: 'demandes/:id', component: ConsulterPropositionsComponent },
        ],
      },
      {
        path: 'chauffeur',
        canActivate: [roleGuard],
        data: { role: 'driver' },
        children: [
          // US05, US06, US09, US13 : demandes, demandes/:id/proposer, propositions
          { path: 'propositions', component: PropositionsComponent },
          { path: 'demandes/:id/proposer', component: ProposerDepartComponent },
        ],
      },
      {
        path: 'admin',
        canActivate: [roleGuard],
        data: { role: 'admin' },
        children: [
          // US12 : tableau-de-bord
        ],
      },
    ],
  },

  { path: '**', redirectTo: 'connexion' },
];