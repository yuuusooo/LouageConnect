import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import {
  LcAlertComponent,
  LcButtonComponent,
  LcEmptyStateComponent,
  LcPageHeaderComponent,
  LcSpinnerComponent,
  LcStatTileComponent,
  LcStatusBadgeComponent,
} from '../../../shared/ui';
import { formatDate, formatHeure, formatPassagers } from '../../../core/utils/format';
import {
  Dashboard,
  TableauDeBordService,
  TableauDeBordSimulation,
} from './tableau-de-bord.service';

type ViewState = 'loading' | 'error' | 'empty' | 'content';

/** US12 — Tableau de bord (/admin/tableau-de-bord). */
@Component({
  selector: 'app-tableau-de-bord',
  imports: [
    LcAlertComponent,
    LcButtonComponent,
    LcEmptyStateComponent,
    LcPageHeaderComponent,
    LcSpinnerComponent,
    LcStatTileComponent,
    LcStatusBadgeComponent,
  ],
  templateUrl: './tableau-de-bord.component.html',
  styleUrl: './tableau-de-bord.component.scss',
})
export class TableauDeBordComponent {
  private readonly service = inject(TableauDeBordService);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);

  readonly formatDate = formatDate;
  readonly formatHeure = formatHeure;
  readonly formatPassagers = formatPassagers;

  readonly data = signal<Dashboard | null>(null);
  readonly loading = signal(true);
  readonly failed = signal(false);

  readonly state = computed<ViewState>(() => {
    if (this.loading()) return 'loading';
    const d = this.data();
    if (this.failed() || !d) return 'error';
    return d.totals.requests === 0 ? 'empty' : 'content';
  });

  /** Plus grand nombre de demandes, pour calculer la longueur des barres. */
  private readonly maxCount = computed(() =>
    Math.max(1, ...(this.data()?.byDestination.map((row) => row.requestCount) ?? [])),
  );

  constructor() {
    this.load();
  }

  load(): void {
    const etat = this.route.snapshot.queryParamMap.get('etat');
    const simulate: TableauDeBordSimulation | undefined =
      etat === 'vide' || etat === 'erreur' ? etat : undefined;

    this.loading.set(true);
    this.failed.set(false);
    this.service
      .getDashboard(simulate)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (dashboard) => {
          this.data.set(dashboard);
          this.loading.set(false);
        },
        error: () => {
          this.failed.set(true);
          this.loading.set(false);
        },
      });
  }

  percent(count: number): number {
    return Math.round((count / this.maxCount()) * 100);
  }
}