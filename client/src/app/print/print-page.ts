import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CvSheet } from '../preview/cv-sheet';
import { PrintPayload } from '../core/models';

/**
 * Renders a CV full-size with no UI around it. Puppeteer (server-side) opens
 * /print/:id, waits for the .print-ready marker, then captures PDF/JPG.
 */
@Component({
  selector: 'app-print-page',
  imports: [CvSheet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    :host { display: block; background: #fff; }
  `,
  template: `
    @if (payload(); as p) {
      <div [class.print-ready]="ready()">
        <app-cv-sheet [data]="p.data" [settings]="p.settings" />
      </div>
    } @else if (error()) {
      <p class="print-error">{{ error() }}</p>
    }
  `,
})
export class PrintPage {
  private readonly route = inject(ActivatedRoute);

  readonly payload = signal<PrintPayload | null>(null);
  readonly ready = signal(false);
  readonly error = signal('');

  constructor() {
    this.load(this.route.snapshot.paramMap.get('id') ?? '');
  }

  private async load(id: string): Promise<void> {
    try {
      const res = await fetch(`/api/print-data/${id}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      this.payload.set((await res.json()) as PrintPayload);
      await document.fonts.ready;
      // Two frames so the template is fully painted before Puppeteer captures.
      requestAnimationFrame(() =>
        requestAnimationFrame(() => this.ready.set(true))
      );
    } catch (err) {
      this.error.set('Failed to load print data: ' + String(err));
    }
  }
}
