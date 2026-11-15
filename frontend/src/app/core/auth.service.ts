import { computed, inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { User } from './models';

export const API_URL = '/api';
const STORAGE_KEY = 'louageconnect.session';

interface Session {
  token: string;
  user: User;
}

/**
 * Session foundation (token + current user), used by the interceptor and the role guard.
 * US02 owner: complete login / logout behaviour and error handling.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);

  private session = signal<Session | null>(this.load());

  readonly currentUser = computed(() => this.session()?.user ?? null);
  readonly token = computed(() => this.session()?.token ?? null);

  register(body: { name: string; email: string; password: string; role: 'passenger' | 'driver'; destinationIds?: number[] }) {
    return this.http.post<{ id: number }>(`${API_URL}/auth/register`, body);
  }

  login(email: string, password: string) {
    return this.http
      .post<Session>(`${API_URL}/auth/login`, { email, password })
      .pipe(tap((session) => this.setSession(session)));
  }

  logout() {
    this.session.set(null);
    localStorage.removeItem(STORAGE_KEY);
    void this.router.navigate(['/auth/login']);
  }

  /** Route prefix of the space matching the user's role. */
  homeFor(user: User): string {
    return `/${user.role}`;
  }

  private setSession(session: Session) {
    this.session.set(session);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
  }

  private load(): Session | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Session) : null;
    } catch {
      return null;
    }
  }
}
