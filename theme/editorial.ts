export const editorialStyles = `
body {
  background: #eee9e0;
}

.resume-layout--editorial {
  color: #292b29;
  background: #f8f4ed;
}

.resume-layout--editorial .profile-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 20px 28px;
  padding: clamp(28px, 5vw, 64px) clamp(28px, 5vw, 64px) 36px;
  border-top: 7px solid #a44d2d;
}

.resume-layout--editorial .profile-photo {
  flex: 0 0 auto;
  width: 104px;
  height: 104px;
  border: 1px solid #d7c9b7;
  border-radius: 8px;
}

.resume-layout--editorial .profile-identity {
  flex: 1 1 280px;
}

.resume-layout--editorial .profile-eyebrow {
  color: #a44d2d;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.resume-layout--editorial .profile-identity h1 {
  font-family: Georgia, "Noto Serif KR", "Nanum Myeongjo", Batang, serif;
  font-size: clamp(42px, 6vw, 68px);
  font-weight: 600;
  letter-spacing: -0.055em;
  line-height: 1.08;
}

.resume-layout--editorial .profile-location {
  color: #665e55;
}

.resume-layout--editorial .contact-list {
  flex: 1 0 100%;
  gap: 8px 20px;
  padding-top: 17px;
  border-top: 1px solid #ded4c8;
}

.resume-layout--editorial .contact-link,
.resume-layout--editorial .entry-links a,
.resume-layout--editorial .resource-title {
  color: #873d25;
}

.resume-layout--editorial .resume-main {
  padding: 0 clamp(28px, 5vw, 64px) 72px;
}

.resume-layout--editorial .resume-section {
  display: grid;
  grid-template-columns: 150px minmax(0, 1fr);
  align-items: start;
  gap: 28px;
  margin-top: 50px;
}

.resume-layout--editorial .resume-section > h2 {
  grid-column: 1;
  margin: 0;
  padding: 3px 0 0 13px;
  border-left: 2px solid #a44d2d;
  color: #873d25;
  font-size: 15px;
  font-weight: 700;
  letter-spacing: 0.025em;
}

.resume-layout--editorial .resume-section > h2::after {
  display: block;
  width: 25px;
  height: 1px;
  margin-top: 11px;
  background: #c78a70;
  content: "";
}

.resume-layout--editorial .resume-section > :not(h2) {
  grid-column: 2;
  min-width: 0;
}

.resume-layout--editorial .summary-copy {
  color: #494640;
  font-family: Georgia, "Noto Serif KR", "Nanum Myeongjo", Batang, serif;
  font-size: 18px;
  line-height: 1.85;
}

.resume-layout--editorial .summary-copy p {
  margin: 0;
  white-space: pre-line;
}

.resume-layout--editorial .entry-list {
  gap: 0;
}

.resume-layout--editorial .entry-card {
  padding: 0 0 21px;
}

.resume-layout--editorial .entry-card + .entry-card {
  padding-top: 21px;
  border-top: 1px solid #e4dcd1;
}

.resume-layout--editorial .entry-card h3,
.resume-layout--editorial .skill-group h3 {
  color: #292b29;
  font-size: 18px;
}

.resume-layout--editorial .entry-role,
.resume-layout--editorial .entry-date,
.resume-layout--editorial .language-level {
  color: #6a625a;
}

.resume-layout--editorial .entry-highlights {
  color: #494640;
}

.resume-layout--editorial .technology-list li,
.resume-layout--editorial .skill-list li {
  padding: 3px 9px;
  border: 1px solid #d8c3b5;
  border-radius: 3px;
  color: #743d2a;
  background: transparent;
}

.resume-layout--editorial .skill-groups {
  gap: 20px 28px;
}

.resume-layout--editorial .skill-group {
  padding-left: 14px;
  border-left: 1px solid #d8c9b6;
}

.resume-layout--editorial .skill-list {
  gap: 7px;
}

.resume-layout--editorial .language-list {
  gap: 0;
}

.resume-layout--editorial .language-entry {
  padding: 8px 0;
  border-bottom: 1px solid #e4dcd1;
}

@media (max-width: 720px) {
  .resume-layout--editorial .profile-header {
    padding: 36px 28px 28px;
  }

  .resume-layout--editorial .resume-main {
    padding: 0 28px 60px;
  }

  .resume-layout--editorial .resume-section {
    grid-template-columns: minmax(0, 1fr);
    gap: 16px;
    margin-top: 40px;
  }

  .resume-layout--editorial .resume-section > h2,
  .resume-layout--editorial .resume-section > :not(h2) {
    grid-column: 1;
  }

  .resume-layout--editorial .resume-section > h2::after {
    display: none;
  }
}

@media (max-width: 400px) {
  .resume-layout--editorial .profile-header {
    padding: 28px 20px 24px;
    gap: 16px 20px;
  }

  .resume-layout--editorial .profile-identity h1 {
    font-size: 38px;
  }

  .resume-layout--editorial .resume-main {
    padding: 0 20px 48px;
  }

  .resume-layout--editorial .resume-section {
    gap: 12px;
    margin-top: 32px;
  }
}

@media print {
  body {
    background: #fff;
  }

  .skip-link {
    display: none;
  }

  .resume-layout--editorial {
    color: #1e1e1e;
    background: #fff;
  }

  .resume-layout--editorial .profile-header {
    padding-top: 20px;
  }

  .resume-layout--editorial .resume-section {
    grid-template-columns: minmax(0, 1fr);
    gap: 12px;
  }

  .resume-layout--editorial .resume-section > h2,
  .resume-layout--editorial .resume-section > :not(h2) {
    grid-column: 1;
  }

  .resume-layout--editorial .entry-card {
    break-inside: avoid;
  }

  .resume-layout--editorial .resume-section > h2,
  .resume-layout--editorial .contact-link,
  .resume-layout--editorial .entry-links a,
  .resume-layout--editorial .resource-title {
    color: #1e1e1e;
  }
}
`;
