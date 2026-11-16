import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { LcAlertComponent, LcButtonComponent, LcFieldComponent } from '../../../shared/ui';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-connexion',
  imports: [ReactiveFormsModule, RouterLink, LcAlertComponent, LcButtonComponent, LcFieldComponent],
  templateUrl: './connexion.component.html',
  styleUrl: './connexion.component.scss',
})
export class ConnexionComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  readonly loading = signal(false);
  readonly submitted = signal(false);
  readonly loginError = signal(false);

  /** Message transmis par la navigation : 'registered' (US01) ou 'unauthorized' (gardes). */
  readonly flash = signal<string | null>(this.readFlash());

  emailError(): string | undefined {
    const c = this.form.controls.email;
    if (!(this.submitted() || c.touched)) return undefined;
    if (c.hasError('required')) return 'Renseignez ce champ.';
    if (c.hasError('email')) return 'Saisissez une adresse e-mail valide.';
    return undefined;
  }

  passwordError(): string | undefined {
    const c = this.form.controls.password;
    if (!(this.submitted() || c.touched)) return undefined;
    return c.hasError('required') ? 'Renseignez ce champ.' : undefined;
  }

  submit(): void {
    this.submitted.set(true);
    this.loginError.set(false);
    this.flash.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    const { email, password } = this.form.getRawValue();
    this.auth.login(email, password).subscribe({
      next: user => this.router.navigateByUrl(this.auth.homePathFor(user.role))
        .finally(() => this.loading.set(false)),
      error: () => {
        this.loading.set(false);
        this.loginError.set(true);
      },
    });
  }

  private readFlash(): string | null {
    const state = this.router.currentNavigation()?.extras.state ?? history.state;
    const flash = state?.['flash'];
    return flash === 'registered' || flash === 'unauthorized' ? flash : null;
  }
}