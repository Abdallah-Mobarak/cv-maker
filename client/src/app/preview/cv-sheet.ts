import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { CvData, CvSettings } from '../core/models';
import { TemplateModern } from './templates/template-modern';
import { TemplateClassic } from './templates/template-classic';
import { TemplateMinimal } from './templates/template-minimal';

/** The A4 sheet itself: picks the active template and applies CV-wide settings. */
@Component({
  selector: 'app-cv-sheet',
  imports: [TemplateModern, TemplateClassic, TemplateMinimal],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: `
    .cv-sheet {
      width: 210mm;
      min-height: 297mm;
      margin: 0 auto;
      background: #fff;
      box-shadow: 0 4px 24px rgba(15, 23, 42, 0.18);
      font-size: calc(10pt * var(--font-scale, 1));
      line-height: 1.4;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    .cv-sheet.font-ar { font-family: 'Cairo', 'Inter', 'Segoe UI', sans-serif; }
    .cv-sheet.font-en { font-family: 'Inter', 'Cairo', 'Segoe UI', sans-serif; }

    @media print {
      .cv-sheet { margin: 0; box-shadow: none; }
    }
  `,
  template: `
    <div
      class="cv-sheet"
      [attr.dir]="settings().direction"
      [class.font-ar]="settings().direction === 'rtl'"
      [class.font-en]="settings().direction === 'ltr'"
      [style.--accent]="settings().accentColor"
      [style.--font-scale]="settings().fontScale"
    >
      @switch (settings().template) {
        @case ('classic') {
          <app-template-classic [data]="data()" [settings]="settings()" />
        }
        @case ('minimal') {
          <app-template-minimal [data]="data()" [settings]="settings()" />
        }
        @default {
          <app-template-modern [data]="data()" [settings]="settings()" />
        }
      }
    </div>
  `,
})
export class CvSheet {
  readonly data = input.required<CvData>();
  readonly settings = input.required<CvSettings>();
}
