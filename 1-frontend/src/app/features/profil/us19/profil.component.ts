import { Component, OnInit, computed, inject, signal } from '@angular/core';
import {
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { forkJoin, of } from 'rxjs';
import {
  LcAlertComponent,
  LcButtonComponent,
  LcFieldComponent,
  LcPageHeaderComponent,
  LcSpinnerComponent,
} from '../../../shared/ui';
import { Destination, Station, User } from '../../../core/models';
import { AuthService } from '../../../core/services/auth.service';
import { Us19ProfilService } from './us19-profil.service';

@Component({
  selector: 'app-profil',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    LcAlertComponent,
    LcButtonComponent,
    LcFieldComponent,
    LcPageHeaderComponent,
    LcSpinnerComponent,
  ],
  templateUrl: './profil.component.html',
  styleUrl: './profil.component.scss',
})
export class ProfilComponent implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly auth = inject(AuthService);
  private readonly profilService = inject(Us19ProfilService);

  readonly loading = signal(true);
  readonly saving = signal(false);
  readonly loadError = signal<string | null>(null);
  readonly submitError = signal<string | null>(null);
  readonly successMessage = signal<string | null>(null);
  readonly submitted = signal(false);

  readonly user = signal<User | null>(null);
  readonly stations = signal<Station[]>([]);
  readonly destinations = signal<Destination[]>([]);

  readonly isDriver = computed(() => this.user()?.role === 'driver');

  readonly form = this.fb.group({
    fullName: this.fb.control('', [Validators.required, Validators.maxLength(100)]),
    email: this.fb.control({ value: '', disabled: true }),
    stationId: this.fb.control<number | null>(null),
    destinationId: this.fb.control<number | null>(null),
    currentPassword: this.fb.control(''),
    newPassword: this.fb.control('', [Validators.minLength(8)]),
  });

  ngOnInit(): void {
    this.loadProfile();
  }

  loadProfile(): void {
    this.loading.set(true);
    this.loadError.set(null);

    const role = this.auth.currentUser()?.role;
    forkJoin({
      user: this.profilService.getProfile(),
      stations: role === 'driver' ? this.profilService.getStations() : of([]),
    }).subscribe({
      next: ({ user, stations }) => {
        this.user.set(user);
        this.stations.set(stations);
        this.form.patchValue({
          fullName: user.fullName,
          email: user.email,
          stationId: user.driverRoute?.stationId ?? null,
          destinationId: user.driverRoute?.destinationId ?? null,
        });

        if (user.role === 'driver') {
          this.form.controls.destinationId.setValidators([Validators.required]);
          this.form.controls.destinationId.updateValueAndValidity();

          if (user.driverRoute?.stationId) {
            this.loadDestinations(user.driverRoute.stationId, user.driverRoute.destinationId);
          } else {
            this.loading.set(false);
          }
        } else {
          this.loading.set(false);
        }
      },
      error: (err: Error) => {
        this.loadError.set(err.message);
        this.loading.set(false);
      },
    });
  }

  onStationChange(stationId: number | null): void {
    this.form.controls.destinationId.setValue(null);
    this.destinations.set([]);
    if (stationId) {
      this.loadDestinations(stationId, null);
    }
  }

  private loadDestinations(stationId: number, selectedDestId: number | null): void {
    this.profilService.getDestinationsByStation(stationId).subscribe({
      next: (list) => {
        this.destinations.set(list);
        if (selectedDestId) {
          this.form.controls.destinationId.setValue(selectedDestId);
        }
        this.loading.set(false);
      },
      error: (err: Error) => {
        this.loadError.set(err.message);
        this.loading.set(false);
      },
    });
  }

  fullNameError(): string | undefined {
    const c = this.form.controls.fullName;
    if (!c.invalid || (!c.touched && !this.submitted())) return undefined;
    return c.hasError('required')
      ? 'Renseignez votre nom complet.'
      : 'Maximum 100 caractères.';
  }

  destinationError(): string | undefined {
    const c = this.form.controls.destinationId;
    if (!this.isDriver() || !c.invalid || (!c.touched && !this.submitted())) return undefined;
    return 'Choisissez votre destination desservie.';
  }

  newPasswordError(): string | undefined {
    const c = this.form.controls.newPassword;
    if (!c.value || !c.invalid || (!c.touched && !this.submitted())) return undefined;
    return 'Le nouveau mot de passe doit contenir au moins 8 caractères.';
  }

  onSubmit(): void {
    this.submitted.set(true);
    this.submitError.set(null);
    this.successMessage.set(null);

    const raw = this.form.getRawValue();

    // Si l'utilisateur saisit un nouveau mot de passe, l'ancien est obligatoire
    if (raw.newPassword && !raw.currentPassword) {
      this.submitError.set('Saisissez votre mot de passe actuel pour confirmer le changement.');
      return;
    }

    if (this.form.controls.fullName.invalid || (this.isDriver() && this.form.controls.destinationId.invalid)) {
      this.form.markAllAsTouched();
      return;
    }

    if (raw.newPassword && raw.newPassword.length < 8) {
      this.form.controls.newPassword.markAsTouched();
      return;
    }

    this.saving.set(true);
    this.profilService
      .updateProfile({
        fullName: raw.fullName.trim(),
        currentPassword: raw.currentPassword || undefined,
        newPassword: raw.newPassword || undefined,
        destinationId: this.isDriver() ? raw.destinationId : null,
      })
      .subscribe({
        next: ({ message, user }) => {
          this.user.set(user);
          this.saving.set(false);
          this.submitted.set(false);
          this.form.patchValue({ currentPassword: '', newPassword: '' });
          this.successMessage.set(message);
        },
        error: (err: Error) => {
          this.saving.set(false);
          this.submitError.set(err.message);
        },
      });
  }
}