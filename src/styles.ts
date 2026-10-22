import type { ThemeName } from "./types.js";

const sharedStyles = `
:root {
  color-scheme: light;
  font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  font-synthesis: none;
  text-rendering: optimizeLegibility;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  font-weight: 400;
  line-height: 1.6;
  color: #20242a;
  background: #f2f4f6;
}

*,
*::before,
*::after {
  box-sizing: border-box;
}

body {
  margin: 0;
  min-width: 320px;
  min-height: 100vh;
  font-size: 16px;
}

img {
  display: block;
  max-width: 100%;
}

a {
  color: inherit;
  text-decoration: underline;
  text-decoration-thickness: 1px;
  text-underline-offset: 0.2em;
  overflow-wrap: anywhere;
}

a:hover {
  text-decoration-thickness: 2px;
}

a:focus-visible,
.skip-link:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 3px;
  border-radius: 2px;
}

.skip-link {
  position: fixed;
  z-index: 10;
  top: 12px;
  left: 12px;
  padding: 10px 14px;
  color: #fff;
  background: #14243a;
  transform: translateY(-160%);
}

.skip-link:focus-visible {
  transform: translateY(0);
}

.resume {
  width: min(100%, 960px);
  min-height: 100vh;
  margin: 0 auto;
  overflow-wrap: anywhere;
}

.resume-layout {
  min-height: 100vh;
}

.profile-header {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 24px;
  min-width: 0;
}

.profile-photo {
  width: 112px;
  height: 112px;
  border-radius: 50%;
  object-fit: cover;
}

.profile-identity {
  min-width: 0;
}

.profile-eyebrow {
  margin: 0 0 4px;
  font-size: 14px;
  font-weight: 650;
  letter-spacing: 0.04em;
}

.profile-identity h1 {
  margin: 0;
  font-size: clamp(36px, 5vw, 44px);
  line-height: 1.15;
  letter-spacing: -0.04em;
  overflow-wrap: anywhere;
}

.profile-location {
  margin: 8px 0 0;
  color: #5d6570;
}

.contact-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 16px;
  min-width: 0;
}

.contact-link,
.contact-text {
  display: inline-block;
  font-size: 14px;
  overflow-wrap: anywhere;
}

.resume-main {
  min-width: 0;
}

.resume-section {
  margin-top: 48px;
  min-width: 0;
}

.resume-section > h2 {
  margin: 0 0 24px;
  font-size: 23px;
  line-height: 1.3;
  letter-spacing: -0.025em;
}

.entry-list {
  display: grid;
  gap: 24px;
  min-width: 0;
}

.entry-card {
  min-width: 0;
}

.entry-card h3,
.skill-group h3 {
  margin: 0;
  font-size: 17px;
  line-height: 1.45;
  overflow-wrap: anywhere;
}

.entry-heading {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px 20px;
  min-width: 0;
}

.entry-heading > div {
  min-width: 0;
}

.entry-date {
  flex: 0 0 auto;
  margin: 0;
  color: #5d6570;
  font-size: 14px;
  white-space: nowrap;
}

.entry-role {
  margin: 3px 0 0;
  color: #5d6570;
  font-size: 15px;
}

.entry-description {
  margin: 12px 0 0;
  white-space: normal;
}

.entry-highlights {
  display: grid;
  gap: 6px;
  margin: 12px 0 0;
  padding-left: 20px;
}

.entry-highlights li,
.skill-list li {
  padding-left: 2px;
}

.technology-list,
.skill-list {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  margin: 14px 0 0;
  padding: 0;
  list-style: none;
}

.technology-list li,
.skill-list li {
  max-width: 100%;
  padding: 3px 9px;
  border-radius: 999px;
  font-size: 13px;
  overflow-wrap: anywhere;
}

.entry-links {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 16px;
  margin-top: 14px;
}

.skill-groups {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px 28px;
}

.skill-list {
  margin-top: 8px;
}

.language-list {
  display: grid;
  gap: 8px;
  max-width: 560px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.language-entry {
  display: flex;
  justify-content: space-between;
  gap: 12px;
}

.language-level {
  margin: 0;
  color: #5d6570;
  text-align: right;
}

.summary-copy p {
  margin: 0;
  white-space: pre-line;
}

@media (max-width: 720px) {
  .profile-header {
    grid-template-columns: auto minmax(0, 1fr);
    gap: 18px;
  }

  .profile-header > .contact-list {
    grid-column: 1 / -1;
  }

  .profile-photo {
    width: 84px;
    height: 84px;
  }

  .entry-heading {
    align-items: flex-start;
    flex-direction: column;
    gap: 4px;
  }

  .entry-date {
    white-space: normal;
  }

  .skill-groups {
    grid-template-columns: minmax(0, 1fr);
    gap: 18px;
  }
}
`;

const minimalStyles = `
body {
  background: #f2f4f6;
}

.resume-layout--minimal {
  padding: 64px 32px 80px;
  color: #20242a;
  background: #fff;
}

.resume-layout--minimal .profile-header {
  padding-bottom: 36px;
  border-bottom: 1px solid #d9dde2;
}

.resume-layout--minimal .profile-eyebrow {
  color: #526071;
}

.resume-layout--minimal .resume-section > h2 {
  color: #20242a;
}

.resume-layout--minimal .entry-card + .entry-card {
  padding-top: 24px;
  border-top: 1px solid #e6e8eb;
}

.resume-layout--minimal .entry-list {
  gap: 0;
}

.resume-layout--minimal .technology-list li,
.resume-layout--minimal .skill-list li {
  color: #394453;
  background: #f1f3f5;
}

@media (max-width: 720px) {
  .resume-layout--minimal {
    padding: 40px 20px 56px;
  }

  .resume-layout--minimal .profile-header {
    padding-bottom: 28px;
  }
}
`;

const executiveStyles = `
body {
  background: #edf0f4;
}

.resume-layout--executive {
  display: grid;
  grid-template-columns: 280px minmax(0, 1fr);
  background: #fff;
}

.resume-layout--executive .profile-header--sidebar {
  display: flex;
  align-items: flex-start;
  flex-direction: column;
  gap: 22px;
  padding: 44px 28px;
  color: #f7f9fc;
  background: #14243a;
}

.resume-layout--executive .profile-photo {
  width: 104px;
  height: 104px;
  border: 3px solid #9aa9bc;
}

.resume-layout--executive .profile-eyebrow {
  color: #bdc9d8;
}

.resume-layout--executive .profile-identity h1 {
  font-size: 36px;
}

.resume-layout--executive .profile-location {
  color: #d2dae5;
}

.resume-layout--executive .contact-list {
  align-items: flex-start;
  flex-direction: column;
  gap: 9px;
}

.resume-layout--executive .contact-link,
.resume-layout--executive .contact-text {
  color: #f7f9fc;
}

.resume-layout--executive .sidebar-section {
  width: 100%;
  margin-top: 8px;
}

.resume-layout--executive .sidebar-section > h2 {
  margin: 0 0 16px;
  color: #fff;
  font-size: 19px;
}

.resume-layout--executive .skill-groups {
  grid-template-columns: minmax(0, 1fr);
  gap: 18px;
}

.resume-layout--executive .skill-group h3 {
  color: #dce4ef;
  font-size: 14px;
}

.resume-layout--executive .skill-list {
  gap: 6px;
}

.resume-layout--executive .skill-list li {
  padding: 2px 0;
  color: #fff;
  font-size: 14px;
}

.resume-layout--executive .resume-main {
  padding: 54px 32px 72px;
}

.resume-layout--executive .resume-section:first-child {
  margin-top: 0;
}

.resume-layout--executive .resume-section > h2 {
  color: #14243a;
}

.resume-layout--executive .entry-card + .entry-card {
  padding-top: 24px;
  border-top: 1px solid #e3e7ed;
}

.resume-layout--executive .entry-list {
  gap: 0;
}

.resume-layout--executive .technology-list li {
  color: #273e5b;
  background: #edf2f8;
}

@media (max-width: 720px) {
  .resume-layout--executive {
    grid-template-columns: minmax(0, 1fr);
  }

  .resume-layout--executive .profile-header--sidebar {
    padding: 36px 20px 32px;
  }

  .resume-layout--executive .profile-identity h1 {
    font-size: 36px;
  }

  .resume-layout--executive .resume-main {
    padding: 0 20px 56px;
  }

  .resume-layout--executive .resume-section:first-child {
    margin-top: 48px;
  }
}
`;

const studioStyles = `
body {
  background: #f5f7f7;
}

.resume-layout--studio {
  padding: 52px 32px 72px;
  color: #202d32;
}

.resume-layout--studio .profile-header {
  padding: 0 0 36px;
  border-bottom: 1px solid #cbd8d7;
}

.resume-layout--studio .profile-eyebrow {
  color: #087f7a;
}

.resume-layout--studio .resume-section > h2 {
  color: #123e3c;
}

.resume-layout--studio .entry-card--experience {
  position: relative;
}

.resume-layout--studio .experience-list {
  position: relative;
  gap: 28px;
  padding-left: 24px;
  border-left: 1px solid #9bbdbb;
}

.resume-layout--studio .entry-card--experience::before {
  position: absolute;
  top: 7px;
  left: -29px;
  width: 9px;
  height: 9px;
  border: 2px solid #087f7a;
  border-radius: 50%;
  background: #f5f7f7;
  content: "";
}

.resume-layout--studio .projects-list {
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}

.resume-layout--studio .entry-card--project {
  padding: 22px;
  border: 1px solid #dce6e5;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 5px 18px rgb(24 73 70 / 5%);
}

.resume-layout--studio .technology-list li,
.resume-layout--studio .skill-list li {
  color: #075d59;
  background: #e4f1f0;
}

.resume-layout--studio .entry-links a,
.resume-layout--studio .resource-title {
  color: #076b66;
}

@media (max-width: 720px) {
  .resume-layout--studio {
    padding: 40px 20px 56px;
  }

  .resume-layout--studio .projects-list {
    grid-template-columns: minmax(0, 1fr);
  }

  .resume-layout--studio .entry-card--project {
    padding: 18px;
  }
}
`;

export function themeStyles(theme: ThemeName): string {
  let themeSpecificStyles = minimalStyles;

  if (theme === "executive") {
    themeSpecificStyles = executiveStyles;
  }
  if (theme === "studio") {
    themeSpecificStyles = studioStyles;
  }

  return `${sharedStyles}\n${themeSpecificStyles}`;
}
