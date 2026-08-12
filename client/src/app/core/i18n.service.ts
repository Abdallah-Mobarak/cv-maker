import { Injectable, computed, signal } from '@angular/core';

export type UiLang = 'ar' | 'en';

const LANG_KEY = 'cvmaker.uilang';

const DICT: Record<string, { ar: string; en: string }> = {
  appTitle: { ar: 'صانع السيرة الذاتية', en: 'CV Maker' },
  langToggle: { ar: 'English', en: 'عربي' },
  sampleData: { ar: 'بيانات تجريبية', en: 'Sample data' },
  exportJson: { ar: 'نسخة احتياطية', en: 'Backup (JSON)' },
  importJson: { ar: 'استرجاع نسخة', en: 'Restore backup' },
  reset: { ar: 'مسح الكل', en: 'Clear all' },
  confirmReset: {
    ar: 'متأكد إنك عايز تمسح كل البيانات؟ مفيش رجوع في الخطوة دي.',
    en: 'Are you sure you want to clear all data? This cannot be undone.',
  },
  importError: { ar: 'الملف ده مش نسخة صالحة من التطبيق', en: 'This file is not a valid backup' },
  importDone: { ar: 'تم استرجاع النسخة بنجاح', en: 'Backup restored successfully' },
  confirmSample: {
    ar: 'البيانات التجريبية هتستبدل البيانات الحالية — نكمل؟',
    en: 'Sample data will replace your current data — continue?',
  },

  // Sections
  personal: { ar: 'البيانات الشخصية', en: 'Personal Info' },
  summary: { ar: 'الملخص المهني', en: 'Summary' },
  experience: { ar: 'الخبرة العملية', en: 'Experience' },
  education: { ar: 'التعليم', en: 'Education' },
  skills: { ar: 'المهارات', en: 'Skills' },
  languages: { ar: 'اللغات', en: 'Languages' },
  certifications: { ar: 'الشهادات والدورات', en: 'Certifications' },
  projects: { ar: 'المشاريع', en: 'Projects' },

  // Personal fields
  fullName: { ar: 'الاسم بالكامل', en: 'Full name' },
  jobTitle: { ar: 'المسمى الوظيفي', en: 'Job title' },
  email: { ar: 'البريد الإلكتروني', en: 'Email' },
  phone: { ar: 'رقم التليفون', en: 'Phone' },
  location: { ar: 'المدينة / البلد', en: 'City / Country' },
  website: { ar: 'موقع شخصي', en: 'Website' },
  linkedin: { ar: 'لينكدإن', en: 'LinkedIn' },
  github: { ar: 'جيتهاب', en: 'GitHub' },
  photo: { ar: 'الصورة الشخصية', en: 'Photo' },
  uploadPhoto: { ar: 'ارفع صورة', en: 'Upload photo' },
  removePhoto: { ar: 'شيل الصورة', en: 'Remove photo' },
  summaryPh: {
    ar: 'اكتب نبذة قصيرة عنك وعن خبرتك (2-4 سطور)...',
    en: 'Write a short professional summary (2-4 lines)...',
  },

  // Experience fields
  company: { ar: 'اسم الشركة', en: 'Company' },
  startDate: { ar: 'من', en: 'From' },
  endDate: { ar: 'إلى', en: 'To' },
  current: { ar: 'شغال فيها حاليًا', en: 'I currently work here' },
  description: { ar: 'الوصف', en: 'Description' },
  descriptionHint: {
    ar: 'كل سطر هيظهر كنقطة منفصلة في السيرة',
    en: 'Each line becomes a separate bullet point',
  },

  // Education fields
  degree: { ar: 'الدرجة العلمية / التخصص', en: 'Degree / Major' },
  school: { ar: 'الجامعة / المعهد', en: 'University / Institute' },

  // Skills fields
  skillName: { ar: 'المهارة', en: 'Skill' },
  skillLevel: { ar: 'المستوى', en: 'Level' },
  noLevel: { ar: 'بدون تقييم', en: 'No rating' },

  // Language fields
  langName: { ar: 'اللغة', en: 'Language' },
  langLevel: { ar: 'المستوى (مثال: بطلاقة)', en: 'Level (e.g. Fluent)' },

  // Certification fields
  certName: { ar: 'اسم الشهادة', en: 'Certificate name' },
  certIssuer: { ar: 'الجهة المانحة', en: 'Issuer' },
  certDate: { ar: 'التاريخ', en: 'Date' },

  // Project fields
  projName: { ar: 'اسم المشروع', en: 'Project name' },
  projLink: { ar: 'اللينك', en: 'Link' },

  // Generic list actions
  add: { ar: 'إضافة', en: 'Add' },
  delete: { ar: 'حذف', en: 'Delete' },
  moveUp: { ar: 'فوق', en: 'Up' },
  moveDown: { ar: 'تحت', en: 'Down' },
  untitled: { ar: '(بدون عنوان)', en: '(untitled)' },

  // Toolbar
  template: { ar: 'القالب', en: 'Template' },
  tplModern: { ar: 'عصري', en: 'Modern' },
  tplClassic: { ar: 'كلاسيك (ATS)', en: 'Classic (ATS)' },
  tplMinimal: { ar: 'بسيط', en: 'Minimal' },
  accentColor: { ar: 'اللون', en: 'Color' },
  cvLanguage: { ar: 'لغة السيرة', en: 'CV language' },
  cvArabic: { ar: 'عربي', en: 'Arabic' },
  cvEnglish: { ar: 'إنجليزي', en: 'English' },
  fontSize: { ar: 'حجم الخط', en: 'Font size' },
  showPhoto: { ar: 'إظهار الصورة', en: 'Show photo' },
  atsHint: {
    ar: 'قالب كلاسيك مناسب لأنظمة التوظيف الأوتوماتيكية (ATS)',
    en: 'Classic template is ATS-friendly',
  },

  // Section ordering
  sectionOrderLabel: { ar: 'ترتيب الأقسام (اسحب وأفلت):', en: 'Section order (drag & drop):' },

  // Page break indicator
  page: { ar: 'صفحة', en: 'Page' },

  // Profiles
  profilesTitle: { ar: 'السير المحفوظة', en: 'Saved CVs' },
  newProfile: { ar: 'سيرة جديدة', en: 'New CV' },
  duplicateProfile: { ar: 'نسخ السيرة الحالية', en: 'Duplicate current CV' },
  renameProfile: { ar: 'إعادة تسمية', en: 'Rename' },
  deleteProfile: { ar: 'حذف السيرة', en: 'Delete CV' },
  profileNamePrompt: { ar: 'اسم السيرة:', en: 'CV name:' },
  confirmDeleteProfile: {
    ar: 'هتتمسح السيرة دي نهائيًا بكل بياناتها — متأكد؟',
    en: 'This CV and all its data will be permanently deleted — are you sure?',
  },
  cannotDeleteLast: {
    ar: 'لازم تفضل سيرة واحدة على الأقل',
    en: 'At least one CV must remain',
  },
  copySuffix: { ar: '(نسخة)', en: '(copy)' },

  // Export
  downloadPdf: { ar: 'تنزيل PDF', en: 'Download PDF' },
  downloadDocx: { ar: 'تنزيل Word', en: 'Download Word' },
  downloadJpg: { ar: 'تنزيل JPG', en: 'Download JPG' },
  exporting: { ar: 'جاري التجهيز...', en: 'Preparing...' },
  exportError: {
    ar: 'فشل التصدير — اتأكد إن السيرفر شغال وحاول تاني',
    en: 'Export failed — make sure the server is running and try again',
  },
  exportDone: { ar: 'تم التنزيل بنجاح', en: 'Downloaded successfully' },
};

@Injectable({ providedIn: 'root' })
export class I18nService {
  readonly lang = signal<UiLang>(this.loadLang());
  readonly dir = computed(() => (this.lang() === 'ar' ? 'rtl' : 'ltr'));

  private loadLang(): UiLang {
    try {
      const saved = localStorage.getItem(LANG_KEY);
      return saved === 'en' ? 'en' : 'ar';
    } catch {
      return 'ar';
    }
  }

  toggle(): void {
    this.lang.update((l) => (l === 'ar' ? 'en' : 'ar'));
    try {
      localStorage.setItem(LANG_KEY, this.lang());
    } catch {
      /* ignore */
    }
  }

  t(key: string): string {
    const entry = DICT[key];
    if (!entry) return key;
    return entry[this.lang()];
  }
}
