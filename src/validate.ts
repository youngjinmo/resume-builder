import { isGoogleAnalyticsId, themeNames } from './types.js';
import type {
  AwardEntry,
  CertificationEntry,
  EducationEntry,
  ExperienceEntry,
  LanguageEntry,
  Locale,
  OpenSourceEntry,
  ProjectEntry,
  PublicationEntry,
  Resume,
  ResumeLink,
  ResumeMeta,
  ResumeProfile,
  SkillGroup,
  SpeechEntry,
  ThemeName,
} from './types.js';

type InputRecord = Record<string, unknown>;

export class ResumeValidationError extends Error {
  constructor(public readonly field: string, message: string) {
    super(`${field}: ${message}`);
  }
}

function fail(field: string, message: string): never {
  throw new ResumeValidationError(field, message);
}

function isRecord(value: unknown): value is InputRecord {
  if (value === null) {
    return false;
  }
  if (Array.isArray(value)) {
    return false;
  }
  return typeof value === 'object';
}

function readRecord(value: unknown, field: string): InputRecord {
  if (!isRecord(value)) {
    fail(field, '객체여야 합니다.');
  }
  return value;
}

function readOptionalRecord(
  record: InputRecord,
  key: string,
  field: string,
): InputRecord | undefined {
  const value = record[key];
  if (value === undefined) {
    return undefined;
  }
  return readRecord(value, field);
}

function readRequiredString(record: InputRecord, key: string, field: string): string {
  const value = record[key];
  if (typeof value !== 'string') {
    fail(field, '문자열이어야 합니다.');
  }
  if (value.trim().length === 0) {
    fail(field, '비어 있을 수 없습니다.');
  }
  return value;
}

function readOptionalString(
  record: InputRecord,
  key: string,
  field: string,
): string | undefined {
  const value = record[key];
  if (value === undefined) {
    return undefined;
  }
  if (typeof value !== 'string') {
    fail(field, '문자열이어야 합니다.');
  }
  return value;
}

function readStringArray(value: unknown, field: string): string[] {
  if (!Array.isArray(value)) {
    fail(field, '문자열 배열이어야 합니다.');
  }
  const items: string[] = [];
  for (const [index, item] of value.entries()) {
    if (typeof item !== 'string') {
      fail(`${field}[${index}]`, '문자열이어야 합니다.');
    }
    items.push(item);
  }
  return items;
}

function readOptionalStringArray(
  record: InputRecord,
  key: string,
  field: string,
): string[] | undefined {
  const value = record[key];
  if (value === undefined) {
    return undefined;
  }
  return readStringArray(value, field);
}

function readOptionalArray<T>(
  record: InputRecord,
  key: string,
  field: string,
  readItem: (value: unknown, itemField: string) => T,
): T[] | undefined {
  const value = record[key];
  if (value === undefined) {
    return undefined;
  }
  if (!Array.isArray(value)) {
    fail(field, '배열이어야 합니다.');
  }
  return value.map((item, index) => readItem(item, `${field}[${index}]`));
}

function addOptionalField(target: object, key: string, value: unknown): void {
  if (value === undefined) {
    return;
  }
  Object.assign(target, { [key]: value });
}

function parseTheme(value: unknown): ThemeName {
  const theme = themeNames.find((name) => name === value);
  if (theme !== undefined) {
    return theme;
  }
  fail('theme', `${themeNames.join(', ')} 중 하나여야 합니다.`);
}

function parseLocale(value: unknown): Locale {
  if (value === 'ko') {
    return value;
  }
  if (value === 'en') {
    return value;
  }
  fail('locale', 'ko 또는 en이어야 합니다.');
}

function validateYearMonth(value: string, field: string): string {
  const match = /^\d{4}-(\d{2})$/.exec(value);
  if (match === null) {
    fail(field, 'YYYY-MM 형식이어야 합니다.');
  }
  const monthValue = match[1];
  if (monthValue === undefined) {
    fail(field, 'YYYY-MM 형식이어야 합니다.');
  }
  const month = Number(monthValue);
  if (month < 1 || month > 12) {
    fail(field, '월은 01부터 12까지여야 합니다.');
  }
  return value;
}

function readOptionalDate(
  record: InputRecord,
  key: string,
  field: string,
): string | undefined {
  const value = readOptionalString(record, key, field);
  if (value === undefined) {
    return undefined;
  }
  return validateYearMonth(value, field);
}

function readRequiredDate(record: InputRecord, key: string, field: string): string {
  return validateYearMonth(readRequiredString(record, key, field), field);
}

function validateUrl(value: string, field: string): string {
  let parsed: URL;
  try {
    parsed = new URL(value);
  } catch {
    fail(field, '유효한 URL이어야 합니다.');
  }

  if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
    if (parsed.hostname.length === 0) {
      fail(field, '호스트 이름이 있는 HTTP 또는 HTTPS URL이어야 합니다.');
    }
    return value;
  }
  if (parsed.protocol === 'mailto:') {
    if (parsed.pathname.length === 0 || parsed.pathname.includes('@') === false) {
      fail(field, '받는 주소가 있는 mailto URL이어야 합니다.');
    }
    return value;
  }
  fail(field, 'HTTP, HTTPS 또는 mailto URL이어야 합니다.');
}

function readOptionalUrl(
  record: InputRecord,
  key: string,
  field: string,
): string | undefined {
  const value = readOptionalString(record, key, field);
  if (value === undefined) {
    return undefined;
  }
  return validateUrl(value, field);
}

function readLink(value: unknown, field: string): ResumeLink {
  const record = readRecord(value, field);
  return {
    label: readRequiredString(record, 'label', `${field}.label`),
    url: validateUrl(
      readRequiredString(record, 'url', `${field}.url`),
      `${field}.url`,
    ),
  };
}

function readLinks(record: InputRecord, key: string, field: string): ResumeLink[] | undefined {
  return readOptionalArray(record, key, field, readLink);
}

function readMeta(value: unknown): ResumeMeta {
  const record = readRecord(value, 'meta');
  const meta: ResumeMeta = {};
  addOptionalField(meta, 'title', readOptionalString(record, 'title', 'meta.title'));
  addOptionalField(
    meta,
    'description',
    readOptionalString(record, 'description', 'meta.description'),
  );
  return meta;
}

function readProfile(value: unknown): ResumeProfile {
  const record = readRecord(value, 'profile');
  const profile: ResumeProfile = {
    name: readRequiredString(record, 'name', 'profile.name'),
    headline: readRequiredString(record, 'headline', 'profile.headline'),
  };
  addOptionalField(profile, 'email', readOptionalString(record, 'email', 'profile.email'));
  addOptionalField(
    profile,
    'location',
    readOptionalString(record, 'location', 'profile.location'),
  );
  addOptionalField(profile, 'photo', readOptionalString(record, 'photo', 'profile.photo'));
  const image = readOptionalRecord(record, 'image', 'profile.image');
  if (image !== undefined) {
    const url = readRequiredString(image, 'url', 'profile.image.url');
    let parsed: URL;
    try {
      parsed = new URL(url);
    } catch {
      fail('profile.image.url', '유효한 HTTP 또는 HTTPS URL이어야 합니다.');
    }
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      fail('profile.image.url', 'HTTP 또는 HTTPS URL이어야 합니다.');
    }
    const visibility = readRequiredString(image, 'visibility', 'profile.image.visibility');
    if (visibility !== 'y' && visibility !== 'n') {
      fail('profile.image.visibility', 'y 또는 n이어야 합니다.');
    }
    profile.image = { url, visibility };
  }
  addOptionalField(profile, 'links', readLinks(record, 'links', 'profile.links'));
  return profile;
}

function readExperience(value: unknown, field: string): ExperienceEntry {
  const record = readRecord(value, field);
  const entry: ExperienceEntry = {
    company: readRequiredString(record, 'company', `${field}.company`),
    role: readRequiredString(record, 'role', `${field}.role`),
    startDate: readRequiredDate(record, 'startDate', `${field}.startDate`),
  };
  addOptionalField(entry, 'endDate', readOptionalDate(record, 'endDate', `${field}.endDate`));
  addOptionalField(
    entry,
    'description',
    readOptionalString(record, 'description', `${field}.description`),
  );
  addOptionalField(
    entry,
    'highlights',
    readOptionalStringArray(record, 'highlights', `${field}.highlights`),
  );
  addOptionalField(
    entry,
    'technologies',
    readOptionalStringArray(record, 'technologies', `${field}.technologies`),
  );
  return entry;
}

function readProject(value: unknown, field: string): ProjectEntry {
  const record = readRecord(value, field);
  const entry: ProjectEntry = {
    name: readRequiredString(record, 'name', `${field}.name`),
  };
  addOptionalField(entry, 'role', readOptionalString(record, 'role', `${field}.role`));
  addOptionalField(entry, 'startDate', readOptionalDate(record, 'startDate', `${field}.startDate`));
  addOptionalField(entry, 'endDate', readOptionalDate(record, 'endDate', `${field}.endDate`));
  addOptionalField(
    entry,
    'description',
    readOptionalString(record, 'description', `${field}.description`),
  );
  addOptionalField(
    entry,
    'highlights',
    readOptionalStringArray(record, 'highlights', `${field}.highlights`),
  );
  addOptionalField(
    entry,
    'technologies',
    readOptionalStringArray(record, 'technologies', `${field}.technologies`),
  );
  addOptionalField(entry, 'links', readLinks(record, 'links', `${field}.links`));
  return entry;
}

function readSkillGroup(value: unknown, field: string): SkillGroup {
  const record = readRecord(value, field);
  return {
    category: readRequiredString(record, 'category', `${field}.category`),
    items: readStringArray(record.items, `${field}.items`),
  };
}

function readEducation(value: unknown, field: string): EducationEntry {
  const record = readRecord(value, field);
  const entry: EducationEntry = {
    institution: readRequiredString(record, 'institution', `${field}.institution`),
  };
  addOptionalField(entry, 'degree', readOptionalString(record, 'degree', `${field}.degree`));
  addOptionalField(entry, 'field', readOptionalString(record, 'field', `${field}.field`));
  addOptionalField(
    entry,
    'startDate',
    readOptionalDate(record, 'startDate', `${field}.startDate`),
  );
  addOptionalField(entry, 'endDate', readOptionalDate(record, 'endDate', `${field}.endDate`));
  return entry;
}

function readCertification(value: unknown, field: string): CertificationEntry {
  const record = readRecord(value, field);
  const entry: CertificationEntry = {
    name: readRequiredString(record, 'name', `${field}.name`),
  };
  addOptionalField(entry, 'issuer', readOptionalString(record, 'issuer', `${field}.issuer`));
  addOptionalField(entry, 'date', readOptionalDate(record, 'date', `${field}.date`));
  addOptionalField(entry, 'url', readOptionalUrl(record, 'url', `${field}.url`));
  return entry;
}

function readAward(value: unknown, field: string): AwardEntry {
  const record = readRecord(value, field);
  const entry: AwardEntry = {
    name: readRequiredString(record, 'name', `${field}.name`),
  };
  addOptionalField(entry, 'issuer', readOptionalString(record, 'issuer', `${field}.issuer`));
  addOptionalField(entry, 'date', readOptionalDate(record, 'date', `${field}.date`));
  addOptionalField(
    entry,
    'description',
    readOptionalString(record, 'description', `${field}.description`),
  );
  return entry;
}

function readLanguage(value: unknown, field: string): LanguageEntry {
  const record = readRecord(value, field);
  const entry: LanguageEntry = {
    name: readRequiredString(record, 'name', `${field}.name`),
  };
  addOptionalField(entry, 'level', readOptionalString(record, 'level', `${field}.level`));
  return entry;
}

function readOpenSource(value: unknown, field: string): OpenSourceEntry {
  const record = readRecord(value, field);
  const entry: OpenSourceEntry = {
    name: readRequiredString(record, 'name', `${field}.name`),
  };
  addOptionalField(
    entry,
    'description',
    readOptionalString(record, 'description', `${field}.description`),
  );
  addOptionalField(entry, 'url', readOptionalUrl(record, 'url', `${field}.url`));
  return entry;
}

function readPublication(value: unknown, field: string): PublicationEntry {
  const record = readRecord(value, field);
  const entry: PublicationEntry = {
    title: readRequiredString(record, 'title', `${field}.title`),
  };
  addOptionalField(entry, 'date', readOptionalDate(record, 'date', `${field}.date`));
  addOptionalField(entry, 'url', readOptionalUrl(record, 'url', `${field}.url`));
  addOptionalField(
    entry,
    'description',
    readOptionalString(record, 'description', `${field}.description`),
  );
  return entry;
}

function readSpeech(value: unknown, field: string): SpeechEntry {
  const record = readRecord(value, field);
  const entry: SpeechEntry = {
    title: readRequiredString(record, 'title', `${field}.title`),
  };
  const date = readOptionalString(record, 'date', `${field}.date`);
  if (date !== undefined) {
    if (/^\d{4}$/.test(date)) {
      addOptionalField(entry, 'date', date);
    } else {
      if (!/^\d{4}-\d{2}$/.test(date)) {
        fail(`${field}.date`, 'YYYY 또는 YYYY-MM 형식이어야 합니다.');
      }
      addOptionalField(entry, 'date', validateYearMonth(date, `${field}.date`));
    }
  }
  addOptionalField(entry, 'url', readOptionalUrl(record, 'url', `${field}.url`));
  addOptionalField(
    entry,
    'description',
    readOptionalString(record, 'description', `${field}.description`),
  );
  return entry;
}

export function validateResume(input: unknown): Resume {
  const record = readRecord(input, 'resume');
  const theme = parseTheme(record.theme);
  let locale: Locale = 'ko';
  if (record.locale !== undefined) {
    locale = parseLocale(record.locale);
  }

  const profile = readProfile(record.profile);
  const resume: Resume = { theme, locale, profile };
  const analytics = readOptionalString(record, 'google_analytics', 'google_analytics')?.trim();
  if (analytics !== undefined && analytics !== '') {
    if (!isGoogleAnalyticsId(analytics)) {
      fail('google_analytics', 'GA4 측정 ID 형식이어야 합니다.');
    }
    resume.google_analytics = analytics;
  }
  const meta = record.meta;
  if (meta !== undefined) {
    addOptionalField(resume, 'meta', readMeta(meta));
  }
  addOptionalField(resume, 'summary', readOptionalString(record, 'summary', 'summary'));
  addOptionalField(
    resume,
    'experience',
    readOptionalArray(record, 'experience', 'experience', readExperience),
  );
  addOptionalField(
    resume,
    'projects',
    readOptionalArray(record, 'projects', 'projects', readProject),
  );
  addOptionalField(resume, 'skills', readOptionalArray(record, 'skills', 'skills', readSkillGroup));
  addOptionalField(
    resume,
    'education',
    readOptionalArray(record, 'education', 'education', readEducation),
  );
  addOptionalField(
    resume,
    'certifications',
    readOptionalArray(record, 'certifications', 'certifications', readCertification),
  );
  addOptionalField(resume, 'awards', readOptionalArray(record, 'awards', 'awards', readAward));
  addOptionalField(
    resume,
    'languages',
    readOptionalArray(record, 'languages', 'languages', readLanguage),
  );
  addOptionalField(
    resume,
    'openSource',
    readOptionalArray(record, 'openSource', 'openSource', readOpenSource),
  );
  addOptionalField(
    resume,
    'publications',
    readOptionalArray(record, 'publications', 'publications', readPublication),
  );
  addOptionalField(resume, 'speech', readOptionalArray(record, 'speech', 'speech', readSpeech));
  const ordered: Resume = { theme, locale, profile };
  if (resume.meta !== undefined) {
    ordered.meta = resume.meta;
  }
  for (const key of Object.keys(record)) {
    if (key === 'theme' || key === 'locale' || key === 'profile' || key === 'meta') continue;
    if (Object.hasOwn(resume, key)) {
      Object.assign(ordered, { [key]: resume[key as keyof Resume] });
    }
  }
  return ordered;
}
