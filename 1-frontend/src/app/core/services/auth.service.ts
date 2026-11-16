import { Injectable, signal } from '@angular/core';
import { Observable, switchMap, tap, throwError, timer, of } from 'rxjs';
import { USERS_TEST } from '../data/test-data';
import { Role, User } from '../models';

const STORAGE_KEY = 'lc_user';

const HOME_BY_ROLE: Record<Role, string> = {
  passenger: '/passager/demandes',
  driver: '/chauffeur/demandes',
  admin: '/admin/tableau-de-bord',
};

/**
 * Connexion simulée sur USERS_TEST. À remplacer par l'API : seul login() et
 * logout() changent, le reste de l'application lit currentUser().
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly user = signal<User | null>(this.restore());

  /** Utilisateur connecté (null si déconnecté). Pour un chauffeur : contient driverRoute. */
  readonly currentUser = this.user.asReadonly();

  login(email: string, password: string): Observable<User> {
    return timer(400).pipe(
      switchMap(() => {
        const found = USERS_TEST.find(
          u => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password,
        );
        if (!found) return throwError(() => new Error('invalid-credentials'));
        const { password: _password, ...user } = found;
        return of(user as User);
      }),
      tap(user => {
        this.user.set(user);
        try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(user)); } catch { /* stockage indisponible */ }
      }),
    );
  }

  logout(): void {
    this.user.set(null);
    try { sessionStorage.removeItem(STORAGE_KEY); } catch { /* stockage indisponible */ }
  }

  homePathFor(role: Role): string {
    return HOME_BY_ROLE[role];
  }

  private restore(): User | null {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as User) : null;
    } catch {
      return null;
    }
  }
}