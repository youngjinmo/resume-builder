import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { buildResume } from './build.js';

interface CliOptions {
  configPath: string;
  help: boolean;
}

function parseArguments(args: string[]): CliOptions {
  if (args.includes('--help')) {
    return { configPath: 'resume.json', help: true };
  }

  let configPath = 'resume.json';
  for (let index = 0; index < args.length; index += 1) {
    const argument = args[index];
    if (argument === undefined) {
      continue;
    }
    if (argument === '--config') {
      const value = args[index + 1];
      if (value === undefined) {
        throw new Error('--config 뒤에 설정 파일 경로를 입력하세요.');
      }
      if (value.startsWith('--')) {
        throw new Error('--config 뒤에 설정 파일 경로를 입력하세요.');
      }
      if (value.length === 0) {
        throw new Error('--config 경로는 비어 있을 수 없습니다.');
      }
      configPath = value;
      index += 1;
      continue;
    }
    if (argument.startsWith('-')) {
      throw new Error(`지원하지 않는 옵션입니다: ${argument}`);
    }
    throw new Error(`예상하지 못한 인자입니다: ${argument}`);
  }
  return { configPath, help: false };
}

function printHelp(): void {
  process.stdout.write(
    [
      'Usage: resume-framework [--config <path>] [--help]',
      '',
      'Options:',
      '  --config <path>  JSON 설정 파일 (기본값: ./resume.json)',
      '  --help           사용법을 표시합니다.',
      '',
      '기본 출력 경로는 ./dist 입니다.',
      '',
    ].join('\n'),
  );
}

function errorMessage(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }
  return String(error);
}

async function main(): Promise<void> {
  const options = parseArguments(process.argv.slice(2));
  if (options.help) {
    printHelp();
    return;
  }

  const configPath = path.resolve(process.cwd(), options.configPath);
  const outputPath = path.resolve(process.cwd(), 'dist');
  await buildResume(configPath, outputPath);
  process.stdout.write(`이력서를 빌드했습니다: ${outputPath}\n`);
}

function isDirectExecution(): boolean {
  const entryPath = process.argv[1];
  if (entryPath === undefined) {
    return false;
  }
  return pathToFileURL(path.resolve(entryPath)).href === import.meta.url;
}

if (isDirectExecution()) {
  main().catch((error: unknown) => {
    process.stderr.write(`빌드 실패: ${errorMessage(error)}\n`);
    process.exitCode = 1;
  });
}
