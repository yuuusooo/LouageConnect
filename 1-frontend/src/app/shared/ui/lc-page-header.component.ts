import { Component, Input } from '@angular/core';

/** <lc-page-header title="Mes demandes"><lc-button actions>Nouvelle demande</lc-button></lc-page-header> */
@Component({
  selector: 'lc-page-header',
  standalone: true,
  template: `
    <header class="ph">
      <h1>{{ title }}</h1>
      <div class="actions"><ng-content select="[actions]" /></div>
    </header>
  `,
  styles: [`
    .ph { display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap; margin-bottom: 24px; }
    .actions:empty { display: none; }
  `],
})
export class LcPageHeaderComponent {
  @Input({ required: true }) title!: string;
}
