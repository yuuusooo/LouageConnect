import { Component, Input } from '@angular/core';

@Component({
  selector: 'lc-empty-state',
  standalone: true,
  template: `
    <div class="empty">
      <h3>{{ title }}</h3>
      @if (text) { <p>{{ text }}</p> }
      <div class="action"><ng-content select="[action]" /></div>
    </div>
  `,
  styles: [`
    .empty { text-align: center; padding: 48px 16px; background: var(--lc-surface); border: 1px dashed var(--lc-line); border-radius: var(--lc-r-md); }
    p { margin-top: 8px; color: var(--lc-muted); }
    .action { margin-top: 16px; }
    .action:empty { display: none; }
  `],
})
export class LcEmptyStateComponent {
  @Input({ required: true }) title!: string;
  @Input() text?: string;
}
