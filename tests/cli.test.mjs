import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, it } from 'node:test';

const cliPath = fileURLToPath(new URL('../.build/src/cli.js', import.meta.url));

async function withTempDirectory(run) {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'resume-cli-'));
  try {
    await run(directory);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}

function assertFailureAtConfigLine(result, line) {
  assert.notEqual(result.status, 0);
  const output = `${result.stderr}\n${result.stdout}`;
  assert.match(output, /빌드 실패/);
  assert.match(output, /resume\.json/);
  const lineIndicators = [
    new RegExp(`\\bline\\s+${line}\\b`, 'i'),
    new RegExp(`\\b${line}\\s*(?:번째)?\\s*(?:줄|행)`),
    new RegExp(`resume\\.json:${line}(?::|\\b)`),
  ];
  assert.ok(
    lineIndicators.some((pattern) => pattern.test(output)),
    `오류에 resume.json ${line}행 위치가 표시되어야 함: ${output}`,
  );
}

describe('cli', () => {
  it('현재 폴더에서 사용자 설정으로 빌드하면 루트 산출물을 만들고 입력 파일을 보존한다', async () => {
    await withTempDirectory(async (directory) => {
      const config = JSON.stringify({
        theme: 'minimal',
        profile: { name: 'CLI 사용자', headline: 'Backend Developer' },
      });
      await writeFile(
        path.join(directory, 'custom.json'),
        config,
      );
      await writeFile(path.join(directory, 'keep.txt'), '기존 파일');

      const result = spawnSync(process.execPath, [cliPath, '--config', 'custom.json'], {
        cwd: directory,
        encoding: 'utf8',
      });

      assert.equal(result.status, 0, result.stderr || result.stdout);
      const html = await readFile(path.join(directory, 'index.html'), 'utf8');
      const css = await readFile(path.join(directory, 'styles.css'), 'utf8');
      assert.match(html, /CLI 사용자/);
      assert.ok(css.length > 0);
      assert.equal(await readFile(path.join(directory, 'custom.json'), 'utf8'), config);
      assert.equal(await readFile(path.join(directory, 'keep.txt'), 'utf8'), '기존 파일');
      await assert.rejects(readFile(path.join(directory, 'dist', 'index.html')));
    });
  });

  it('다시 빌드하면 루트 산출물만 갱신하고 설정과 기존 파일을 보존한다', async () => {
    await withTempDirectory(async (directory) => {
      const configPath = path.join(directory, 'resume.json');
      const oldConfig = JSON.stringify({
        theme: 'minimal',
        profile: { name: '이전 이름', headline: 'Backend Developer' },
      });
      await writeFile(configPath, oldConfig);
      await writeFile(path.join(directory, 'index.html'), '이전 페이지');
      await writeFile(path.join(directory, 'styles.css'), '이전 스타일');
      await writeFile(path.join(directory, 'notes.txt'), '보존할 메모');

      const firstBuild = spawnSync(process.execPath, [cliPath], {
        cwd: directory,
        encoding: 'utf8',
      });
      assert.equal(firstBuild.status, 0, firstBuild.stderr || firstBuild.stdout);
      const firstCss = await readFile(path.join(directory, 'styles.css'), 'utf8');

      const newConfig = JSON.stringify({
        theme: 'swiss',
        profile: { name: '새 이름', headline: 'Backend Developer' },
      });
      await writeFile(configPath, newConfig);
      const secondBuild = spawnSync(process.execPath, [cliPath], {
        cwd: directory,
        encoding: 'utf8',
      });

      assert.equal(secondBuild.status, 0, secondBuild.stderr || secondBuild.stdout);
      const html = await readFile(path.join(directory, 'index.html'), 'utf8');
      const css = await readFile(path.join(directory, 'styles.css'), 'utf8');
      assert.match(html, /새 이름/);
      assert.doesNotMatch(html, /이전 이름/);
      assert.notEqual(css, firstCss);
      assert.equal(await readFile(configPath, 'utf8'), newConfig);
      assert.equal(await readFile(path.join(directory, 'notes.txt'), 'utf8'), '보존할 메모');
    });
  });

  it('루트 설정의 로컬 사진을 빌드해도 원본 사진을 보존한다', async () => {
    await withTempDirectory(async (directory) => {
      const assetsDirectory = path.join(directory, 'assets');
      await mkdir(assetsDirectory);
      const photo = Buffer.from('테스트 프로필 사진');
      await writeFile(path.join(assetsDirectory, 'profile.png'), photo);
      await writeFile(path.join(directory, 'resume.json'), JSON.stringify({
        theme: 'minimal',
        profile: {
          name: '사진 사용자',
          headline: 'Backend Developer',
          photo: 'assets/profile.png',
        },
      }));

      const result = spawnSync(process.execPath, [cliPath], {
        cwd: directory,
        encoding: 'utf8',
      });

      assert.equal(result.status, 0, result.stderr || result.stdout);
      const html = await readFile(path.join(directory, 'index.html'), 'utf8');
      assert.match(html, /assets\/profile\.png/);
      assert.deepEqual(await readFile(path.join(assetsDirectory, 'profile.png')), photo);
      await readFile(path.join(directory, 'styles.css'), 'utf8');
    });
  });

  it('다른 폴더의 설정과 사진으로 실행해도 현재 폴더에 빌드한다', async () => {
    await withTempDirectory(async (directory) => {
      const workspace = path.join(directory, 'site');
      const configDirectory = path.join(directory, 'config');
      const configAssetsDirectory = path.join(configDirectory, 'assets');
      await mkdir(workspace);
      await mkdir(configAssetsDirectory, { recursive: true });
      await writeFile(path.join(workspace, 'README.md'), '사이트 메모');
      const photo = Buffer.from('외부 설정의 프로필 사진');
      await writeFile(path.join(configAssetsDirectory, 'profile.webp'), photo);
      const configPath = path.join(configDirectory, 'resume.json');
      const config = JSON.stringify({
        theme: 'minimal',
        profile: {
          name: '외부 설정 사용자',
          headline: 'Backend Developer',
          photo: 'assets/profile.webp',
        },
      });
      await writeFile(configPath, config);

      const result = spawnSync(process.execPath, [
        cliPath,
        '--config',
        path.relative(workspace, configPath),
      ], {
        cwd: workspace,
        encoding: 'utf8',
      });

      assert.equal(result.status, 0, result.stderr || result.stdout);
      const html = await readFile(path.join(workspace, 'index.html'), 'utf8');
      assert.match(html, /외부 설정 사용자/);
      assert.match(html, /assets\/profile\.webp/);
      assert.deepEqual(await readFile(path.join(workspace, 'assets', 'profile.webp')), photo);
      assert.equal(await readFile(path.join(workspace, 'README.md'), 'utf8'), '사이트 메모');
      assert.equal(await readFile(configPath, 'utf8'), config);
      await readFile(path.join(workspace, 'styles.css'), 'utf8');
    });
  });

  it('설정 오류로 실패하면 루트의 이전 산출물과 다른 파일을 보존한다', async () => {
    await withTempDirectory(async (directory) => {
      const configPath = path.join(directory, 'resume.json');
      await writeFile(configPath, JSON.stringify({
        theme: 'unsupported-theme',
        profile: { name: '실패 사용자', headline: 'Backend Developer' },
      }));
      await writeFile(path.join(directory, 'index.html'), '기존 페이지');
      await writeFile(path.join(directory, 'styles.css'), '기존 스타일');
      await writeFile(path.join(directory, 'keep.txt'), '보존할 파일');

      const result = spawnSync(process.execPath, [cliPath], {
        cwd: directory,
        encoding: 'utf8',
      });

      assert.notEqual(result.status, 0);
      assert.equal(await readFile(path.join(directory, 'index.html'), 'utf8'), '기존 페이지');
      assert.equal(await readFile(path.join(directory, 'styles.css'), 'utf8'), '기존 스타일');
      assert.equal(await readFile(path.join(directory, 'keep.txt'), 'utf8'), '보존할 파일');
      assert.ok((await readFile(configPath, 'utf8')).includes('unsupported-theme'));
    });
  });

  it('주어진 지원하지 않는 옵션으로 실행하면 실패 코드로 종료한다', async () => {
    await withTempDirectory(async (directory) => {
      const result = spawnSync(process.execPath, [cliPath, '--not-a-real-option'], {
        cwd: directory,
        encoding: 'utf8',
      });

      assert.notEqual(result.status, 0);
    });
  });

  it('주어진 중첩 배열 항목이 잘못되면 해당 JSON 줄을 표시한다', async () => {
    await withTempDirectory(async (directory) => {
      await writeFile(path.join(directory, 'resume.json'), [
        '{',
        '  "theme": "minimal",',
        '  "profile": { "name": "CLI 사용자", "headline": "Backend Developer" },',
        '  "experience": [',
        '    { "company": "첫 회사", "role": "Developer", "startDate": "2023-01" },',
        '    { "company": "둘째 회사", "startDate": "2024-01" }',
        '  ]',
        '}',
      ].join('\n'));

      const result = spawnSync(process.execPath, [cliPath], {
        cwd: directory,
        encoding: 'utf8',
      });

      assertFailureAtConfigLine(result, 6);
      assert.match(result.stderr, /experience\[1\]\.role/);
    });
  });

  it('주어진 필수 필드가 빠진 프로필을 설정하면 프로필 객체 줄을 표시한다', async () => {
    await withTempDirectory(async (directory) => {
      await writeFile(path.join(directory, 'resume.json'), [
        '{',
        '  "theme": "minimal",',
        '  "profile": {',
        '    "name": "CLI 사용자"',
        '  }',
        '}',
      ].join('\n'));

      const result = spawnSync(process.execPath, [cliPath], {
        cwd: directory,
        encoding: 'utf8',
      });

      assertFailureAtConfigLine(result, 3);
      assert.match(result.stderr, /profile\.headline/);
    });
  });

  it('주어진 JSON 오류 토큰이 앞선 문자열에 있어도 실제 오류 줄을 표시한다', async () => {
    await withTempDirectory(async (directory) => {
      await writeFile(path.join(directory, 'resume.json'), [
        '{',
        '  "theme": "minimal",',
        '  "profile": {',
        '    "headline": "문의: mail @example.com",',
        '    "name": @',
        '  }',
        '}',
      ].join('\n'));

      const result = spawnSync(process.execPath, [cliPath], {
        cwd: directory,
        encoding: 'utf8',
      });

      assertFailureAtConfigLine(result, 5);
      assert.match(result.stderr, /Unexpected token '@'/);
    });
  });

  it('주어진 중복 프로필 키의 이전 값에만 필수 필드가 있으면 마지막 객체 줄을 표시한다', async () => {
    await withTempDirectory(async (directory) => {
      await writeFile(path.join(directory, 'resume.json'), [
        '{',
        '  "theme": "minimal",',
        '  "profile": {',
        '    "name": "이전 프로필",',
        '    "headline": "이전 값에만 있는 필드"',
        '  },',
        '  "profile": {',
        '    "name": "마지막 프로필"',
        '  }',
        '}',
      ].join('\n'));

      const result = spawnSync(process.execPath, [cliPath], {
        cwd: directory,
        encoding: 'utf8',
      });

      assertFailureAtConfigLine(result, 7);
      assert.match(result.stderr, /profile\.headline/);
    });
  });
});
