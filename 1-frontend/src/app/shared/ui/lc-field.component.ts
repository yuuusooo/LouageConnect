import { Component, Input } from '@angular/core';

/**
 * Usage :
 * <lc-field label="Adresse e-mail" [error]="…"><input type="email" formControlName="email"></lc-field>
 * Les styles du champ (input, select, textarea) sont dans src/styles/_forms.scss.
 */
@Component({
  selector: 'lc-field',
  standalone: true,
  host: { '[class.has-error]': '!!error' },
  template: `
    <label>
      <span class="label">{{ label }}</span>
      <ng-content />
    </label>
    @if (error) { <p class="error" role="alert">{{ error }}</p> }
    @else if (hint) { <p class="hint">{{ hint }}</p> }
  `,
  styles: [`
    .label { display: block; margin-bottom: 4px; font: 600 14px/20px var(--lc-font-body); color: var(--lc-text); }
    .hint { margin-top: 4px; font-size: 14px; line-height: 20px; color: var(--lc-muted); }
    .error { margin-top: 4px; font-size: 14px; line-height: 20px; color: var(--lc-danger); }
  `],
})
export class LcFieldComponent {
  @Input({ required: true }) label!: string;
  @Input() hint?: string;
  @Input() error?: string;
}
