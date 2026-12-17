import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, readdir, rm, writeFile, symlink } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';
import { buildResume } from '../.build/src/build.js';
import { themeNames } from '../.build/src/types.js';

async function withTempDirectory(run) {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'resume-framework-'));
  try {
    await run(directory);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}

async function writeConfig(directory, config) {
  const configPath = path.join(directory, 'resume.json');
  await writeFile(configPath, JSON.stringify(config, null, 2));
  return configPath;
}

const baseConfig = (overrides = {}) => ({
  theme: 'minimal',
  profile: { name: '홍길동', headline: 'Backend Developer' },
  ...overrides,
});

const brandLinks = [
  ['GitHub', 'github'],
  ['LinkedIn', 'linkedin'],
  ['Youtube', 'YouTube'],
  ['Pinterest', 'pinterest'],
  ['Instagram', 'INSTAGRAM'],
  ['X', 'x'],
  ['Medium', 'MEDIUM'],
  ['HashNode', 'hashnode'],
];

function getAnchorForUrl(html, url) {
  const escapedUrl = url.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const anchor = html.match(new RegExp(`<a\\b(?=[^>]*href="${escapedUrl}")[^>]*>([\\s\\S]*?)<\\/a>`));
  assert.ok(anchor, `링크가 HTML에 포함되어야 함: ${url}`);
  return anchor[1];
}

function getBrandLogoPath(content, label) {
  const svg = content.match(/^\s*<svg\b([^>]*)>([\s\S]*?)<\/svg>([\s\S]*)$/);
  assert.ok(svg, `${label} 링크는 라벨 왼쪽에 SVG를 표시해야 함`);
  const [, attributes, markup, labelMarkup] = svg;
  assert.match(attributes, /class="[^"]*\blink-logo\b[^"]*"/);
  assert.match(attributes, /aria-hidden="true"/);
  assert.match(attributes, /focusable="false"/);
  assert.match(attributes, /fill="currentColor"/);
  const logoPath = markup.match(/<path\b[^>]*\bd="([^"]+)"[^>]*>/);
  assert.ok(logoPath, `${label} SVG에 로고 경로가 있어야 함`);
  assert.equal(labelMarkup.replace(/<[^>]*>/g, '').trim(), label, `${label} 링크 라벨이 유지되어야 함`);
  return logoPath[1];
}

describe('buildResume', () => {
  it('주어진 유효한 설정을 빌드하면 HTML과 CSS 파일을 출력한다', async () => {
    await withTempDirectory(async (directory) => {
      const configPath = await writeConfig(directory, baseConfig());
      const outputDirectory = path.join(directory, 'dist');

      await buildResume(configPath, outputDirectory);

      const html = await readFile(path.join(outputDirectory, 'index.html'), 'utf8');
      const css = await readFile(path.join(outputDirectory, 'styles.css'), 'utf8');
      assert.match(html, /홍길동/);
      assert.ok(css.length > 0);
    });
  });

  it('Google Analytics 측정 ID를 설정하면 head에 추적 태그를 넣고 설정 파일은 배포하지 않는다', async () => {
    await withTempDirectory(async (directory) => {
      const measurementId = 'G-ABC123XYZ9';
      const configPath = await writeConfig(
        directory,
        baseConfig({ google_analytics: measurementId }),
      );
      const outputDirectory = path.join(directory, 'dist');

      await buildResume(configPath, outputDirectory);

      const html = await readFile(path.join(outputDirectory, 'index.html'), 'utf8');
      const head = html.match(/<head>([\s\S]*?)<\/head>/)?.[1];
      assert.ok(head, 'HTML에 head가 있어야 함');
      assert.match(
        head,
        new RegExp(`<script async src="https://www\\.googletagmanager\\.com/gtag/js\\?id=${measurementId}"></script>`),
      );
      assert.match(head, new RegExp(`gtag\\('config', '${measurementId}'\\)`));
      assert.match(head, /gtag\('js', new Date\(\)\)/);
      const body = html.slice(html.indexOf('</head>') + '</head>'.length);
      assert.doesNotMatch(body, /google_analytics|googletagmanager|gtag\(/);
      assert.ok(!body.includes(measurementId));
      assert.deepEqual((await readdir(outputDirectory)).sort(), ['index.html', 'styles.css']);
    });
  });

  it('Google Analytics 측정 ID를 생략하거나 빈 문자열로 두면 추적 태그를 넣지 않는다', async () => {
    await withTempDirectory(async (directory) => {
      for (const [name, overrides] of [
        ['omitted', {}],
        ['blank', { google_analytics: '' }],
      ]) {
        const configPath = await writeConfig(directory, baseConfig(overrides));
        const outputDirectory = path.join(directory, `dist-${name}`);

        await buildResume(configPath, outputDirectory);

        const html = await readFile(path.join(outputDirectory, 'index.html'), 'utf8');
        assert.doesNotMatch(html, /googletagmanager|gtag\(/);
      }
    });
  });

  it('잘못된 Google Analytics 측정 ID를 빌드하면 오류를 던진다', async () => {
    await withTempDirectory(async (directory) => {
      for (const measurementId of ['G-ABC123 XYZ', 123]) {
        const configPath = await writeConfig(
          directory,
          baseConfig({ google_analytics: measurementId }),
        );

        await assert.rejects(
          buildResume(configPath, path.join(directory, `dist-invalid-${typeof measurementId}`)),
          /google_analytics/i,
        );
      }
    });
  });

  it('설정 파일의 줄 주석은 제외하고 문자열 안의 //는 유지해 빌드한다', async () => {
    await withTempDirectory(async (directory) => {
      const configPath = path.join(directory, 'resume.json');
      await writeFile(configPath, [
        '{',
        '  // 이 줄은 설정에서 제외한다.',
        '  "theme": "minimal", // 항목 뒤 주석도 제외한다.',
        '  "profile": {',
        '    "name": "홍길동 // 개발자",',
        '    "headline": "설명 \\"//remote\\" 포함 https://example.com/a//b"',
        '  }',
        '}',
      ].join('\n'));
      const outputDirectory = path.join(directory, 'dist');

      await buildResume(configPath, outputDirectory);

      const html = await readFile(path.join(outputDirectory, 'index.html'), 'utf8');
      assert.match(html, /홍길동 \/\/ 개발자/);
      assert.match(html, /\/\/remote/);
      assert.match(html, /https:\/\/example\.com\/a\/\/b/);
    });
  });

  it('모든 테마를 각각 빌드하면 선택한 테마와 레이아웃 클래스가 결과에 반영된다', async () => {
    await withTempDirectory(async (directory) => {
      for (const theme of themeNames) {
        const configPath = await writeConfig(
          directory,
          baseConfig({ theme }),
        );
        const outputDirectory = path.join(directory, `dist-${theme}`);

        await buildResume(configPath, outputDirectory);

        const html = await readFile(path.join(outputDirectory, 'index.html'), 'utf8');
        const css = await readFile(path.join(outputDirectory, 'styles.css'), 'utf8');
        assert.match(html, new RegExp(`data-theme=["']${theme}["']`));
        assert.ok(html.includes(`resume-layout--${theme}`));
        assert.ok(css.length > 0, `${theme} 테마 CSS가 생성되어야 함`);
        assert.ok(css.includes(`.resume-layout--${theme}`), `${theme} 테마 레이아웃 CSS가 포함되어야 함`);
      }
    });
  });

  it('주어진 섹션 순서를 모든 테마로 빌드하면 빈 섹션을 건너뛰고 발표를 한 번 표시한다', async () => {
    await withTempDirectory(async (directory) => {
      for (const theme of themeNames) {
        const configPath = await writeConfig(directory, {
          theme,
          locale: 'ko',
          meta: { title: '정렬 테스트' },
          profile: { name: '홍길동', headline: '개발자' },
          skills: [{ category: 'Backend', items: ['Node.js'] }],
          summary: '소개 본문',
          education: [],
          experience: [{ company: 'Example', role: 'Engineer', startDate: '2024-01' }],
          speech: [{ title: '기본 발표', description: '이 항목을 표시' }],
        });
        const outputDirectory = path.join(directory, `dist-order-${theme}`);

        await buildResume(configPath, outputDirectory);

        const html = await readFile(path.join(outputDirectory, 'index.html'), 'utf8');
        const headings = [...html.matchAll(/<h2\b[^>]*>([^<]*)<\/h2>/g)].map((match) => match[1]);
        assert.deepEqual(headings, ['기술', '소개', '경력', '발표'], `${theme} 테마의 섹션 순서`);
        assert.match(html, /기본 발표/);
        assert.equal((html.match(/<h2\b/g) ?? []).length, 4, `${theme} 테마에서 빈 섹션을 생략해야 함`);
      }
    });
  });

  it('모든 지원 섹션과 중간의 고정 필드를 빌드하면 summary를 포함해 입력 순서를 따른다', async () => {
    await withTempDirectory(async (directory) => {
      for (const theme of themeNames) {
        const configPath = await writeConfig(directory, {
          theme,
          skills: [{ category: 'Backend', items: ['Node.js'] }],
          locale: 'ko',
          projects: [{ name: 'Project' }],
          meta: { title: '정렬 테스트' },
          languages: [{ name: '한국어' }],
          profile: { name: '홍길동', headline: '개발자' },
          experience: [{ company: 'Example', role: 'Engineer', startDate: '2024-01' }],
          awards: [{ name: 'Award' }],
          education: [{ institution: 'University' }],
          openSource: [{ name: 'Open Source' }],
          certifications: [{ name: 'Certificate' }],
          publications: [{ title: 'Publication' }],
          speech: [{ title: 'Speech' }],
          summary: '소개 본문',
        });
        const outputDirectory = path.join(directory, `dist-all-order-${theme}`);

        await buildResume(configPath, outputDirectory);

        const html = await readFile(path.join(outputDirectory, 'index.html'), 'utf8');
        const headings = [...html.matchAll(/<h2\b[^>]*>([^<]*)<\/h2>/g)].map((match) => match[1]);
        assert.deepEqual(
          headings,
          ['기술', '프로젝트', '언어', '경력', '수상', '학력', '오픈소스', '자격증', '글', '발표', '소개'],
          `${theme} 테마에서 summary는 마지막이며 섹션 순서는 설정 순서여야 함`,
        );
      }
    });
  });

  it('talks 별칭은 무시하고 speech만 해당 위치에 발표를 표시한다', async () => {
    await withTempDirectory(async (directory) => {
      for (const theme of themeNames) {
        const talksOnlyConfig = await writeConfig(directory, {
          theme,
          profile: { name: '홍길동', headline: '개발자' },
          talks: [{ title: 'Unsupported talks alias' }],
          skills: [{ category: 'Backend', items: ['Node.js'] }],
          summary: '소개 본문',
        });
        const talksOnlyOutput = path.join(directory, `dist-talks-${theme}`);
        await buildResume(talksOnlyConfig, talksOnlyOutput);
        const talksOnlyHtml = await readFile(path.join(talksOnlyOutput, 'index.html'), 'utf8');
        assert.deepEqual(
          [...talksOnlyHtml.matchAll(/<h2\b[^>]*>([^<]*)<\/h2>/g)].map((match) => match[1]),
          ['기술', '소개'],
          `${theme} 테마에서 talks 별칭을 무시해야 함`,
        );
        assert.doesNotMatch(talksOnlyHtml, /Unsupported talks alias/);

        const speechPriorityConfig = await writeConfig(directory, {
          theme,
          profile: { name: '홍길동', headline: '개발자' },
          talks: [{ title: 'Unsupported talks alias' }],
          skills: [{ category: 'Backend', items: ['Node.js'] }],
          speech: [{ title: 'Selected speech' }],
          summary: '소개 본문',
        });
        const speechPriorityOutput = path.join(directory, `dist-speech-${theme}`);
        await buildResume(speechPriorityConfig, speechPriorityOutput);
        const speechPriorityHtml = await readFile(path.join(speechPriorityOutput, 'index.html'), 'utf8');
        assert.deepEqual(
          [...speechPriorityHtml.matchAll(/<h2\b[^>]*>([^<]*)<\/h2>/g)].map((match) => match[1]),
          ['기술', '발표', '소개'],
          `${theme} 테마에서 speech가 우선하는 위치`,
        );
        assert.match(speechPriorityHtml, /Selected speech/);
        assert.doesNotMatch(speechPriorityHtml, /Unsupported talks alias/);
      }
    });
  });

  it('소셜 링크를 모든 테마에서 빌드하면 라벨 왼쪽에 구별되는 로고를 표시한다', async () => {
    await withTempDirectory(async (directory) => {
      for (const theme of themeNames) {
        const profileLinks = brandLinks.map(([label]) => ({ label, url: `https://example.com/profile/${label.toLowerCase()}` }));
        profileLinks.push({ label: 'Portfolio', url: 'https://github.com/example' }, { label: 'Videos', url: 'https://youtube.com/@example' });
        const projectLinks = brandLinks.map(([profileLabel, projectLabel]) => ({
          label: projectLabel,
          url: `https://example.com/project/${profileLabel.toLowerCase()}`,
        }));
        const configPath = await writeConfig(
          directory,
          baseConfig({
            theme,
            profile: { name: '홍길동', headline: 'Backend Developer', links: profileLinks },
            projects: [{ name: '소셜 링크', links: projectLinks }],
          }),
        );
        const outputDirectory = path.join(directory, `dist-social-${theme}`);

        await buildResume(configPath, outputDirectory);

        const html = await readFile(path.join(outputDirectory, 'index.html'), 'utf8');
        const logoPaths = brandLinks.map(([profileLabel, projectLabel]) => {
          const key = profileLabel.toLowerCase();
          const profilePath = getBrandLogoPath(getAnchorForUrl(html, `https://example.com/profile/${key}`), profileLabel);
          const projectPath = getBrandLogoPath(getAnchorForUrl(html, `https://example.com/project/${key}`), projectLabel);
          assert.equal(projectPath, profilePath, `${theme} 테마에서 ${projectLabel} 별칭이 같은 로고를 사용해야 함`);
          return profilePath;
        });
        assert.equal(new Set(logoPaths).size, brandLinks.length, `${theme} 테마에서 각 브랜드 로고가 서로 달라야 함`);

        for (const [label, url] of [['Portfolio', 'https://github.com/example'], ['Videos', 'https://youtube.com/@example']]) {
          const content = getAnchorForUrl(html, url);
          assert.ok(content.includes(label), `${label} 링크 텍스트가 유지되어야 함`);
          assert.doesNotMatch(content, /<svg\b[^>]*class="[^"]*\blink-logo\b/);
        }
      }
    });
  });

  it('유효한 이메일 주소를 모든 테마로 빌드하면 주소 왼쪽에 장식용 아이콘을 표시한다', async () => {
    await withTempDirectory(async (directory) => {
      const email = 'hello@example.com';

      for (const theme of themeNames) {
        const configPath = await writeConfig(
          directory,
          baseConfig({
            theme,
            profile: { name: '홍길동', headline: 'Backend Developer', email },
          }),
        );
        const outputDirectory = path.join(directory, `dist-email-${theme}`);

        await buildResume(configPath, outputDirectory);

        const html = await readFile(path.join(outputDirectory, 'index.html'), 'utf8');
        const emailLink = getAnchorForUrl(html, `mailto:${email}`);
        getBrandLogoPath(emailLink, email);
        assert.equal(
          (html.match(new RegExp(`href="mailto:${email}"`, 'g')) ?? []).length,
          1,
          `${theme} 테마에서 이메일 주소를 하나의 메일 링크로 표시해야 함`,
        );
      }
    });
  });

  it('유효하지 않은 이메일 주소를 빌드하면 아이콘과 안전한 텍스트를 표시하고 메일 링크는 만들지 않는다', async () => {
    await withTempDirectory(async (directory) => {
      const email = 'not-an-email <profile>';
      const configPath = await writeConfig(
        directory,
        baseConfig({ profile: { name: '홍길동', headline: 'Backend Developer', email } }),
      );
      const outputDirectory = path.join(directory, 'dist-invalid-email');

      await buildResume(configPath, outputDirectory);

      const html = await readFile(path.join(outputDirectory, 'index.html'), 'utf8');
      const contactList = html.match(/<nav class="contact-list"[^>]*>([\s\S]*?)<\/nav>/);
      assert.ok(contactList, '이메일 텍스트를 연락처에 표시해야 함');
      const emailText = contactList[1].match(/<span class="contact-text">([\s\S]*?)<\/span>/);
      assert.ok(emailText, '유효하지 않은 이메일은 안전한 텍스트로 표시해야 함');
      assert.match(emailText[1], /not-an-email &lt;profile&gt;/);
      getBrandLogoPath(emailText[1], 'not-an-email &lt;profile&gt;');
      assert.doesNotMatch(contactList[1], /href="mailto:/);
    });
  });

  it('이메일 주소를 설정하지 않고 빌드하면 이메일 아이콘이나 연락처를 추가하지 않는다', async () => {
    await withTempDirectory(async (directory) => {
      const configPath = await writeConfig(directory, baseConfig());
      const outputDirectory = path.join(directory, 'dist-no-email');

      await buildResume(configPath, outputDirectory);

      const html = await readFile(path.join(outputDirectory, 'index.html'), 'utf8');
      assert.doesNotMatch(html, /<nav class="contact-list"/);
      assert.doesNotMatch(html, /href="mailto:/);
      assert.doesNotMatch(html, /<svg\b[^>]*class="[^"]*\blink-logo\b/);
    });
  });

  it('주어진 JSON 문법이 잘못된 설정 파일을 빌드하면 오류에 파일과 줄 번호를 포함한다', async () => {
    await withTempDirectory(async (directory) => {
      const configPath = path.join(directory, 'resume.json');
      await writeFile(configPath, [
        '{',
        '  // 설정 주석',
        '  "theme": "minimal",',
        '  "profile": {',
        '    "name": @,',
        '    "headline": "Backend Developer"',
        '  }',
        '}',
      ].join('\r\n'));

      await assert.rejects(
        buildResume(configPath, path.join(directory, 'dist')),
        /resume\.json.*(?:line 5|5(?:번째)? 줄|5행|:5\b)/i,
      );
    });
  });

  it('주어진 사진 경로가 assets 안의 파일이면 빌드 결과에 복사한다', async () => {
    await withTempDirectory(async (directory) => {
      const assetsDirectory = path.join(directory, 'assets');
      await mkdir(assetsDirectory);
      const photo = Buffer.from('test profile image');
      await writeFile(path.join(assetsDirectory, 'profile.jpg'), photo);
      const configPath = await writeConfig(
        directory,
        baseConfig({ profile: { name: '홍길동', headline: '개발자', photo: 'assets/profile.jpg' } }),
      );
      const outputDirectory = path.join(directory, 'dist');

      await buildResume(configPath, outputDirectory);

      assert.deepEqual(await readFile(path.join(outputDirectory, 'assets/profile.jpg')), photo);
      const html = await readFile(path.join(outputDirectory, 'index.html'), 'utf8');
      assert.match(html, /assets\/profile\.jpg/);
    });
  });

  it('주어진 외부 프로필 이미지가 있으면 기존 사진 경로를 검사하거나 복사하지 않고 빌드한다', async () => {
    await withTempDirectory(async (directory) => {
      const configPath = await writeConfig(
        directory,
        baseConfig({
          profile: {
            name: '홍길동',
            headline: '개발자',
            image: { url: 'https://images.example.com/profile.jpg', visibility: 'y' },
            photo: '../private.jpg',
          },
        }),
      );
      const outputDirectory = path.join(directory, 'dist');

      await buildResume(configPath, outputDirectory);

      const html = await readFile(path.join(outputDirectory, 'index.html'), 'utf8');
      assert.match(html, /src="https:\/\/images\.example\.com\/profile\.jpg"/);
      await assert.rejects(readFile(path.join(outputDirectory, 'assets', 'profile.jpg')));
    });
  });

  it('주어진 assets 디렉터리 밖의 사진 경로를 빌드하면 오류를 던진다', async () => {
    await withTempDirectory(async (directory) => {
      await writeFile(path.join(directory, 'private.jpg'), 'private');
      const configPath = await writeConfig(
        directory,
        baseConfig({ profile: { name: '홍길동', headline: '개발자', photo: '../private.jpg' } }),
      );

      await assert.rejects(buildResume(configPath, path.join(directory, 'dist')));
    });
  });

  it('주어진 assets 내부에서 외부 파일을 가리키는 심볼릭 링크를 빌드하면 오류를 던진다', async () => {
    await withTempDirectory(async (directory) => {
      const assetsDirectory = path.join(directory, 'assets');
      await mkdir(assetsDirectory);
      const privateImage = path.join(directory, 'private.jpg');
      await writeFile(privateImage, 'private');
      await symlink(privateImage, path.join(assetsDirectory, 'profile.jpg'));
      const configPath = await writeConfig(
        directory,
        baseConfig({ profile: { name: '홍길동', headline: '개발자', photo: 'assets/profile.jpg' } }),
      );

      await assert.rejects(buildResume(configPath, path.join(directory, 'dist')));
    });
  });

  it('주어진 기존 출력 폴더와 잘못된 설정으로 빌드하면 기존 파일을 보존한다', async () => {
    await withTempDirectory(async (directory) => {
      const outputDirectory = path.join(directory, 'dist');
      await mkdir(outputDirectory);
      await writeFile(path.join(outputDirectory, 'index.html'), 'previous build');
      await writeFile(path.join(outputDirectory, 'sentinel.txt'), 'keep this file');
      const configPath = await writeConfig(
        directory,
        baseConfig({ theme: 'unsupported-theme' }),
      );

      await assert.rejects(buildResume(configPath, outputDirectory));

      assert.equal(await readFile(path.join(outputDirectory, 'index.html'), 'utf8'), 'previous build');
      assert.equal(await readFile(path.join(outputDirectory, 'sentinel.txt'), 'utf8'), 'keep this file');
    });
  });
});
