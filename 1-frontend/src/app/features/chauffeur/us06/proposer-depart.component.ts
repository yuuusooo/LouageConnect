import { Component, OnInit, inject, signal } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MAX_SEATS, TripRequest } from '../../../core/models';
import { formatPassagers } from '../../../core/utils/format';
import {
  LcAlertComponent, LcButtonComponent, LcFieldComponent, LcPageHeaderComponent,
  LcRequestCardComponent, LcSpinnerComponent,
} from '../../../shared/ui';
import { Us06ProposerDepartService } from './us06-proposer-depart.service';

/** US06 — Proposer un départ en réponse à une demande. Route : /chauffeur/demandes/:id/proposer */
@Component({
  selector: 'app-proposer-depart',
  standalone: true,
  imports: [
    ReactiveFormsModule, LcAlertComponent, LcButtonComponent, LcFieldComponent,
    LcPageHeaderComponent, LcRequestCardComponent, LcSpinnerComponent,
  ],
  templateUrl: './proposer-depart.component.html',
  styleUrl: './proposer-depart.component.scss',
})
export class ProposerDepartComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(Us06ProposerDepartService);

  readonly MAX_SEATS = MAX_SEATS;

  // États de l'écran : chargement, erreur, contenu
  readonly loading = signal(true);
  readonly loadError = signal<string | null>(null);
  readonly request = signal<TripRequest | null>(null);

  // État de l'envoi
  readonly sending = signal(false);
  readonly submitted = signal(false);
  readonly submitError = signal<string | null>(null);

  // « request » doit être déclaré avant le formulaire : le validateur des places le lit.
  readonly form = new FormGroup({
    departureTime: new FormControl<string>('', { nonNullable: true, validators: [Validators.required] }),
    availableSeats: new FormControl<number | null>(null, [
      Validators.required,
      Validators.min(1),
      Validators.max(MAX_SEATS),
      (control: AbstractControl) => this.notEnoughSeats(control),
    ]),
  });

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.service.getRequest(id).subscribe({
      next: request => {
        this.request.set(request);
        this.form.controls.availableSeats.updateValueAndValidity(); // le minimum dépend de la demande
        this.loading.set(false);
      },
      error: (e: Error) => {
        this.loadError.set(e.message);
        this.loading.set(false);
      },
    });
  }

  /** Il faut au moins autant de places que de passagers dans la demande. */
  private notEnoughSeats(control: AbstractControl): ValidationErrors | null {
    const request = this.request();
    const seats = control.value as number | null;
    return request && seats !== null && seats >= 1 && seats < request.passengerCount ? { notEnough: true } : null;
  }

  seatsHint(request: TripRequest): string {
    return `Cette demande concerne ${formatPassagers(request.passengerCount)}.`;
  }

  timeError(): string | undefined {
    const c = this.form.controls.departureTime;
    return this.visible(c) && c.hasError('required') ? 'Indiquez une heure de départ.' : undefined;
  }

  seatsError(): string | undefined {
    const c = this.form.controls.availableSeats;
    if (!this.visible(c)) return undefined;
    if (c.hasError('required')) return 'Indiquez le nombre de places.';
    if (c.hasError('min') || c.hasError('max')) return `Indiquez entre 1 et ${MAX_SEATS} places.`;
    if (c.hasError('notEnough')) {
      return `Il faut au moins ${this.request()?.passengerCount} places pour accueillir les passagers de cette demande.`;
    }
    return undefined;
  }

  private visible(control: AbstractControl): boolean {
    return control.invalid && (control.touched || this.submitted());
  }

  submit(): void {
    this.submitted.set(true);
    this.submitError.set(null);
    const request = this.request();
    if (this.form.invalid || !request) {
      this.form.markAllAsTouched();
      return;
    }

    const { departureTime, availableSeats } = this.form.getRawValue();
    this.sending.set(true);
    this.service.sendProposal({
      tripRequestId: request.id,
      departureTime,
      availableSeats: availableSeats as number,
    }).subscribe({
      // Le message est lu par l'écran « Mes propositions » (US09) via history.state.message
      next: () => this.router.navigate(['/chauffeur/propositions'], { state: { message: 'Votre proposition est envoyée.' } }),
      error: (e: Error) => {
        this.submitError.set(e.message);
        this.sending.set(false);
      },
    });
  }

  cancel(): void {
    this.router.navigate(['/chauffeur/demandes']);
  }
}
