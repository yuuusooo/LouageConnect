import { Component, computed, inject } from '@angular/core';
import { Router } from '@angular/router';
import { LcAppShellComponent, LcNavLink } from '../../../shared/ui';
import { AuthService } from '../../../core/services/auth.service';
import { Role } from '../../../core/models';

const LINKS_BY_ROLE: Record<Role, LcNavLink[]> = {
  passenger: [
    { label: 'Mes demandes', path: '/passager/demandes', exact: true },
    { label: 'Nouvelle demande', path: '/passager/demandes/nouvelle' },
    { label: 'Mon profil', path: '/profil' },
  ],
  driver: [
    { label: 'Demandes reçues', path: '/chauffeur/demandes' },
    { label: 'Mes propositions', path: '/chauffeur/propositions' },
    { label: 'Mon profil', path: '/profil' },
  ],
  admin: [
    { label: 'Tableau de bord', path: '/admin/tableau-de-bord' },
    { label: 'Mon profil', path: '/profil' },
  ],
};
/** Parent de toutes les pages connectées : fournit l'en-tête, la navigation du rôle et la déconnexion. */
@Component({
  selector: 'app-layout',
  imports: [LcAppShellComponent],
  template: `<lc-app-shell [userName]="userName()" [links]="links()" (logout)="logout()" />`,
})
export class AppLayoutComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly userName = computed(() => this.auth.currentUser()?.fullName ?? '');
  readonly links = computed(() => {
    const role = this.auth.currentUser()?.role;
    return role ? LINKS_BY_ROLE[role] : [];
  });

  logout(): void {
    this.auth.logout();
    this.router.navigateByUrl('/connexion');
  }
}