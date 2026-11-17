import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { LcAlertComponent, LcButtonComponent, LcFieldComponent } from '../../../shared/ui';
import { STATIONS, destinationsOf } from '../../../core/data/reference-data';
import { RegistrationRole, Us01InscriptionService } from './us01-inscription.service';

const REQUIRED = 'Renseignez ce champ.';

/** Refuse une valeur vide ou composée uniquement d'espaces. */
function notBlank(control: AbstractControl<string>): ValidationErrors | null {
  return (control.value ?? '').trim() ? null : { required: true };
}

@Component({
  selector: 'app-inscription',
  imports: [ReactiveFormsModule, RouterLink, LcAlertComponent, LcButtonComponent, LcFieldComponent],
  templateUrl: './inscription.component.html',
  styleUrl: './inscription.component.scss',
})
export class InscriptionComponent {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly service = inject(Us01InscriptionService);

  readonly stations = STATIONS;

  readonly form = this.fb.group({
    role: this.fb.nonNullable.control<RegistrationRole | ''>('', Validators.required),
    fullName: this.fb.nonNullable.control('', [Validators.required, notBlank]),
    email: this.fb.nonNullable.control('', [Validators.required, Validators.email]),
    password: this.fb.nonNullable.control('', [Validators.required, Validators.minLength(8)]),
    stationId: this.fb.control<number | null>(null),
    destinationId: this.fb.control<number | null>({ value: null, disabled: true }),
  });

  readonly loading = signal(false);
  readonly submitted = signal(false);
  /** Message d'erreur affiché dans l'lc-alert au-dessus du bouton. */
  readonly submitError = signal<string | null>(null);

  private readonly role = toSignal(this.form.controls.role.valueChanges, { initialValue: '' as RegistrationRole | '' });
  private readonly stationId = toSignal(this.form.controls.stationId.valueChanges, { initialValue: null as number | null });

  readonly isDriver = computed(() => this.role() === 'driver');
  /** Destinations de la station choisie (partie 4 du guide). */
  readonly destinations = computed(() => {
    const id = this.stationId();
    return id == null ? [] : destinationsOf(id);
  });

  constructor() {
    // Rôle : la section « Votre trajet » n'est obligatoire que pour un chauffeur.
    this.form.controls.role.valueChanges.pipe(takeUntilDestroyed()).subscribe(role => {
      const { stationId, destinationId } = this.form.controls;
      if (role === 'driver') {
        stationId.setValidators(Validators.required);
      } else {
        stationId.clearValidators();
        stationId.reset(null);
        destinationId.clearValidators();
        destinationId.reset(null);
        destinationId.disable();
      }
      stationId.updateValueAndValidity();
    });

    // Station : active la destination et la réinitialise à chaque changement.
    this.form.controls.stationId.valueChanges.pipe(takeUntilDestroyed()).subscribe(stationId => {
      const { destinationId } = this.form.controls;
      destinationId.reset(null);
      if (stationId == null) {
        destinationId.clearValidators();
        destinationId.disable();
      } else {
        destinationId.setValidators(Validators.required);
        destinationId.enable();
      }
    });

    // Un nouvel e-mail efface l'erreur « compte existant ».
    this.form.controls.email.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => this.submitError.set(null));
  }

  private show(control: AbstractControl): boolean {
    return this.submitted() || control.touched;
  }

  roleError(): string | undefined {
    const c = this.form.controls.role;
    return this.show(c) && c.hasError('required') ? 'Choisissez votre rôle.' : undefined;
  }

  fullNameError(): string | undefined {
    const c = this.form.controls.fullName;
    return this.show(c) && c.invalid ? REQUIRED : undefined;
  }

  emailError(): string | undefined {
    const c = this.form.controls.email;
    if (!this.show(c)) return undefined;
    if (c.hasError('required')) return REQUIRED;
    if (c.hasError('email')) return 'Saisissez une adresse e-mail valide.';
    return undefined;
  }

  passwordError(): string | undefined {
    const c = this.form.controls.password;
    if (!this.show(c)) return undefined;
    if (c.hasError('required')) return REQUIRED;
    if (c.hasError('minlength')) return 'Le mot de passe doit contenir au moins 8 caractères.';
    return undefined;
  }

  stationError(): string | undefined {
    const c = this.form.controls.stationId;
    return this.show(c) && c.hasError('required') ? 'Choisissez votre station de départ.' : undefined;
  }

  destinationError(): string | undefined {
    const c = this.form.controls.destinationId;
    // La liste est désactivée tant qu'aucune station n'est choisie : on teste la valeur, pas la validité.
    return this.show(c) && c.value == null ? 'Choisissez votre destination.' : undefined;
  }

  submit(): void {
    if (this.loading()) return;
    this.submitted.set(true);
    this.submitError.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { role, fullName, email, password, destinationId } = this.form.getRawValue();
    if (role === '') return;

    this.loading.set(true);
    this.service
      .register({ role, fullName, email, password, destinationId: role === 'driver' ? destinationId ?? undefined : undefined })
      .subscribe({
        next: () => this.router.navigateByUrl('/connexion', { state: { flash: 'registered' } }),
                error: (err: unknown) => {
          this.loading.set(false);
          const code = err instanceof Error ? err.message : 'network';
          this.submitError.set(
            code === 'email-exists'
              ? 'Un compte existe déjà avec cette adresse e-mail.'
              : code !== 'network'
                ? code
                : 'Votre compte n’a pas pu être créé. Vérifiez vos informations et réessayez.',
          );
        },
      });
  }
}