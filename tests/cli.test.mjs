import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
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

describe('cli', () => {
  it('주어진 현재 폴더의 사용자 설정 경로로 실행하면 정적 페이지를 빌드한다', async () => {
    await withTempDirectory(async (directory) => {
      await writeFile(
        path.join(directory, 'custom.json'),
        JSON.stringify({
          theme: 'minimal',
          profile: { name: 'CLI 사용자', headline: 'Backend Developer' },
        }),
      );

      const result = spawnSync(process.execPath, [cliPath, '--config', 'custom.json'], {
        cwd: directory,
        encoding: 'utf8',
      });

      assert.equal(result.status, 0, result.stderr || result.stdout);
      const html = await readFile(path.join(directory, 'dist', 'index.html'), 'utf8');
      assert.match(html, /CLI 사용자/);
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
});
