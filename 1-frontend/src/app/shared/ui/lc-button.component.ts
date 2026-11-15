import { Component, Input } from '@angular/core';

export type LcButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';

@Component({
  selector: 'lc-button',
  standalone: true,
  template: `
    <button [class]="'btn btn-' + variant" [attr.type]="type" [disabled]="disabled || loading">
      @if (loading) { <span class="ring"></span> }
      <ng-content />
    </button>
  `,
  styles: [`
    :host { display: inline-block; }
    .btn { display: inline-flex; align-items: center; justify-content: center; gap: 8px;
      height: 44px; padding: 0 20px; border-radius: var(--lc-r-sm); border: 1px solid transparent;
      font: 600 16px/24px var(--lc-font-body); cursor: pointer; transition: background-color 150ms; }
    .btn:disabled { opacity: 0.5; cursor: not-allowed; }
    .btn-primary { background: var(--lc-primary); color: #fff; }
    .btn-primary:hover:not(:disabled) { background: var(--lc-primary-hover); }
    .btn-secondary { background: var(--lc-surface); color: var(--lc-primary); border-color: var(--lc-primary); }
    .btn-secondary:hover:not(:disabled) { background: var(--lc-primary-soft); }
    .btn-danger { background: var(--lc-danger); color: #fff; }
    .btn-danger:hover:not(:disabled) { filter: brightness(0.92); }
    .btn-ghost { background: transparent; color: var(--lc-primary); }
    .btn-ghost:hover:not(:disabled) { background: var(--lc-primary-soft); }
    .ring { width: 16px; height: 16px; border: 2px solid currentColor; border-right-color: transparent;
      border-radius: 50%; animation: spin 800ms linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
  `],
})
export class LcButtonComponent {
  @Input() variant: LcButtonVariant = 'primary';
  @Input() type: 'button' | 'submit' = 'button';
  @Input() loading = false;
  @Input() disabled = false;
}
