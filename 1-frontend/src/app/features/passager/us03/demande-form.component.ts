import { Component, ElementRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { of, switchMap } from 'rxjs';
import {
  LcAlertComponent,
  LcButtonComponent,
  LcEmptyStateComponent,
  LcFieldComponent,
  LcPageHeaderComponent,
  LcSpinnerComponent,
} from '../../../shared/ui';
import { Destination, MAX_PASSENGERS, Station } from '../../../core/models';
import { Us03PublierDemandeService } from './us03-publier-demande.service';

type Field = 'stationId' | 'destinationId' | 'travelDate' | 'travelTime' | 'passengerCount';
type ScreenState = 'loading' | 'empty' | 'error' | 'content';

/** Messages d'erreur de la partie 7 du guide (US03). */
const ERROR_MESSAGES: Record<Field, string> = {
  stationId: 'Choisissez une station de départ.',
  destinationId: 'Choisissez une destination.',
  travelDate: 'Choisissez une date.',
  travelTime: 'Indiquez une heure.',
  passengerCount: 'Indiquez entre 1 et 10 passagers.',
};

const SUCCESS_MESSAGE =
  'Votre demande est publiée. Les chauffeurs peuvent vous proposer un départ.';
const PUBLISH_ERROR_FALLBACK = "Votre demande n'a pas pu être publiée. Réessayez dans un instant.";
const LIST_PATH = '/passager/demandes';

/** Le nombre de passagers doit être un entier (la plage 1 à 10 est vérifiée par Validators). */
function wholeNumber(control: AbstractControl): ValidationErrors | null {
  const value = control.value;
  return value === null || value === '' || Number.isInteger(value) ? null : { wholeNumber: true };
}

@Component({
  selector: 'app-demande-form',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    LcAlertComponent,
    LcButtonComponent,
    LcEmptyStateComponent,
    LcFieldComponent,
    LcPageHeaderComponent,
    LcSpinnerComponent,
  ],
  templateUrl: './demande-form.component.html',
  styleUrl: './demande-form.component.scss',
})
export class DemandeFormComponent implements OnInit {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly router = inject(Router);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly service = inject(Us03PublierDemandeService);

  protected readonly maxPassengers = MAX_PASSENGERS;
  protected readonly today = this.service.todayIso();

  protected readonly state = signal<ScreenState>('loading');
  protected readonly stations = signal<Station[]>([]);
  protected readonly destinations = signal<Destination[]>([]);
  protected readonly submitted = signal(false);
  protected readonly submitting = signal(false);
  protected readonly submitError = signal<string | null>(null);

  protected readonly form = this.fb.group({
    stationId: this.fb.control<number | null>(null, Validators.required),
    destinationId: this.fb.control<number | null>(null, Validators.required),
    travelDate: this.fb.control('', Validators.required),
    travelTime: this.fb.control('', Validators.required),
    passengerCount: this.fb.control<number | null>(null, [
      Validators.required,
      Validators.min(1),
      Validators.max(MAX_PASSENGERS),
      wholeNumber,
    ]),
  });

  constructor() {
    // Destination désactivée tant qu'aucune station n'est choisie (partie 4 du guide).
    this.form.controls.destinationId.disable();

    // Quand la station change : charge les destinations de cette station depuis l'API MySQL.
    this.form.controls.stationId.valueChanges
      .pipe(
        takeUntilDestroyed(),
        switchMap((stationId) => {
          const destination = this.form.controls.destinationId;
          destination.reset(null);
          destination.disable();
          this.destinations.set([]);

          if (stationId === null) {
            return of(null);
          }
          return this.service.getDestinationsByStation(stationId);
        })
      )
      .subscribe({
        next: (list) => {
          if (list !== null) {
            this.destinations.set(list);
            this.form.controls.destinationId.enable();
          }
        },
        error: (error: Error) => {
          this.submitError.set(
            error?.message || 'Impossible de charger les destinations de cette station.'
          );
        },
      });
  }

  ngOnInit(): void {
    this.load();
  }

  /** Charge les stations depuis l'API MySQL (états : chargement, vide, erreur, contenu). */
  protected load(): void {
    this.state.set('loading');
    this.service.getStations().subscribe({
      next: (stations) => {
        this.stations.set(stations);
        this.state.set(stations.length > 0 ? 'content' : 'empty');
      },
      error: () => this.state.set('error'),
    });
  }

  /** Message d'erreur d'un champ : après un premier envoi ou après avoir quitté le champ. */
  protected errorOf(field: Field): string | undefined {
    const control = this.form.controls[field];
    return control.invalid && (control.touched || this.submitted())
      ? ERROR_MESSAGES[field]
      : undefined;
  }

  protected ariaInvalid(field: Field): 'true' | null {
    return this.errorOf(field) ? 'true' : null;
  }

  protected onSubmit(): void {
    this.submitted.set(true);
    this.submitError.set(null);

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.focusFirstInvalid();
      return;
    }

    const value = this.form.getRawValue();
    this.submitting.set(true);

    this.service
      .publish({
        stationId: value.stationId!,
        destinationId: value.destinationId!,
        travelDate: value.travelDate,
        travelTime: value.travelTime,
        passengerCount: value.passengerCount!,
      })
      .subscribe({
        next: () => {
          // Message affiché par US04 sur la liste (lecture de history.state.flash).
          this.router.navigate([LIST_PATH], {
            state: { flash: { type: 'success', text: SUCCESS_MESSAGE } },
          });
        },
        error: (error: Error) => {
          this.submitting.set(false);
          this.submitError.set(error?.message || PUBLISH_ERROR_FALLBACK);
        },
      });
  }

  protected cancel(): void {
    this.router.navigate([LIST_PATH]);
  }

  private focusFirstInvalid(): void {
    this.host.nativeElement
      .querySelector<HTMLElement>('select.ng-invalid, input.ng-invalid')
      ?.focus();
  }
}