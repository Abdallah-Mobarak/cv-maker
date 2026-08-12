import { ChangeDetectionStrategy, Component, computed } from '@angular/core';
import { CvTemplateBase } from './template-base';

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
  selector: 'app-template-classic',
  templateUrl: './template-classic.html',
  styleUrl: './template-classic.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TemplateClassic extends CvTemplateBase {
  readonly sections = computed(() => this.orderSections(ALL_SECTIONS));

  readonly skillsLine = computed(() =>
    this.data()
      .skills.map((s) => s.name)
      .filter(Boolean)
      .join('  •  ')
  );
}
