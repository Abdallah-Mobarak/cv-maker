import { ChangeDetectionStrategy, Component, computed } from '@angular/core';
import { CvTemplateBase } from './template-base';
import { ContactIcon } from './contact-icon';

const ALL_SECTIONS = [
  'summary',
  'experience',
  'education',
  'skills',
  'languages',
  'certifications',
  'projects',
] as const;

@Component({
  selector: 'app-template-minimal',
  imports: [ContactIcon],
  templateUrl: './template-minimal.html',
  styleUrl: './template-minimal.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TemplateMinimal extends CvTemplateBase {
  readonly sections = computed(() => this.orderSections(ALL_SECTIONS));
}
