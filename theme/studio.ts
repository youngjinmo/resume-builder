export const studioStyles = `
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
