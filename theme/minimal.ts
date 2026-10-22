export const minimalStyles = `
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
