import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, map, throwError } from 'rxjs';
import { Role, User } from '../../../core/models';

/** Rôles proposés à l'inscription : l'administrateur n'est jamais proposé. */
export type RegistrationRole = Exclude<Role, 'admin'>;

export interface RegistrationInput {
  role: RegistrationRole;
  fullName: string;
  email: string;
  password: string;
  /** Chauffeur uniquement : un seul trajet, donc une seule destination. */
  destinationId?: number;
}

// À aligner sur l'URL utilisée dans auth.service.ts
const API_URL = 'http://localhost:3000/api';

/** US01 : inscription via POST /api/auth/register. */
@Injectable({ providedIn: 'root' })
export class Us01InscriptionService {
  private readonly http = inject(HttpClient);

  register(input: RegistrationInput): Observable<User> {
    const body = {
      role: input.role,
      fullName: input.fullName.trim(),
      email: input.email.trim(),
      password: input.password,
      ...(input.role === 'driver' ? { destinationId: input.destinationId } : {}),
    };
    return this.http.post<{ user: User }>(`${API_URL}/auth/register`, body).pipe(
      map(res => res.user),
      catchError((err: HttpErrorResponse) =>
        throwError(() => new Error(err.status === 409 ? 'email-exists' : err.error?.message ?? 'network')),
      ),
    );
  }
}