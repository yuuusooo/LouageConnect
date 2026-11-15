import { Component, EventEmitter, HostListener, Input, Output } from '@angular/core';
import { LcButtonComponent } from './lc-button.component';

/**
 * À afficher avec @if :
 * @if (showDialog) {
 *   <lc-confirm-dialog title="Annuler cette demande ?" message="…" confirmLabel="Annuler la demande"
 *     [danger]="true" (confirmed)="…" (cancelled)="showDialog = false" />
 * }
 */
@Component({
  selector: 'lc-confirm-dialog',
  standalone: true,
  imports: [LcButtonComponent],
  template: `
    <div class="overlay" (click)="cancelled.emit()">
      <div class="dialog" role="dialog" aria-modal="true" [attr.aria-label]="title" (click)="$event.stopPropagation()">
        <h3>{{ title }}</h3>
        <p>{{ message }}</p>
        <div class="actions">
          <lc-button variant="ghost" (click)="cancelled.emit()">Annuler</lc-button>
          <lc-button [variant]="danger ? 'danger' : 'primary'" (click)="confirmed.emit()">{{ confirmLabel }}</lc-button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .overlay { position: fixed; inset: 0; z-index: 100; display: grid; place-items: center; padding: 16px; background: rgba(15, 37, 87, 0.5); }
    .dialog { width: 100%; max-width: 440px; padding: 24px; background: var(--lc-surface); border-radius: var(--lc-r-md); box-shadow: var(--lc-shadow-pop); }
    p { margin-top: 8px; color: var(--lc-text); }
    .actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 24px; }
  `],
})
export class LcConfirmDialogComponent {
  @Input({ required: true }) title!: string;
  @Input({ required: true }) message!: string;
  @Input({ required: true }) confirmLabel!: string;
  @Input() danger = false;
  @Output() confirmed = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();

  @HostListener('document:keydown.escape') onEscape() { this.cancelled.emit(); }
}
