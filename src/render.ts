import type {
  AwardEntry,
  CertificationEntry,
  EducationEntry,
  ExperienceEntry,
  LanguageEntry,
  Locale,
  OpenSourceEntry,
  PublicationEntry,
  ProjectEntry,
  Resume,
  ResumeLink,
  ResumeProfile,
  SkillGroup,
  SpeechEntry,
  ThemeName,
} from "./types.js";
import { themeStyles } from "./styles.js";
import { renderEmailLogo, renderLinkLogo } from "./link-logos.js";
import { isGoogleAnalyticsId } from "./types.js";

interface ResumeCopy {
  skipToContent: string;
  profile: string;
  contact: string;
  summary: string;
  experience: string;
  projects: string;
  skills: string;
  education: string;
  certifications: string;
  awards: string;
  languages: string;
  openSource: string;
  publications: string;
  speech: string;
  present: string;
  employed: string;
  periodSeparator: string;
  technologies: string;
  projectLinks: string;
}

const copyByLocale: Record<Locale, ResumeCopy> = {
  ko: {
    skipToContent: "본문 바로가기",
    profile: "프로필과 연락처",
    contact: "연락처",
    summary: "소개",
    experience: "경력",
    projects: "프로젝트",
    skills: "기술",
    education: "학력",
    certifications: "자격증",
    awards: "수상",
    languages: "언어",
    openSource: "오픈소스",
    publications: "글",
    speech: "발표",
    present: "현재",
    employed: "재직 중",
    periodSeparator: " – ",
    technologies: "기술 목록",
    projectLinks: "프로젝트 링크",
  },
  en: {
    skipToContent: "Skip to content",
    profile: "Profile and contact information",
    contact: "Contact",
    summary: "Profile",
    experience: "Experience",
    projects: "Projects",
    skills: "Skills",
    education: "Education",
    certifications: "Certifications",
    awards: "Awards",
    languages: "Languages",
    openSource: "Open source",
    publications: "Publications",
    speech: "Talks",
    present: "Present",
    employed: "Present",
    periodSeparator: " – ",
    technologies: "Technologies",
    projectLinks: "Project links",
  },
};

export function renderResume(resume: Resume): string {
  const copy = copyByLocale[resume.locale];
  const title = getPageTitle(resume);
  const description = getPageDescription(resume);
  const isExecutive = resume.theme === "executive";
  const profile = renderProfile(resume.profile, copy, isExecutive);
  const mainContent = renderMainContent(resume, copy);
  const layoutClass = getLayoutClass(resume.theme);
  const layout = `<div class="resume-layout ${layoutClass}">${profile}<main id="main" class="resume-main">${mainContent}</main></div>`;
  const analytics = renderGoogleAnalytics(resume.google_analytics);

  return `<!doctype html>
<html lang="${escapeHtml(resume.locale)}">
  <head>
${analytics}    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="description" content="${escapeHtml(description)}">
    <meta name="color-scheme" content="${getColorScheme(resume.theme)}">
    <title>${escapeHtml(title)}</title>
    <link rel="stylesheet" href="./styles.css">
  </head>
  <body>
    <a class="skip-link" href="#main">${escapeHtml(copy.skipToContent)}</a>
    <div class="resume" data-theme="${resume.theme}">${layout}<footer class="resume-footer" lang="en">This page was generated with the ${escapeHtml(resume.theme)} theme. View the code at <a href="https://github.com/youngjinmo/resume-builder">github.com/youngjinmo/resume-builder</a>.</footer></div>
  </body>
</html>`;
}

function renderGoogleAnalytics(id: string | undefined): string {
  if (id === undefined || id === "") {
    return "";
  }
  if (!isGoogleAnalyticsId(id)) {
    throw new Error("google_analytics: GA4 측정 ID 형식이어야 합니다.");
  }
  return `    <script async src="https://www.googletagmanager.com/gtag/js?id=${id}"></script>
    <script>
      window.dataLayer = window.dataLayer || [];
      function gtag() { dataLayer.push(arguments); }
      gtag('js', new Date());
      gtag('config', '${id}');
    </script>
`;
}

export { themeStyles };

function getLayoutClass(theme: ThemeName): string {
  return `resume-layout--${theme}`;
}

function getColorScheme(theme: ThemeName): string {
  if (theme === "ledger") {
    return "dark";
  }
  return "light";
}

function getPageTitle(resume: Resume): string {
  if (resume.meta?.title) {
    return resume.meta.title;
  }
  return `${resume.profile.name} | ${resume.profile.headline}`;
}

function getPageDescription(resume: Resume): string {
  if (resume.meta?.description) {
    return resume.meta.description;
  }
  return `${resume.profile.name} — ${resume.profile.headline}`;
}

function renderProfile(
  profile: ResumeProfile,
  copy: ResumeCopy,
  isExecutive: boolean,
): string {
  const profileClass = getProfileClass(isExecutive);
  const photo = renderPhoto(profile);
  let photoClass = "";
  if (photo.length > 0) {
    photoClass = " profile-header--with-photo";
  }
  const contacts = renderContact(profile, copy);
  let wrapperTag = "header";
  let accessibleName = "";
  if (isExecutive) {
    wrapperTag = "aside";
    accessibleName = ` aria-label="${escapeHtml(copy.profile)}"`;
  }

  return `<${wrapperTag} class="profile-header ${profileClass}${photoClass}"${accessibleName}>
    ${photo}
    <div class="profile-identity">
      <p class="profile-eyebrow">${escapeHtml(profile.headline)}</p>
      <h1>${escapeHtml(profile.name)}</h1>
      ${renderProfileLocation(profile.location)}
    </div>
    ${contacts}
  </${wrapperTag}>`;
}

function getProfileClass(isExecutive: boolean): string {
  if (isExecutive) {
    return "profile-header--sidebar";
  }
  return "";
}

function renderPhoto(profile: ResumeProfile): string {
  if (profile.image !== undefined) {
    if (profile.image.visibility === "n") {
      return "";
    }
    return `<img class="profile-photo" src="${escapeHtml(profile.image.url)}" alt="${escapeHtml(profile.name)}">`;
  }
  if (!profile.photo) {
    return "";
  }
  const encodedPath = profile.photo.split("/").map(encodeURIComponent).join("/");
  return `<img class="profile-photo" src="${escapeHtml(encodedPath)}" alt="${escapeHtml(profile.name)}">`;
}

function renderProfileLocation(location: string | undefined): string {
  if (!location) {
    return "";
  }
  return `<p class="profile-location">${escapeHtml(location)}</p>`;
}

function renderContact(profile: ResumeProfile, copy: ResumeCopy): string {
  const items: string[] = [];

  if (profile.email) {
    items.push(renderEmail(profile.email));
  }
  if (profile.links) {
    items.push(...profile.links.map(renderProfileLink));
  }
  if (items.length === 0) {
    return "";
  }

  return `<nav class="contact-list" aria-label="${escapeHtml(copy.contact)}">${items.join("")}</nav>`;
}

function renderEmail(email: string): string {
  const safeEmail = isValidEmail(email);
  const content = `${renderEmailLogo()}${escapeHtml(email)}`;
  if (safeEmail) {
    return `<a class="contact-link" href="mailto:${escapeHtml(email)}">${content}</a>`;
  }
  return `<span class="contact-text">${content}</span>`;
}

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function renderProfileLink(link: ResumeLink): string {
  return renderLink(link.label, link.url, "contact-link", true);
}

function renderMainContent(resume: Resume, copy: ResumeCopy): string {
  const sections: Record<string, () => string> = {
    summary: () => renderSummary(resume.summary, copy),
    experience: () => renderExperience(resume.experience, copy, resume.locale),
    projects: () => renderProjects(resume.projects, copy, resume.locale),
    skills: () => renderSkills(resume.skills, copy, ""),
    education: () => renderEducation(resume.education, copy, resume.locale),
    certifications: () => renderCertifications(resume.certifications, copy, resume.locale),
    awards: () => renderAwards(resume.awards, copy, resume.locale),
    languages: () => renderLanguages(resume.languages, copy),
    openSource: () => renderOpenSource(resume.openSource, copy),
    publications: () => renderPublications(resume.publications, copy, resume.locale),
    speech: () => renderSpeech(resume.speech, copy, resume.locale),
  };
  return Object.keys(resume).map((key) => {
    if (!Object.hasOwn(sections, key)) return "";
    return sections[key]?.() ?? "";
  }).join("");
}

function renderSummary(summary: string | undefined, copy: ResumeCopy): string {
  if (!summary) {
    return "";
  }
  return renderSection(copy.summary, `<div class="summary-copy">${renderText(summary)}</div>`, "summary-section");
}

function renderExperience(
  entries: ExperienceEntry[] | undefined,
  copy: ResumeCopy,
  locale: Locale,
): string {
  if (entries === undefined) {
    return "";
  }
  if (entries.length === 0) {
    return "";
  }

  const content = entries.map((entry) => renderExperienceEntry(entry, copy, locale)).join("");
  return renderSection(copy.experience, `<div class="entry-list experience-list">${content}</div>`, "experience-section");
}

function renderExperienceEntry(entry: ExperienceEntry, copy: ResumeCopy, locale: Locale): string {
  const date = renderDateRange(entry.startDate, entry.endDate, locale, copy, copy.employed);
  const role = `<p class="entry-role">${escapeHtml(entry.role)}</p>`;
  const description = renderOptionalText(entry.description, "entry-description");
  const highlights = renderBullets(entry.highlights, "entry-highlights");
  const technologies = renderTags(entry.technologies, "technology-list", copy);

  return `<article class="entry-card entry-card--experience">
    <div class="entry-heading">
      <div><h3>${escapeHtml(entry.company)}</h3>${role}</div>
      ${date}
    </div>
    ${description}${highlights}${technologies}
  </article>`;
}

function renderProjects(entries: ProjectEntry[] | undefined, copy: ResumeCopy, locale: Locale): string {
  if (entries === undefined) {
    return "";
  }
  if (entries.length === 0) {
    return "";
  }

  const content = entries.map((entry) => renderProjectEntry(entry, copy, locale)).join("");
  return renderSection(copy.projects, `<div class="entry-list projects-list">${content}</div>`, "projects-section");
}

function renderProjectEntry(entry: ProjectEntry, copy: ResumeCopy, locale: Locale): string {
  const date = renderDateRange(entry.startDate, entry.endDate, locale, copy);
  const role = renderOptionalText(entry.role, "entry-role");
  const description = renderOptionalText(entry.description, "entry-description");
  const highlights = renderBullets(entry.highlights, "entry-highlights");
  const technologies = renderTags(entry.technologies, "technology-list", copy);
  const links = renderResourceLinks(entry.links, "entry-links", copy);

  return `<article class="entry-card entry-card--project">
    <div class="entry-heading"><h3>${escapeHtml(entry.name)}</h3>${date}</div>
    ${role}${description}${highlights}${technologies}${links}
  </article>`;
}

function renderSkills(
  skills: SkillGroup[] | undefined,
  copy: ResumeCopy,
  className: string,
): string {
  if (skills === undefined) {
    return "";
  }
  if (skills.length === 0) {
    return "";
  }

  const groups = skills.map(renderSkillGroup).join("");
  return renderSection(copy.skills, `<div class="skill-groups">${groups}</div>`, className);
}

function renderSkillGroup(group: SkillGroup): string {
  const items = group.items.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
  return `<div class="skill-group"><h3>${escapeHtml(group.category)}</h3><ul class="skill-list">${items}</ul></div>`;
}

function renderEducation(entries: EducationEntry[] | undefined, copy: ResumeCopy, locale: Locale): string {
  if (entries === undefined) {
    return "";
  }
  if (entries.length === 0) {
    return "";
  }

  const content = entries.map((entry) => renderEducationEntry(entry, copy, locale)).join("");
  return renderSection(copy.education, `<div class="entry-list">${content}</div>`, "education-section");
}

function renderEducationEntry(entry: EducationEntry, copy: ResumeCopy, locale: Locale): string {
  const date = renderDateRange(entry.startDate, entry.endDate, locale, copy);
  const qualification = joinPresentValues([entry.degree, entry.field], " · ");
  const details = renderOptionalText(qualification, "entry-role");

  return `<article class="entry-card entry-card--education">
    <div class="entry-heading"><h3>${escapeHtml(entry.institution)}</h3>${date}</div>
    ${details}
  </article>`;
}

function renderCertifications(
  entries: CertificationEntry[] | undefined,
  copy: ResumeCopy,
  locale: Locale,
): string {
  if (entries === undefined) {
    return "";
  }
  if (entries.length === 0) {
    return "";
  }

  const content = entries.map((entry) => renderCertificationEntry(entry, locale)).join("");
  return renderSection(copy.certifications, `<div class="entry-list">${content}</div>`, "certifications-section");
}

function renderCertificationEntry(entry: CertificationEntry, locale: Locale): string {
  const title = renderOptionalResourceTitle(entry.name, entry.url);
  const issuer = renderOptionalText(entry.issuer, "entry-role");
  const date = renderSingleDate(entry.date, locale);

  return `<article class="entry-card entry-card--certification"><div class="entry-heading"><h3>${title}</h3>${date}</div>${issuer}</article>`;
}

function renderAwards(entries: AwardEntry[] | undefined, copy: ResumeCopy, locale: Locale): string {
  if (entries === undefined) {
    return "";
  }
  if (entries.length === 0) {
    return "";
  }

  const content = entries.map((entry) => renderAwardEntry(entry, locale)).join("");
  return renderSection(copy.awards, `<div class="entry-list">${content}</div>`, "awards-section");
}

function renderAwardEntry(entry: AwardEntry, locale: Locale): string {
  const issuer = renderOptionalText(entry.issuer, "entry-role");
  const date = renderSingleDate(entry.date, locale);
  const description = renderOptionalText(entry.description, "entry-description");

  return `<article class="entry-card entry-card--award"><div class="entry-heading"><h3>${escapeHtml(entry.name)}</h3>${date}</div>${issuer}${description}</article>`;
}

function renderLanguages(entries: LanguageEntry[] | undefined, copy: ResumeCopy): string {
  if (entries === undefined) {
    return "";
  }
  if (entries.length === 0) {
    return "";
  }

  const content = entries.map(renderLanguageEntry).join("");
  return renderSection(copy.languages, `<ul class="language-list">${content}</ul>`, "languages-section");
}

function renderLanguageEntry(entry: LanguageEntry): string {
  const level = renderOptionalText(entry.level, "language-level");
  return `<li class="language-entry"><span>${escapeHtml(entry.name)}</span>${level}</li>`;
}

function renderOpenSource(entries: OpenSourceEntry[] | undefined, copy: ResumeCopy): string {
  if (entries === undefined) {
    return "";
  }
  if (entries.length === 0) {
    return "";
  }

  const content = entries.map(renderOpenSourceEntry).join("");
  return renderSection(copy.openSource, `<div class="entry-list">${content}</div>`, "opensource-section");
}

function renderOpenSourceEntry(entry: OpenSourceEntry): string {
  const title = renderOptionalResourceTitle(entry.name, entry.url);
  const description = renderOptionalText(entry.description, "entry-description");
  return `<article class="entry-card entry-card--opensource"><h3>${title}</h3>${description}</article>`;
}

function renderPublications(entries: PublicationEntry[] | undefined, copy: ResumeCopy, locale: Locale): string {
  if (entries === undefined) {
    return "";
  }
  if (entries.length === 0) {
    return "";
  }

  const content = entries.map((entry) => renderPublicationEntry(entry, locale)).join("");
  return renderSection(copy.publications, `<div class="entry-list">${content}</div>`, "publications-section");
}

function renderPublicationEntry(entry: PublicationEntry, locale: Locale): string {
  return renderDatedResource(entry.title, entry.url, entry.description, entry.date, locale, "publication");
}

function renderSpeech(entries: SpeechEntry[] | undefined, copy: ResumeCopy, locale: Locale): string {
  if (entries === undefined) {
    return "";
  }
  if (entries.length === 0) {
    return "";
  }

  const content = entries.map((entry) => renderSpeechEntry(entry, locale)).join("");
  return renderSection(copy.speech, `<div class="entry-list">${content}</div>`, "talks-section");
}

function renderSpeechEntry(entry: SpeechEntry, locale: Locale): string {
  return renderDatedResource(entry.title, entry.url, entry.description, entry.date, locale, "talk");
}

function renderDatedResource(
  title: string,
  url: string | undefined,
  description: string | undefined,
  date: string | undefined,
  locale: Locale,
  kind: string,
): string {
  const safeTitle = renderOptionalResourceTitle(title, url);
  const dateMarkup = renderSingleDate(date, locale);
  const descriptionMarkup = renderOptionalText(description, "entry-description");

  return `<article class="entry-card entry-card--${kind}"><div class="entry-heading"><h3>${safeTitle}</h3>${dateMarkup}</div>${descriptionMarkup}</article>`;
}

function renderSection(title: string, content: string, className: string): string {
  let sectionClass = "";
  if (className.length > 0) {
    sectionClass = ` ${className}`;
  }
  return `<section class="resume-section${sectionClass}" aria-labelledby="${sectionId(title)}">
    <h2 id="${sectionId(title)}">${escapeHtml(title)}</h2>
    ${content}
  </section>`;
}

function sectionId(title: string): string {
  const normalized = title.toLowerCase().replace(/[^a-z0-9가-힣]+/g, "-").replace(/^-|-$/g, "");
  return `section-${normalized}`;
}

function renderText(text: string): string {
  return escapeHtml(text).replace(/\r?\n/g, "<br>");
}

function renderOptionalText(value: string | undefined, className: string): string {
  if (!value) {
    return "";
  }
  return `<p class="${className}">${renderText(value)}</p>`;
}

function renderBullets(items: string[] | undefined, className: string): string {
  if (items === undefined) {
    return "";
  }
  if (items.length === 0) {
    return "";
  }
  const content = items.map((item) => `<li>${renderText(item)}</li>`).join("");
  return `<ul class="${className}">${content}</ul>`;
}

function renderTags(items: string[] | undefined, className: string, copy: ResumeCopy): string {
  if (items === undefined) {
    return "";
  }
  if (items.length === 0) {
    return "";
  }
  const content = items.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
  return `<ul class="${className}" aria-label="${escapeHtml(copy.technologies)}">${content}</ul>`;
}

function renderResourceLinks(links: ResumeLink[] | undefined, className: string, copy: ResumeCopy): string {
  if (links === undefined) {
    return "";
  }
  if (links.length === 0) {
    return "";
  }
  const content = links.map((link) => renderLink(link.label, link.url, "resource-link", true)).join("");
  return `<nav class="${className}" aria-label="${escapeHtml(copy.projectLinks)}">${content}</nav>`;
}

function renderOptionalResourceTitle(title: string, url: string | undefined): string {
  if (!url) {
    return escapeHtml(title);
  }
  return renderLink(title, url, "resource-title");
}

function renderLink(label: string, url: string, className: string, showLogo = false): string {
  const safeUrl = getSafeUrl(url);
  if (!safeUrl) {
    return `<span class="${className}">${escapeHtml(label)}</span>`;
  }
  let logo = "";
  if (showLogo) {
    logo = renderLinkLogo(label);
  }
  return `<a class="${className}" href="${escapeHtml(safeUrl)}">${logo}${escapeHtml(label)}</a>`;
}

function getSafeUrl(value: string): string | undefined {
  try {
    const url = new URL(value);
    if (isAllowedProtocol(url.protocol)) {
      return value;
    }
  } catch {
    return undefined;
  }
  return undefined;
}

function isAllowedProtocol(protocol: string): boolean {
  if (protocol === "http:") {
    return true;
  }
  if (protocol === "https:") {
    return true;
  }
  return protocol === "mailto:";
}

function renderDateRange(
  startDate: string | undefined,
  endDate: string | undefined,
  locale: Locale,
  copy: ResumeCopy,
  ongoingLabel: string = copy.present,
): string {
  const start = formatDate(startDate, locale);
  const end = formatDate(endDate, locale);
  if (start.length === 0) {
    return renderDate(end, endDate);
  }
  if (end.length === 0) {
    return `<p class="entry-date"><time datetime="${escapeHtml(startDate ?? "")}">${escapeHtml(start)}</time>${copy.periodSeparator}${escapeHtml(ongoingLabel)}</p>`;
  }
  return `<p class="entry-date"><time datetime="${escapeHtml(startDate ?? "")}">${escapeHtml(start)}</time>${copy.periodSeparator}<time datetime="${escapeHtml(endDate ?? "")}">${escapeHtml(end)}</time></p>`;
}

function renderSingleDate(date: string | undefined, locale: Locale): string {
  const formattedDate = formatDate(date, locale);
  return renderDate(formattedDate, date);
}

function renderDate(formattedDate: string, date: string | undefined): string {
  if (formattedDate.length === 0) {
    return "";
  }
  return `<p class="entry-date"><time datetime="${escapeHtml(date ?? "")}">${escapeHtml(formattedDate)}</time></p>`;
}

function formatDate(date: string | undefined, locale: Locale): string {
  if (!date) {
    return "";
  }
  if (/^\d{4}$/.test(date)) {
    return date;
  }
  if (locale === "ko") {
    return date.replace("-", ".");
  }
  const parsedDate = new Date(`${date}-01T00:00:00.000Z`);
  if (Number.isNaN(parsedDate.valueOf())) {
    return date;
  }
  return new Intl.DateTimeFormat("en", { year: "numeric", month: "short", timeZone: "UTC" }).format(parsedDate);
}

function joinPresentValues(values: Array<string | undefined>, separator: string): string {
  const presentValues = values.filter((value): value is string => Boolean(value));
  return presentValues.join(separator);
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    if (entities[character] === undefined) {
      return character;
    }
    return entities[character];
  });
}
