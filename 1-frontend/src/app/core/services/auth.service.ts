import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, map, tap } from 'rxjs';
import { Role, User } from '../models';
import { API_CONFIG } from '../config/api.config';
const USER_KEY = 'lc_user';
const TOKEN_KEY = 'lc_token';

const HOME_BY_ROLE: Record<Role, string> = {
  passenger: '/passager/demandes',
  driver: '/chauffeur/demandes',
  admin: '/admin/tableau-de-bord',
};

interface LoginResponse { token: string; user: User; }

/** Connexion via l'API (POST /api/auth/login). Le reste de l'application lit currentUser(). */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);

  private readonly user = signal<User | null>(this.restoreUser());
  private readonly tokenValue = signal<string | null>(this.read(TOKEN_KEY));

  /** Utilisateur connecté (null si déconnecté). Pour un chauffeur : contient driverRoute. */
  readonly currentUser = this.user.asReadonly();
  readonly token = this.tokenValue.asReadonly();

  login(email: string, password: string): Observable<User> {
    return this.http.post<LoginResponse>(`${API_CONFIG.baseUrl}/auth/login`, { email: email.trim(), password }).pipe(
      tap(({ token, user }) => {
        this.user.set(user);
        this.tokenValue.set(token);
        this.write(USER_KEY, JSON.stringify(user));
        this.write(TOKEN_KEY, token);
      }),
      map(({ user }) => user),
    );
  }

  logout(): void {
    this.user.set(null);
    this.tokenValue.set(null);
    try {
      sessionStorage.removeItem(USER_KEY);
      sessionStorage.removeItem(TOKEN_KEY);
    } catch { /* stockage indisponible */ }
  }

  homePathFor(role: Role): string {
    return HOME_BY_ROLE[role];
  }

  private restoreUser(): User | null {
    const raw = this.read(USER_KEY);
    if (!raw || !this.read(TOKEN_KEY)) return null;
    try { return JSON.parse(raw) as User; } catch { return null; }
  }

  private read(key: string): string | null {
    try { return sessionStorage.getItem(key); } catch { return null; }
  }

  private write(key: string, value: string): void {
    try { sessionStorage.setItem(key, value); } catch { /* stockage indisponible */ }
  }
  
  updateCurrentUser(updatedUser: User): void {
    this.user.set(updatedUser);
    this.write(USER_KEY, JSON.stringify(updatedUser));
  }
}

