export const printStyles = `
@media print {
  @page {
    margin: 13mm 15mm;
  }

  :root,
  body {
    min-width: 0;
    min-height: 0;
    color: #111;
    background: #fff;
  }

  body {
    font-size: 10pt;
  }

  .skip-link {
    display: none;
  }

  .resume,
  .resume-layout {
    width: 100%;
    min-height: 0;
    background: #fff;
  }

  .resume-layout {
    padding: 0;
    line-height: 1.45;
  }

  .resume-layout .profile-identity h1 {
    font-size: 28pt;
  }

  .resume-layout .profile-header {
    padding-bottom: 16px;
  }

  .resume-layout .resume-section {
    margin-top: 16px;
  }

  .resume-layout .resume-section > h2 {
    margin-bottom: 8px;
    padding-bottom: 4px;
    font-size: 13pt;
    break-after: avoid;
  }

  .resume-layout .entry-card h3,
  .resume-layout .skill-group h3 {
    font-size: 11pt;
  }

  .resume-layout .entry-role,
  .resume-layout .entry-date {
    font-size: 10pt;
  }

  .resume-layout .technology-list li,
  .resume-layout .skill-list li {
    font-size: 9pt;
  }

  .resume-layout .entry-list {
    gap: 14px;
  }

  .resume-layout .entry-card {
    break-inside: avoid;
  }

  .resume-layout .entry-heading {
    display: flex;
    flex-direction: row;
    align-items: baseline;
  }

  .resume-layout .entry-date {
    white-space: normal;
  }

  .resume-layout .entry-description,
  .resume-layout .entry-highlights,
  .resume-layout .technology-list,
  .resume-layout .entry-links {
    margin-top: 6px;
  }

  .resume-layout .entry-highlights {
    gap: 2px;
  }

  .resume-layout .skill-groups {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px 24px;
  }

  .resume-layout .skill-group {
    break-inside: avoid;
  }
}
`;
