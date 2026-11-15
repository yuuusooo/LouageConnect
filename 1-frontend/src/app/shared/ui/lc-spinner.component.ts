import { Component, Input } from '@angular/core';

@Component({
  selector: 'lc-spinner',
  standalone: true,
  template: `
    <div class="sp" role="status">
      <span class="ring"></span>
      @if (label) { <span>{{ label }}</span> }
    </div>
  `,
  styles: [`
    .sp { display: flex; align-items: center; justify-content: center; gap: 12px; padding: 32px; color: var(--lc-muted); }
    .ring { width: 24px; height: 24px; border: 3px solid var(--lc-line); border-top-color: var(--lc-primary);
      border-radius: 50%; animation: spin 800ms linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
  `],
})
export class LcSpinnerComponent {
  @Input() label?: string;
}
