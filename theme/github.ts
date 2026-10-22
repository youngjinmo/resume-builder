export const githubStyles = `
body {
  background: #f6f8fa;
}

.resume[data-theme="github"] {
  width: min(100%, 1120px);
}

.resume-layout--github {
  display: grid;
  grid-template-columns: 240px minmax(0, 1fr);
  color: #1f2328;
  background: #fff;
}

.resume-layout--github .profile-header {
  display: flex;
  align-self: start;
  align-items: flex-start;
  flex-direction: column;
  gap: 16px;
  padding: 36px 24px;
  border-right: 1px solid #d0d7de;
}

.resume-layout--github .profile-photo {
  flex: 0 0 auto;
  width: 136px;
  height: 136px;
  border: 1px solid #d0d7de;
  border-radius: 50%;
}

.resume-layout--github .profile-identity {
  width: 100%;
  min-width: 0;
}

.resume-layout--github .profile-eyebrow {
  margin-bottom: 5px;
  color: #656d76;
  font-size: 16px;
  font-weight: 400;
  letter-spacing: 0;
}

.resume-layout--github .profile-identity h1 {
  font-size: clamp(26px, 3vw, 32px);
  font-weight: 650;
  letter-spacing: -0.04em;
  line-height: 1.2;
}

.resume-layout--github .profile-location {
  margin-top: 12px;
  color: #656d76;
}

.resume-layout--github .contact-list {
  align-items: flex-start;
  flex-direction: column;
  gap: 8px;
  width: 100%;
  padding-top: 16px;
  border-top: 1px solid #d0d7de;
}

.resume-layout--github .contact-link,
.resume-layout--github .contact-text {
  max-width: 100%;
  color: #0969da;
  font-size: 14px;
  overflow-wrap: anywhere;
}

.resume-layout--github .contact-text {
  color: #656d76;
}

.resume-layout--github .resume-main {
  padding: 32px 36px 72px;
}

.resume-layout--github .resume-section {
  margin-top: 32px;
}

.resume-layout--github .resume-section:first-child {
  margin-top: 0;
}

.resume-layout--github .resume-section > h2 {
  margin-bottom: 16px;
  padding-bottom: 10px;
  border-bottom: 1px solid #d0d7de;
  color: #1f2328;
  font-size: 20px;
  font-weight: 600;
  letter-spacing: -0.02em;
}

.resume-layout--github .summary-section {
  overflow: hidden;
  border: 1px solid #d0d7de;
  border-radius: 6px;
}

.resume-layout--github .summary-section > h2 {
  margin: 0;
  padding: 10px 16px;
  border-bottom: 1px solid #d0d7de;
  background: #f6f8fa;
  font-size: 16px;
}

.resume-layout--github .summary-section .summary-copy {
  padding: 16px;
}

.resume-layout--github .summary-copy p {
  margin: 0;
  white-space: pre-line;
}

.resume-layout--github .experience-list {
  position: relative;
  gap: 20px;
  padding-left: 22px;
  border-left: 1px solid #d0d7de;
}

.resume-layout--github .entry-card--experience {
  position: relative;
  padding: 0 0 4px;
}

.resume-layout--github .entry-card--experience::before {
  position: absolute;
  top: 7px;
  left: -27px;
  width: 9px;
  height: 9px;
  border: 2px solid #1f883d;
  border-radius: 50%;
  background: #fff;
  content: "";
}

.resume-layout--github .projects-list {
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.resume-layout--github .entry-card--project {
  padding: 18px;
  border: 1px solid #d0d7de;
  border-radius: 6px;
}

.resume-layout--github .entry-card h3,
.resume-layout--github .skill-group h3 {
  color: #1f2328;
}

.resume-layout--github .entry-card--project h3 {
  color: #0969da;
  font-size: 16px;
}

.resume-layout--github .entry-role,
.resume-layout--github .entry-date,
.resume-layout--github .language-level {
  color: #656d76;
}

.resume-layout--github .entry-date {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 12px;
  white-space: normal;
}

.resume-layout--github .entry-heading {
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 4px 12px;
}

.resume-layout--github .entry-heading > div {
  flex: 1 1 180px;
}

.resume-layout--github .technology-list li {
  border: 1px solid #b6e3ff;
  border-radius: 999px;
  color: #0550ae;
  background: #ddf4ff;
}

.resume-layout--github .skill-list li {
  border: 1px solid #d0d7de;
  border-radius: 999px;
  color: #1f2328;
  background: #f6f8fa;
}

.resume-layout--github .entry-links a,
.resume-layout--github .resource-title {
  color: #0969da;
}

.resume-layout--github .entry-card--education,
.resume-layout--github .entry-card--certification,
.resume-layout--github .entry-card--award,
.resume-layout--github .entry-card--opensource,
.resume-layout--github .entry-card--publication,
.resume-layout--github .entry-card--talk {
  padding: 14px 0;
  border-bottom: 1px solid #d8dee4;
}

.resume-layout--github .language-list {
  gap: 0;
}

.resume-layout--github .language-entry {
  padding: 8px 0;
  border-bottom: 1px solid #d8dee4;
}

@media (max-width: 900px) {
  .resume-layout--github {
    grid-template-columns: minmax(0, 1fr);
  }

  .resume-layout--github .profile-header {
    align-items: center;
    flex-direction: row;
    flex-wrap: wrap;
    padding: 28px 24px;
    border-right: 0;
    border-bottom: 1px solid #d0d7de;
  }

  .resume-layout--github .profile-photo {
    width: 88px;
    height: 88px;
  }

  .resume-layout--github .profile-identity {
    flex: 1 1 220px;
    width: auto;
  }

  .resume-layout--github .contact-list {
    flex: 1 0 100%;
    align-items: center;
    flex-direction: row;
    flex-wrap: wrap;
    gap: 8px 16px;
  }

  .resume-layout--github .resume-main {
    padding: 28px 24px 60px;
  }
}

@media (max-width: 720px) {
  .resume-layout--github .entry-heading > div {
    flex: 0 1 auto;
  }

  .resume-layout--github .projects-list,
  .resume-layout--github .skill-groups {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media (max-width: 400px) {
  .resume-layout--github .profile-header {
    padding: 24px 20px;
  }

  .resume-layout--github .resume-main {
    padding: 24px 20px 48px;
  }
}

@media print {
  body {
    background: #fff;
  }

  .skip-link {
    display: none;
  }

  .resume[data-theme="github"] {
    width: 100%;
    min-height: 0;
  }

  .resume-layout--github {
    display: block;
    min-height: 0;
    color: #1f2328;
    background: #fff;
  }

  .resume-layout--github .profile-header {
    display: flex;
    align-items: center;
    flex-direction: row;
    flex-wrap: wrap;
    padding: 20px 0;
    border-right: 0;
    border-bottom: 1px solid #d0d7de;
  }

  .resume-layout--github .resume-main {
    padding: 24px 0;
  }

  .resume-layout--github .projects-list,
  .resume-layout--github .skill-groups {
    grid-template-columns: minmax(0, 1fr);
  }

  .resume-layout--github .entry-card {
    break-inside: avoid;
  }
}
`;
