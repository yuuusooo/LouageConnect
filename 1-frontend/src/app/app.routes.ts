import { Routes } from '@angular/router';
import { UiDemoComponent } from './features/_demo/ui-demo.component';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';
import { ConnexionComponent } from './features/auth/us02/connexion.component';
import { AppLayoutComponent } from './features/auth/us02/app-layout.component';
import { DemandeFormComponent } from './features/passager/us03/demande-form.component';
import { PropositionsComponent } from './features/chauffeur/us09/propositions.component';
import { ProposerDepartComponent } from './features/chauffeur/us06/proposer-depart.component';
import { MesDemandesComponent } from './features/passager/us04/mes-demandes.component';
import { InscriptionComponent } from './features/auth/Us01/inscription.component';
import { DemandesRecuesComponent } from './features/chauffeur/us05/demandes-recues.component';
import { ConsulterPropositionsComponent } from './features/passager/us07/consulter-propositions.component';
import { ProfilComponent } from './features/profil/us19/profil.component';
import { TableauDeBordComponent } from './features/admin/us12/tableau-de-bord.component';

export const routes: Routes = [
  { path: 'demo-ui', component: UiDemoComponent },

  { path: '', pathMatch: 'full', redirectTo: 'connexion' },
  { path: 'connexion', component: ConnexionComponent },
  { path: 'inscription', component: InscriptionComponent },
  { path: 'demandes', component: MesDemandesComponent },

  // Pages connectées : en-tête + navigation. Chaque rôle a son parent protégé.
  {
    path: '',
    component: AppLayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: 'profil', component: ProfilComponent },
      {
        path: 'passager',
        canActivate: [roleGuard],
        data: { role: 'passenger' },
        children: [
          // US03, US04, US07, US08, US10, US11 : demandes, demandes/nouvelle, demandes/:id
          { path: 'demandes', component: MesDemandesComponent },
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
          { path: 'demandes', component: DemandesRecuesComponent },
          { path: 'demandes/:id/proposer', component: ProposerDepartComponent },
          { path: 'propositions', component: PropositionsComponent },
        ],
      },
      {
        path: 'admin',
        canActivate: [roleGuard],
        data: { role: 'admin' },
        children: [
        { path: 'tableau-de-bord', component: TableauDeBordComponent },
        ],
      },
    ],
  },

  { path: '**', redirectTo: 'connexion' },
];
