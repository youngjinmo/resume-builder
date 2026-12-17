import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, rm, writeFile, symlink } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { describe, it } from 'node:test';
import { buildResume } from '../.build/src/build.js';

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
      for (const theme of ['minimal', 'executive', 'studio', 'editorial', 'prism', 'github', 'swiss', 'letterpress', 'ledger']) {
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
