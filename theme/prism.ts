export const prismStyles = `
body {
  background: #f3f7f7;
}

.resume-layout--prism {
  color: #24353c;
  background: #f3f7f7;
}

.resume-layout--prism .profile-header {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 20px 28px;
  padding: 52px 56px 42px;
  color: #f3f7f7;
  background: #112332;
}

.resume-layout--prism .profile-header::before,
.resume-layout--prism .profile-header::after {
  position: absolute;
  z-index: 0;
  pointer-events: none;
  content: "";
}

.resume-layout--prism .profile-header::before {
  top: -104px;
  right: 5%;
  width: 280px;
  height: 280px;
  border: 1px solid rgb(131 216 220 / 17%);
  border-radius: 50%;
  box-shadow: 0 0 0 24px rgb(131 216 220 / 4%), 0 0 0 58px rgb(131 216 220 / 3%);
}

.resume-layout--prism .profile-header::after {
  top: 0;
  right: 0;
  width: 36%;
  height: 100%;
  background: linear-gradient(138deg, transparent 46%, rgb(131 216 220 / 7%) 46.2%, transparent 46.8%);
  clip-path: polygon(46% 0, 100% 0, 100% 100%, 0 100%);
}

.resume-layout--prism .profile-header > * {
  position: relative;
  z-index: 1;
}

.resume-layout--prism .profile-photo {
  flex: 0 0 auto;
  width: 104px;
  height: 104px;
  border: 2px solid #83d8dc;
  border-radius: 10px;
}

.resume-layout--prism .profile-identity {
  flex: 1 1 280px;
}

.resume-layout--prism .profile-eyebrow {
  color: #83d8dc;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.resume-layout--prism .profile-identity h1 {
  color: #f7fbfb;
  font-size: clamp(48px, 6vw, 60px);
  font-weight: 750;
  letter-spacing: -0.045em;
  line-height: 1.1;
}

.resume-layout--prism .profile-location {
  color: #c3d2d6;
}

.resume-layout--prism .contact-list {
  flex: 1 0 100%;
  gap: 9px;
  padding-top: 20px;
  border-top: 1px solid rgb(195 210 214 / 20%);
}

.resume-layout--prism .contact-link,
.resume-layout--prism .contact-text {
  max-width: 100%;
  padding: 6px 11px;
  border: 1px solid rgb(195 210 214 / 28%);
  border-radius: 999px;
  color: #f7fbfb;
  background: rgb(255 255 255 / 5%);
}

.resume-layout--prism .contact-link:focus-visible {
  outline-color: #83d8dc;
}

.resume-layout--prism .resume-main {
  padding: 12px clamp(24px, 5vw, 56px) 72px;
}

.resume-layout--prism .resume-section {
  margin-top: 42px;
}

.resume-layout--prism .resume-section > h2 {
  margin-bottom: 20px;
  padding: 10px 0 0 13px;
  border-top: 1px solid #d1dddd;
  border-left: 4px solid #1d8589;
  color: #174b50;
  font-size: 20px;
}

.resume-layout--prism .summary-copy,
.resume-layout--prism .skill-groups,
.resume-layout--prism .language-list {
  padding: 18px 20px;
  border: 1px solid #d9e5e6;
  border-radius: 10px;
  background: #fff;
}

.resume-layout--prism .summary-copy p {
  margin: 0;
  white-space: pre-line;
}

.resume-layout--prism .entry-list {
  gap: 14px;
}

.resume-layout--prism .entry-card {
  padding: 20px 22px;
  border: 1px solid #d9e5e6;
  border-radius: 10px;
  background: #fff;
  box-shadow: 0 4px 14px rgb(17 47 54 / 5%);
}

.resume-layout--prism .entry-card--experience {
  border-left: 4px solid #1d8589;
}

.resume-layout--prism .entry-card--project {
  background: #f9fcfc;
}

.resume-layout--prism .entry-card--project:nth-child(even) {
  background: #edf6f5;
}

.resume-layout--prism .entry-card h3,
.resume-layout--prism .skill-group h3 {
  color: #173a42;
}

.resume-layout--prism .entry-role,
.resume-layout--prism .entry-date,
.resume-layout--prism .language-level {
  color: #5a6e74;
}

.resume-layout--prism .technology-list li,
.resume-layout--prism .skill-list li {
  padding: 4px 10px;
  border-radius: 6px;
  color: #175b5d;
  background: #e1f1f0;
}

.resume-layout--prism .skill-groups {
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px 24px;
}

.resume-layout--prism .skill-list {
  gap: 7px;
}

.resume-layout--prism .language-list {
  gap: 0;
  max-width: none;
}

.resume-layout--prism .language-entry {
  padding: 8px 0;
  border-bottom: 1px solid #e5eded;
}

.resume-layout--prism .entry-links a,
.resume-layout--prism .resource-title {
  color: #176f73;
}

@media (max-width: 720px) {
  .resume-layout--prism .profile-header {
    padding: 36px 20px 30px;
  }

  .resume-layout--prism .profile-header::before {
    right: -76px;
  }

  .resume-layout--prism .profile-header::after {
    width: 46%;
  }

  .resume-layout--prism .profile-identity h1 {
    font-size: 42px;
  }

  .resume-layout--prism .resume-main {
    padding: 12px 20px 56px;
  }

  .resume-layout--prism .entry-card {
    padding: 16px;
  }

  .resume-layout--prism .skill-groups {
    grid-template-columns: minmax(0, 1fr);
  }
}

@media print {
  body {
    background: #fff;
  }

  .skip-link {
    display: none;
  }

  .resume-layout--prism {
    color: #1e1e1e;
    background: #fff;
  }

  .resume-layout--prism .profile-header {
    color: #1e1e1e;
    background: #fff;
  }

  .resume-layout--prism .profile-header::before,
  .resume-layout--prism .profile-header::after {
    display: none;
  }

  .resume-layout--prism .profile-eyebrow,
  .resume-layout--prism .profile-identity h1,
  .resume-layout--prism .profile-location,
  .resume-layout--prism .contact-link,
  .resume-layout--prism .contact-text,
  .resume-layout--prism .entry-links a,
  .resume-layout--prism .resource-title {
    color: #1e1e1e;
  }

  .resume-layout--prism .resume-section {
    margin-top: 24px;
  }

  .resume-layout--prism .skill-groups,
  .resume-layout--prism .projects-list {
    grid-template-columns: minmax(0, 1fr);
  }

  .resume-layout--prism .entry-card {
    break-inside: avoid;
    box-shadow: none;
  }
}
`;
