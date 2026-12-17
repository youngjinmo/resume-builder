export const themeNames = ['minimal', 'executive', 'studio', 'editorial', 'prism', 'github', 'swiss', 'letterpress', 'ledger'] as const;

export type ThemeName = (typeof themeNames)[number];

export type Locale = 'ko' | 'en';

export interface ResumeMeta {
  title?: string;
  description?: string;
}

export interface ResumeLink {
  label: string;
  url: string;
}

export interface ResumeProfile {
  name: string;
  headline: string;
  email?: string;
  location?: string;
  image?: { url: string; visibility: 'y' | 'n' };
  photo?: string;
  links?: ResumeLink[];
}

export interface ExperienceEntry {
  company: string;
  role: string;
  startDate: string;
  endDate?: string;
  description?: string;
  highlights?: string[];
  technologies?: string[];
}

export interface ProjectEntry {
  name: string;
  role?: string;
  startDate?: string;
  endDate?: string;
  description?: string;
  highlights?: string[];
  technologies?: string[];
  links?: ResumeLink[];
}

export interface SkillGroup {
  category: string;
  items: string[];
}

export interface EducationEntry {
  institution: string;
  degree?: string;
  field?: string;
  startDate?: string;
  endDate?: string;
}

export interface CertificationEntry {
  name: string;
  issuer?: string;
  date?: string;
  url?: string;
}

export interface AwardEntry {
  name: string;
  issuer?: string;
  date?: string;
  description?: string;
}

export interface LanguageEntry {
  name: string;
  level?: string;
}

export interface OpenSourceEntry {
  name: string;
  description?: string;
  url?: string;
}

export interface PublicationEntry {
  title: string;
  date?: string;
  url?: string;
  description?: string;
}

export interface SpeechEntry {
  title: string;
  date?: string;
  url?: string;
  description?: string;
}

export interface Resume {
  theme: ThemeName;
  locale: Locale;
  google_analytics?: string;
  meta?: ResumeMeta;
  profile: ResumeProfile;
  summary?: string;
  experience?: ExperienceEntry[];
  projects?: ProjectEntry[];
  skills?: SkillGroup[];
  education?: EducationEntry[];
  certifications?: CertificationEntry[];
  awards?: AwardEntry[];
  languages?: LanguageEntry[];
  openSource?: OpenSourceEntry[];
  publications?: PublicationEntry[];
  speech?: SpeechEntry[];
}

export function isGoogleAnalyticsId(value: unknown): value is string {
  if (typeof value !== 'string') {
    return false;
  }
  return /^G-[A-Z0-9]+$/.test(value);
}
