import { Routes } from '@angular/router';
import { UiDemoComponent } from './features/_demo/ui-demo.component';

export const routes: Routes = [
  { path: 'demo-ui', component: UiDemoComponent },
  { path: 'passager/demandes/nouvelle', loadComponent: () => import('./features/passager/us03/demande-form.component').then(m => m.DemandeFormComponent) },
  { path: 'chauffeur/demandes', loadComponent: () => import('./features/chauffeur/us05/demandes-recues.component').then(m => m.DemandesRecuesComponent) },
];