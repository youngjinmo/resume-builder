export const ledgerStyles = `
:root {
  color-scheme: dark;
  background: #171d1a;
}

body {
  background: #171d1a;
}

.resume-layout--ledger {
  padding: 64px clamp(24px, 6vw, 72px) 88px;
  color: #edf1ed;
  background: #202724;
  line-height: 1.7;
}

.resume-layout--ledger .profile-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 24px;
  padding-bottom: 32px;
  border-bottom: 2px solid #b2cbb9;
}

.resume-layout--ledger .profile-photo {
  flex: 0 0 auto;
  width: 96px;
  height: 96px;
  border: 1px solid #71857a;
  border-radius: 2px;
}

.resume-layout--ledger .profile-identity {
  flex: 1 1 250px;
}

.resume-layout--ledger .profile-eyebrow {
  color: #b2cbb9;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13px;
  letter-spacing: 0;
}

.resume-layout--ledger .profile-identity h1 {
  font-size: clamp(38px, 5vw, 54px);
  font-weight: 650;
}

.resume-layout--ledger .profile-location,
.resume-layout--ledger .entry-role,
.resume-layout--ledger .language-level {
  color: #b7c3ba;
}

.resume-layout--ledger .contact-list {
  flex: 1 0 100%;
  gap: 8px 20px;
}

.resume-layout--ledger a {
  color: #c5ddcc;
}

.resume-layout--ledger .resume-section {
  margin-top: 44px;
}

.resume-layout--ledger .resume-section > h2 {
  margin-bottom: 22px;
  padding-bottom: 10px;
  border-bottom: 1px solid #71857a;
  color: #b2cbb9;
  font-size: 15px;
  letter-spacing: 0;
}

.resume-layout--ledger .entry-list {
  gap: 0;
}

.resume-layout--ledger .entry-card {
  padding: 20px 0;
  border-bottom: 1px solid #526258;
}

.resume-layout--ledger .entry-card:first-child {
  padding-top: 0;
}

.resume-layout--ledger .entry-card:has(.entry-date) {
  display: grid;
  grid-template-columns: 170px minmax(0, 1fr);
  column-gap: 28px;
}

.resume-layout--ledger .entry-card:has(.entry-date) > * {
  grid-column: 2;
}

.resume-layout--ledger .entry-card:has(.entry-date) .entry-heading {
  display: contents;
}

.resume-layout--ledger .entry-card:has(.entry-date) .entry-heading > :not(.entry-date) {
  grid-column: 2;
  grid-row: 1;
  min-width: 0;
}

.resume-layout--ledger .entry-date {
  grid-column: 1;
  grid-row: 1;
  color: #b7c3ba;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 13px;
  font-variant-numeric: tabular-nums;
  white-space: normal;
}

.resume-layout--ledger .entry-card h3 {
  font-size: 19px;
}

.resume-layout--ledger .technology-list,
.resume-layout--ledger .skill-list {
  gap: 4px 14px;
}

.resume-layout--ledger .technology-list li,
.resume-layout--ledger .skill-list li {
  padding: 0;
  border-radius: 0;
  color: #b2cbb9;
  background: transparent;
  font-size: 13px;
}

.resume-layout--ledger .skill-group h3 {
  color: #edf1ed;
}

@media (max-width: 720px) {
  .resume-layout--ledger {
    padding: 40px 20px 60px;
  }

  .resume-layout--ledger .entry-card:has(.entry-date) {
    display: block;
  }

  .resume-layout--ledger .entry-card:has(.entry-date) .entry-heading {
    display: flex;
  }

  .resume-layout--ledger .entry-date {
    margin-top: 3px;
  }
}

@media print {
  :root {
    color-scheme: light;
  }

  .resume-layout--ledger {
    color: #202420;
  }

  .resume-layout--ledger .entry-card {
    padding: 0 0 8px;
  }

  .resume-layout--ledger .profile-header,
  .resume-layout--ledger .resume-section > h2,
  .resume-layout--ledger .entry-card {
    border-color: #777;
  }

  .resume-layout--ledger .profile-eyebrow,
  .resume-layout--ledger .profile-location,
  .resume-layout--ledger .entry-date,
  .resume-layout--ledger .entry-role,
  .resume-layout--ledger .language-level,
  .resume-layout--ledger .resume-section > h2,
  .resume-layout--ledger .skill-group h3,
  .resume-layout--ledger .technology-list li,
  .resume-layout--ledger .skill-list li,
  .resume-layout--ledger a {
    color: #202420;
  }

  .resume-layout--ledger .entry-card:has(.entry-date) {
    display: block;
  }

  .resume-layout--ledger .entry-card:has(.entry-date) .entry-heading {
    display: flex;
  }
}
`;
