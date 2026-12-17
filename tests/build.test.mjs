import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, rm, writeFile, symlink } from 'node:fs/promises';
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

  it('여섯 소셜 링크를 모든 테마에서 빌드하면 라벨 왼쪽에 구별되는 로고를 표시한다', async () => {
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
        assert.equal(new Set(logoPaths).size, brandLinks.length, `${theme} 테마에서 여섯 브랜드 로고가 서로 달라야 함`);

        for (const [label, url] of [['Portfolio', 'https://github.com/example'], ['Videos', 'https://youtube.com/@example']]) {
          const content = getAnchorForUrl(html, url);
          assert.ok(content.includes(label), `${label} 링크 텍스트가 유지되어야 함`);
          assert.doesNotMatch(content, /<svg\b[^>]*class="[^"]*\blink-logo\b/);
        }
      }
    });
  });

  it('주어진 JSON 문법이 잘못된 설정 파일을 빌드하면 오류를 던진다', async () => {
    await withTempDirectory(async (directory) => {
      const configPath = path.join(directory, 'resume.json');
      await writeFile(configPath, '{ invalid json');

      await assert.rejects(buildResume(configPath, path.join(directory, 'dist')));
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
