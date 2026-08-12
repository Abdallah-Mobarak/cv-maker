import { CvDirection } from './models';

/**
 * Labels printed INSIDE the CV itself (section headings, "Present", ...).
 * They follow the CV's language (direction), not the UI language.
 */
const CV_LABELS: Record<string, { ar: string; en: string }> = {
  contact: { ar: 'بيانات التواصل', en: 'Contact' },
  summary: { ar: 'الملخص المهني', en: 'Professional Summary' },
  experience: { ar: 'الخبرة العملية', en: 'Work Experience' },
  education: { ar: 'التعليم', en: 'Education' },
  skills: { ar: 'المهارات', en: 'Skills' },
  languages: { ar: 'اللغات', en: 'Languages' },
  certifications: { ar: 'الشهادات والدورات', en: 'Certifications' },
  projects: { ar: 'المشاريع', en: 'Projects' },
  present: { ar: 'حتى الآن', en: 'Present' },
};

export function cvLabel(key: string, dir: CvDirection): string {
  const entry = CV_LABELS[key];
  if (!entry) return key;
  return dir === 'rtl' ? entry.ar : entry.en;
}

/** Formats "2024-05" (from <input type="month">) as "مايو 2024" / "May 2024". */
export function formatMonth(value: string, dir: CvDirection): string {
  const match = /^(\d{4})-(\d{2})$/.exec(value || '');
  if (!match) return value || '';
  const date = new Date(Number(match[1]), Number(match[2]) - 1, 1);
  const locale = dir === 'rtl' ? 'ar-EG-u-nu-latn' : 'en-US';
  return date.toLocaleDateString(locale, { month: 'short', year: 'numeric' });
}

export function formatPeriod(
  start: string,
  end: string,
  current: boolean,
  dir: CvDirection
): string {
  const from = formatMonth(start, dir);
  const to = current ? cvLabel('present', dir) : formatMonth(end, dir);
  if (!from && !to) return '';
  if (from && to) return `${from} – ${to}`;
  return from || to;
}
