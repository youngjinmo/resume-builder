export const executiveStyles = `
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
