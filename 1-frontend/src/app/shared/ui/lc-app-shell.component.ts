import { Component, EventEmitter, Input, Output } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

export interface LcNavLink { label: string; path: string; exact?: boolean; }

/**
 * Coquille des pages connectées. À utiliser comme composant de route parent :
 * { path: 'passager', component: AppShellContainer, children: [...] }
 * Le conteneur fournit userName, links et gère (logout).
 */
@Component({
  selector: 'lc-app-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <header class="top">
      <div class="bar">
        <a class="brand" routerLink="/">LouageConnect</a>
        <nav aria-label="Navigation principale">
          @for (l of links; track l.path) {
            <a [routerLink]="l.path" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: !!l.exact }">{{ l.label }}</a>
          }
        </nav>
        <div class="user">
          <span>{{ userName }}</span>
          <button type="button" class="logout" (click)="logout.emit()">Se déconnecter</button>
        </div>
      </div>
      <div class="stripe"></div>
    </header>
    <main class="lc-page"><router-outlet /></main>
  `,
  styles: [`
    .top { background: var(--lc-ink); color: #fff; }
    .bar { display: flex; align-items: center; gap: 24px; flex-wrap: wrap; min-height: 64px; padding: 8px 24px; }
    .brand { font: 700 20px/28px var(--lc-font-title); color: #fff; text-decoration: none; }
    nav { display: flex; gap: 4px; flex: 1; flex-wrap: wrap; }
    nav a { padding: 8px 12px; border-radius: var(--lc-r-sm); color: #fff; text-decoration: none; opacity: 0.8; font-weight: 500; }
    nav a:hover, nav a.active { opacity: 1; background: rgba(255, 255, 255, 0.12); }
    .user { display: flex; align-items: center; gap: 12px; font-size: 14px; }
    .logout { background: transparent; border: 1px solid rgba(255, 255, 255, 0.4); color: #fff; border-radius: var(--lc-r-sm);
      padding: 6px 12px; font: 500 14px/20px var(--lc-font-body); cursor: pointer; }
    .logout:hover { background: rgba(255, 255, 255, 0.12); }
    .stripe { height: 4px; background: var(--lc-signal); }
    @media (max-width: 640px) { .bar { padding: 8px 16px; gap: 8px; } }
  `],
})
export class LcAppShellComponent {
  @Input() userName = '';
  @Input() links: LcNavLink[] = [];
  @Output() logout = new EventEmitter<void>();
}
