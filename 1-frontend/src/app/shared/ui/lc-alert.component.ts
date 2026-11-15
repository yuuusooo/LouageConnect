import { Component, Input } from '@angular/core';

@Component({
  selector: 'lc-alert',
  standalone: true,
  template: `
    <div [class]="'alert alert-' + type" [attr.role]="type === 'error' ? 'alert' : 'status'"><ng-content /></div>
  `,
  styles: [`
    :host { display: block; margin-bottom: 16px; }
    .alert { padding: 12px 16px; border-left: 4px solid; border-radius: var(--lc-r-sm); font-size: 14px; line-height: 20px; }
    .alert-error { background: var(--lc-st-refusee-bg); color: var(--lc-st-refusee-fg); border-color: var(--lc-st-refusee-bar); }
    .alert-success { background: var(--lc-st-confirmee-bg); color: var(--lc-st-confirmee-fg); border-color: var(--lc-st-confirmee-bar); }
    .alert-info { background: var(--lc-st-proposee-bg); color: var(--lc-st-proposee-fg); border-color: var(--lc-st-proposee-bar); }
  `],
})
export class LcAlertComponent {
  @Input() type: 'error' | 'success' | 'info' = 'info';
}
