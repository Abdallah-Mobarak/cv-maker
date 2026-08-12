import { Directive, computed, input } from '@angular/core';
import { CvData, CvSettings, DEFAULT_SECTION_ORDER, SectionKey } from '../../core/models';
import { cvLabel, formatMonth, formatPeriod } from '../../core/cv-labels';

/** Shared inputs + helpers for all CV templates. */
@Directive()
export abstract class CvTemplateBase {
  readonly data = input.required<CvData>();
  readonly settings = input.required<CvSettings>();

  readonly showPhoto = computed(
    () => this.settings().showPhoto && !!this.data().personal.photo
  );

  readonly contactItems = computed(() => {
    const p = this.data().personal;
    return [
      { icon: 'email', value: p.email },
      { icon: 'phone', value: p.phone },
      { icon: 'location', value: p.location },
      { icon: 'globe', value: p.website },
      { icon: 'linkedin', value: p.linkedin },
      { icon: 'github', value: p.github },
    ].filter((item) => !!item.value.trim());
  });

  /**
   * The user's section order, filtered to the sections this template renders
   * in its main flow (e.g. the modern template keeps skills in the sidebar).
   */
  orderSections(allowed: readonly SectionKey[]): SectionKey[] {
    const order = this.settings().sectionOrder?.length
      ? this.settings().sectionOrder
      : DEFAULT_SECTION_ORDER;
    const result = order.filter((key) => allowed.includes(key));
    for (const key of allowed) {
      if (!result.includes(key)) result.push(key); // forward-compat: new sections
    }
    return result;
  }

  label(key: string): string {
    return cvLabel(key, this.settings().direction);
  }

  fmt(value: string): string {
    return formatMonth(value, this.settings().direction);
  }

  period(start: string, end: string, current = false): string {
    return formatPeriod(start, end, current, this.settings().direction);
  }

  /** Splits a description into bullet lines; 0/1 lines → render as paragraph. */
  lines(text: string): string[] {
    return (text || '')
      .split('\n')
      .map((line) => line.trim().replace(/^[-•*]\s*/, ''))
      .filter(Boolean);
  }

  dots(level: number): boolean[] {
    return Array.from({ length: 5 }, (_, i) => i < level);
  }
}
