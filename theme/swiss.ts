export const swissStyles = `
body {
  background: #e9e9e7;
}

.resume-layout--swiss {
  padding: 60px 56px 80px;
  color: #202020;
  background: #fff;
  line-height: 1.7;
  counter-reset: section;
}

.resume-layout--swiss .profile-header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 20px 28px;
  padding-bottom: 32px;
  border-bottom: 4px solid #202020;
}

.resume-layout--swiss .profile-photo {
  width: 100px;
  height: 100px;
  border-radius: 0;
}

.resume-layout--swiss .profile-identity {
  flex: 1 1 260px;
}

.resume-layout--swiss .profile-identity h1 {
  font-size: clamp(42px, 7vw, 68px);
  font-weight: 750;
  line-height: 1.05;
  letter-spacing: -0.045em;
}

.resume-layout--swiss .profile-eyebrow {
  color: #a52d23;
  font-size: 14px;
  letter-spacing: 0;
}

.resume-layout--swiss .contact-list {
  flex: 0 1 220px;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
  max-width: 100%;
  text-align: right;
}

.resume-layout--swiss .contact-list > * {
  max-width: 100%;
}

.resume-layout--swiss .resume-section {
  display: grid;
  grid-template-columns: minmax(100px, 22%) minmax(0, 1fr);
  gap: 12px 28px;
  margin-top: 36px;
  padding-top: 14px;
  border-top: 1px solid #202020;
  counter-increment: section;
}

.resume-layout--swiss .resume-section:first-child {
  margin-top: 32px;
  padding-top: 0;
  border-top: 0;
}

.resume-layout--swiss .resume-section > h2 {
  margin: 0;
  font-size: 15px;
  letter-spacing: 0;
}

.resume-layout--swiss .resume-section > h2::before {
  display: block;
  margin-bottom: 8px;
  color: #a52d23;
  content: counter(section, decimal-leading-zero);
  font-size: 20px;
  font-variant-numeric: tabular-nums;
}

.resume-layout--swiss .resume-section > :not(h2) {
  min-width: 0;
}

.resume-layout--swiss .entry-list {
  gap: 24px;
}

.resume-layout--swiss .entry-card + .entry-card {
  padding-top: 24px;
  border-top: 1px solid #d5d5d1;
}

.resume-layout--swiss .technology-list li,
.resume-layout--swiss .skill-list li {
  padding: 0 10px 0 0;
  border-right: 1px solid #aaa;
  border-radius: 0;
  color: #444;
  font-size: 14px;
}

.resume-layout--swiss .technology-list li:last-child,
.resume-layout--swiss .skill-list li:last-child {
  border-right: 0;
}

.resume-layout--swiss .entry-links a,
.resume-layout--swiss .resource-title {
  color: #92291f;
}

@media (max-width: 720px) {
  .resume-layout--swiss {
    padding: 36px 20px 56px;
  }

  .resume-layout--swiss .profile-photo {
    width: 84px;
    height: 84px;
  }

  .resume-layout--swiss .profile-identity {
    flex-basis: 180px;
  }

  .resume-layout--swiss .contact-list {
    flex: 1 1 100%;
    flex-direction: row;
    align-items: baseline;
    gap: 8px 16px;
    text-align: left;
  }

  .resume-layout--swiss .resume-section {
    grid-template-columns: minmax(0, 1fr);
    gap: 16px;
  }

  .resume-layout--swiss .resume-section > h2::before {
    display: inline;
    margin-right: 12px;
    font-size: 15px;
  }
}

@media print {
  .resume-layout--swiss .profile-header {
    border-bottom-width: 2px;
  }

  .resume-layout--swiss .resume-section {
    display: block;
    padding-top: 8px;
  }

  .resume-layout.resume-layout--swiss .resume-section > h2 {
    padding-bottom: 0;
    font-size: 11pt;
  }

  .resume-layout--swiss .resume-section > h2::before {
    display: inline;
    margin-right: 12px;
    font-size: 15px;
  }

  .resume-layout--swiss .entry-card + .entry-card {
    padding-top: 12px;
  }

  .resume-layout--swiss .resume-section:first-child {
    margin-top: 16px;
    padding-top: 0;
  }
}
`;
