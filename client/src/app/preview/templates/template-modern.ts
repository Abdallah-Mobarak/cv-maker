import { ChangeDetectionStrategy, Component, computed } from '@angular/core';
import { CvTemplateBase } from './template-base';
import { ContactIcon } from './contact-icon';

/** Skills & languages live in the sidebar; the rest follows the user's order. */
const MAIN_SECTIONS = ['summary', 'experience', 'education', 'projects', 'certifications'] as const;

@Component({
  selector: 'app-template-modern',
  imports: [ContactIcon],
  templateUrl: './template-modern.html',
  styleUrl: './template-modern.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class.rtl]': 'settings().direction === "rtl"',
  },
})
export class TemplateModern extends CvTemplateBase {
  readonly sections = computed(() => this.orderSections(MAIN_SECTIONS));
}
