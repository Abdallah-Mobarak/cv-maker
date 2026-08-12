export type TemplateId = 'modern' | 'classic' | 'minimal';
export type CvDirection = 'rtl' | 'ltr';

export interface PersonalInfo {
  fullName: string;
  jobTitle: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  linkedin: string;
  github: string;
  /** Base64 data URL, resized client-side before storing. */
  photo: string;
  summary: string;
}

export interface ExperienceItem {
  id: string;
  jobTitle: string;
  company: string;
  location: string;
  start: string;
  end: string;
  current: boolean;
  description: string;
}

export interface EducationItem {
  id: string;
  degree: string;
  school: string;
  location: string;
  start: string;
  end: string;
  description: string;
}

export interface SkillItem {
  id: string;
  name: string;
  /** 0 = don't show a meter, 1..5 = filled dots. */
  level: number;
}

export interface LanguageItem {
  id: string;
  name: string;
  level: string;
}

export interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  date: string;
}

export interface ProjectItem {
  id: string;
  name: string;
  link: string;
  description: string;
}

export interface CvData {
  personal: PersonalInfo;
  experience: ExperienceItem[];
  education: EducationItem[];
  skills: SkillItem[];
  languages: LanguageItem[];
  certifications: CertificationItem[];
  projects: ProjectItem[];
}

export type SectionKey =
  | 'summary'
  | 'experience'
  | 'education'
  | 'skills'
  | 'languages'
  | 'certifications'
  | 'projects';

export const DEFAULT_SECTION_ORDER: SectionKey[] = [
  'summary',
  'experience',
  'education',
  'skills',
  'languages',
  'certifications',
  'projects',
];

export interface CvSettings {
  template: TemplateId;
  accentColor: string;
  direction: CvDirection;
  fontScale: number;
  showPhoto: boolean;
  /** Render order of CV sections (drag & drop in the builder). */
  sectionOrder: SectionKey[];
}

export interface CvProfile {
  id: string;
  name: string;
  updatedAt: string;
  data: CvData;
  settings: CvSettings;
}

export interface PrintPayload {
  data: CvData;
  settings: CvSettings;
}

export type ListSectionKey =
  | 'experience'
  | 'education'
  | 'skills'
  | 'languages'
  | 'certifications'
  | 'projects';

export function emptyPersonal(): PersonalInfo {
  return {
    fullName: '',
    jobTitle: '',
    email: '',
    phone: '',
    location: '',
    website: '',
    linkedin: '',
    github: '',
    photo: '',
    summary: '',
  };
}

export function emptyCvData(): CvData {
  return {
    personal: emptyPersonal(),
    experience: [],
    education: [],
    skills: [],
    languages: [],
    certifications: [],
    projects: [],
  };
}

export function defaultSettings(): CvSettings {
  return {
    template: 'modern',
    accentColor: '#2563eb',
    direction: 'rtl',
    fontScale: 1,
    showPhoto: true,
    sectionOrder: [...DEFAULT_SECTION_ORDER],
  };
}

let idCounter = 0;
export function newId(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return 'id-' + Date.now() + '-' + ++idCounter;
}

export function newListItem(section: ListSectionKey): CvData[ListSectionKey][number] {
  const id = newId();
  switch (section) {
    case 'experience':
      return {
        id,
        jobTitle: '',
        company: '',
        location: '',
        start: '',
        end: '',
        current: false,
        description: '',
      };
    case 'education':
      return { id, degree: '', school: '', location: '', start: '', end: '', description: '' };
    case 'skills':
      return { id, name: '', level: 0 };
    case 'languages':
      return { id, name: '', level: '' };
    case 'certifications':
      return { id, name: '', issuer: '', date: '' };
    case 'projects':
      return { id, name: '', link: '', description: '' };
  }
}
