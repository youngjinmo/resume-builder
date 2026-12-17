export const letterpressStyles = `
body {
  background: #eeedea;
}

.resume-layout--letterpress {
  padding: 64px 56px 80px;
  color: #252b30;
  background: #fff;
  line-height: 1.7;
}

.resume-layout--letterpress .profile-header,
.resume-layout--letterpress .resume-main {
  max-width: 740px;
  margin: 0 auto;
}

.resume-layout--letterpress .profile-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  padding: 0 0 32px;
  border-bottom: 3px double #899094;
  text-align: center;
}

.resume-layout--letterpress .profile-photo {
  width: 80px;
  height: 80px;
  border: 1px solid #d5d7d6;
}

.resume-layout--letterpress .profile-identity {
  width: 100%;
}

.resume-layout--letterpress .profile-identity h1,
.resume-layout--letterpress .resume-section > h2 {
  font-family: Georgia, "Noto Serif KR", "AppleMyungjo", Batang, serif;
}

.resume-layout--letterpress .profile-identity h1 {
  font-size: clamp(36px, 5vw, 48px);
  font-weight: 500;
  line-height: 1.15;
  letter-spacing: -0.025em;
}

.resume-layout--letterpress .profile-eyebrow {
  color: #586069;
  font-size: 14px;
  font-weight: 500;
  letter-spacing: 0.04em;
}

.resume-layout--letterpress .profile-location {
  margin-top: 8px;
  color: #586069;
  font-size: 14px;
}

.resume-layout--letterpress .contact-list {
  justify-content: center;
  gap: 4px 18px;
  width: 100%;
}

.resume-layout--letterpress a {
  color: #354e64;
}

.resume-layout--letterpress .resume-section {
  margin-top: 38px;
}

.resume-layout--letterpress .resume-section > h2 {
  margin-bottom: 20px;
  padding-bottom: 7px;
  border-bottom: 1px solid #adb3b4;
  color: #252b30;
  font-size: 22px;
  font-weight: 500;
  letter-spacing: 0;
}

.resume-layout--letterpress .entry-list {
  gap: 26px;
}

.resume-layout--letterpress .entry-card h3,
.resume-layout--letterpress .skill-group h3 {
  font-size: 16px;
  font-weight: 700;
}

.resume-layout--letterpress .entry-date,
.resume-layout--letterpress .entry-role,
.resume-layout--letterpress .language-level {
  color: #586069;
}

.resume-layout--letterpress .technology-list,
.resume-layout--letterpress .skill-list {
  gap: 3px 0;
}

.resume-layout--letterpress .technology-list li,
.resume-layout--letterpress .skill-list li {
  padding: 0;
  border-radius: 0;
  color: #46535b;
  font-size: 14px;
}

.resume-layout--letterpress .technology-list li + li::before,
.resume-layout--letterpress .skill-list li + li::before {
  padding: 0 8px;
  color: #9ba3a5;
  content: "·";
}

@media (max-width: 720px) {
  .resume-layout--letterpress {
    padding: 40px 20px 56px;
  }

  .resume-layout--letterpress .profile-identity h1 {
    font-size: 36px;
  }

  .resume-layout--letterpress .resume-section {
    margin-top: 32px;
  }
}

@media print {
  .resume-layout--letterpress a {
    color: #111;
  }
}
`;
