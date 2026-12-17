import {
  copyFile,
  lstat,
  mkdir,
  mkdtemp,
  open,
  readFile,
  realpath,
  rename,
  rm,
  writeFile,
} from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import path from 'node:path';
import { renderResume, themeStyles } from './render.js';
import { ResumeValidationError, validateResume } from './validate.js';
import { findJsonLine, findJsonSyntaxLine } from './json-location.js';
import type { Resume } from './types.js';

interface PhotoAsset {
  sourcePath: string;
  relativePath: string;
}

function isNodeErrorWithCode(error: unknown, code: string): boolean {
  if (typeof error !== 'object') {
    return false;
  }
  if (error === null) {
    return false;
  }
  if (!('code' in error)) {
    return false;
  }
  return error.code === code;
}

async function pathExists(targetPath: string): Promise<boolean> {
  try {
    await lstat(targetPath);
    return true;
  } catch (error) {
    if (isNodeErrorWithCode(error, 'ENOENT')) {
      return false;
    }
    throw error;
  }
}

async function resolveThroughRealParent(targetPath: string): Promise<string> {
  const absolutePath = path.resolve(targetPath);
  let currentPath = absolutePath;
  const missingParts: string[] = [];

  while (true) {
    try {
      await lstat(currentPath);
      break;
    } catch (error) {
      if (!isNodeErrorWithCode(error, 'ENOENT')) {
        throw error;
      }
      const parentPath = path.dirname(currentPath);
      if (parentPath === currentPath) {
        throw error;
      }
      missingParts.unshift(path.basename(currentPath));
      currentPath = parentPath;
    }
  }

  const realParentPath = await realpath(currentPath);
  return path.resolve(realParentPath, ...missingParts);
}

function isPathInside(parentPath: string, childPath: string): boolean {
  const relativePath = path.relative(parentPath, childPath);
  if (relativePath.length === 0) {
    return true;
  }
  if (relativePath === '..') {
    return false;
  }
  if (relativePath.startsWith(`..${path.sep}`)) {
    return false;
  }
  if (path.isAbsolute(relativePath)) {
    return false;
  }
  return true;
}

function pathsOverlap(firstPath: string, secondPath: string): boolean {
  if (isPathInside(firstPath, secondPath)) {
    return true;
  }
  return isPathInside(secondPath, firstPath);
}

function ensureOutputDoesNotOverlapInputs(
  outputPath: string,
  configPath: string,
  assetsPath: string,
): void {
  if (pathsOverlap(outputPath, configPath)) {
    throw new Error('출력 폴더가 설정 파일을 포함하거나 겹치면 안 됩니다.');
  }
  if (pathsOverlap(outputPath, assetsPath)) {
    throw new Error('출력 폴더가 assets 폴더를 포함하거나 겹치면 안 됩니다.');
  }
}

function isAllowedPhotoExtension(photoPath: string): boolean {
  const extension = path.extname(photoPath).toLowerCase();
  if (extension === '.jpg') {
    return true;
  }
  if (extension === '.jpeg') {
    return true;
  }
  if (extension === '.png') {
    return true;
  }
  if (extension === '.gif') {
    return true;
  }
  if (extension === '.webp') {
    return true;
  }
  return extension === '.avif';
}

function isSafePhotoPath(photoPath: string): boolean {
  if (photoPath.startsWith('assets/') === false) {
    return false;
  }
  if (photoPath.includes('\\')) {
    return false;
  }
  if (photoPath.includes('\0')) {
    return false;
  }
  if (path.isAbsolute(photoPath)) {
    return false;
  }
  const segments = photoPath.split('/');
  for (const segment of segments) {
    if (segment.length === 0) {
      return false;
    }
    if (segment === '.' || segment === '..') {
      return false;
    }
  }
  return isAllowedPhotoExtension(photoPath);
}

async function validatePhotoAsset(
  configDirectory: string,
  photoPath: string | undefined,
): Promise<PhotoAsset | undefined> {
  if (photoPath === undefined) {
    return undefined;
  }
  if (isSafePhotoPath(photoPath) === false) {
    throw new Error(
      'profile.photo는 assets 폴더 안의 JPG, PNG, GIF, WebP 또는 AVIF 파일이어야 합니다.',
    );
  }

  const assetsPath = path.join(configDirectory, 'assets');
  const assetsInfo = await lstat(assetsPath);
  if (assetsInfo.isSymbolicLink()) {
    throw new Error('assets 폴더 자체는 심볼릭 링크일 수 없습니다.');
  }
  if (assetsInfo.isDirectory() === false) {
    throw new Error('assets 경로는 폴더여야 합니다.');
  }

  const assetsRealPath = await realpath(assetsPath);
  if (isPathInside(configDirectory, assetsRealPath) === false) {
    throw new Error('assets 폴더가 설정 파일 폴더 밖을 가리킵니다.');
  }

  const sourcePath = path.resolve(configDirectory, photoPath);
  if (isPathInside(assetsPath, sourcePath) === false) {
    throw new Error('profile.photo는 assets 폴더 안에 있어야 합니다.');
  }

  const photoInfo = await lstat(sourcePath);
  if (photoInfo.isSymbolicLink()) {
    throw new Error('profile.photo 파일은 심볼릭 링크일 수 없습니다.');
  }
  if (photoInfo.isFile() === false) {
    throw new Error('profile.photo는 일반 파일이어야 합니다.');
  }

  const photoRealPath = await realpath(sourcePath);
  if (isPathInside(assetsRealPath, photoRealPath) === false) {
    throw new Error('profile.photo가 assets 폴더 밖을 가리킵니다.');
  }

  return { sourcePath, relativePath: photoPath };
}

function stripLineComments(json: string): string {
  let result = '';
  let inString = false;
  let escaped = false;
  let inComment = false;

  for (let index = 0; index < json.length; index += 1) {
    const char = json[index];
    if (inComment) {
      if (char === '\n' || char === '\r') {
        inComment = false;
        result += char;
      } else {
        result += ' ';
      }
      continue;
    }
    if (inString) {
      result += char;
      if (escaped) {
        escaped = false;
      } else if (char === '\\') {
        escaped = true;
      } else if (char === '"') {
        inString = false;
      }
      continue;
    }
    if (char === '"') {
      inString = true;
    } else if (char === '/' && json[index + 1] === '/') {
      inComment = true;
      result += '  ';
      index += 1;
      continue;
    }
    result += char;
  }
  return result;
}

function parseResumeJson(configPath: string, json: string): Resume {
  let input: unknown;
  const cleaned = stripLineComments(json);
  try {
    input = JSON.parse(cleaned) as unknown;
  } catch (error) {
    let detail = 'JSON 문법을 확인해 주세요.';
    if (error instanceof Error) {
      detail = error.message;
    }
    const line = findJsonSyntaxLine(cleaned);
    const location = `${path.basename(configPath)}:${line}`;
    throw new Error(`${location} JSON 파싱 오류: ${detail}`);
  }
  try {
    return validateResume(input);
  } catch (error) {
    if (error instanceof ResumeValidationError) {
      const line = findJsonLine(cleaned, error.field);
      throw new Error(`${path.basename(configPath)}:${line} ${error.message}`);
    }
    throw error;
  }
}

async function ensureOutputCanBeReplaced(outputPath: string): Promise<void> {
  if (await pathExists(outputPath) === false) {
    return;
  }
  const outputInfo = await lstat(outputPath);
  if (outputInfo.isSymbolicLink()) {
    throw new Error('출력 경로는 심볼릭 링크일 수 없습니다.');
  }
  if (outputInfo.isDirectory() === false) {
    throw new Error('출력 경로가 이미 존재하면 폴더여야 합니다.');
  }
}

async function writeBuildFiles(
  stagingPath: string,
  resume: Resume,
  photo: PhotoAsset | undefined,
): Promise<void> {
  await writeFile(path.join(stagingPath, 'index.html'), renderResume(resume), 'utf8');
  await writeFile(path.join(stagingPath, 'styles.css'), themeStyles(resume.theme), 'utf8');

  if (photo === undefined) {
    return;
  }
  const destinationPath = path.join(stagingPath, photo.relativePath);
  await mkdir(path.dirname(destinationPath), { recursive: true });
  await copyFile(photo.sourcePath, destinationPath);
}

async function replaceOutputDirectory(
  stagingPath: string,
  outputPath: string,
): Promise<void> {
  const backupPath = `${outputPath}.backup-${randomUUID()}`;
  let movedExistingOutput = false;

  try {
    await ensureOutputCanBeReplaced(outputPath);
    if (await pathExists(outputPath)) {
      await rename(outputPath, backupPath);
      movedExistingOutput = true;
    }
    await rename(stagingPath, outputPath);
  } catch (error) {
    if (movedExistingOutput) {
      try {
        await rename(backupPath, outputPath);
      } catch (restoreError) {
        throw new AggregateError(
          [error, restoreError],
          `빌드 출력을 교체하지 못했고 기존 출력도 복원하지 못했습니다: ${outputPath}`,
        );
      }
    }
    throw error;
  }

  if (movedExistingOutput) {
    await rm(backupPath, { recursive: true, force: true });
  }
}

export async function buildResume(configPath: string, outputDir: string): Promise<void> {
  const realConfigPath = await realpath(path.resolve(configPath));
  const configInfo = await lstat(realConfigPath);
  if (configInfo.isFile() === false) {
    throw new Error('설정 경로는 파일이어야 합니다.');
  }

  const configDirectory = path.dirname(realConfigPath);
  const input = await readFile(realConfigPath, 'utf8');
  const resume = parseResumeJson(realConfigPath, input);
  let photo: PhotoAsset | undefined;
  if (resume.profile.image === undefined) {
    photo = await validatePhotoAsset(configDirectory, resume.profile.photo);
  }

  const requestedOutputPath = path.resolve(outputDir);
  if (await pathExists(requestedOutputPath)) {
    const requestedOutputInfo = await lstat(requestedOutputPath);
    if (requestedOutputInfo.isSymbolicLink()) {
      throw new Error('출력 경로는 심볼릭 링크일 수 없습니다.');
    }
  }
  const outputPath = await resolveThroughRealParent(requestedOutputPath);
  const assetsPath = path.join(configDirectory, 'assets');
  ensureOutputDoesNotOverlapInputs(outputPath, realConfigPath, assetsPath);
  const realAssetsPath = await resolveThroughRealParent(assetsPath);
  ensureOutputDoesNotOverlapInputs(outputPath, realConfigPath, realAssetsPath);
  await ensureOutputCanBeReplaced(outputPath);

  const outputParent = path.dirname(outputPath);
  await mkdir(outputParent, { recursive: true });
  const lockPath = `${outputPath}.lock`;
  let lockHandle;
  try {
    lockHandle = await open(lockPath, 'wx');
  } catch (error) {
    if (isNodeErrorWithCode(error, 'EEXIST')) {
      throw new Error(`같은 출력 경로의 빌드가 이미 진행 중입니다: ${outputPath}`);
    }
    throw error;
  }

  let stagingPath: string | undefined;
  try {
    const stagingPrefix = path.join(outputParent, `.${path.basename(outputPath)}.stage-`);
    stagingPath = await mkdtemp(stagingPrefix);
    await writeBuildFiles(stagingPath, resume, photo);
    await replaceOutputDirectory(stagingPath, outputPath);
    stagingPath = undefined;
  } finally {
    if (stagingPath !== undefined) {
      await rm(stagingPath, { recursive: true, force: true });
    }
    await lockHandle.close();
    await rm(lockPath, { force: true });
  }
}

// A working directory also contains inputs, so replace only generated files.
export async function buildResumeInPlace(configPath: string, outputDir: string): Promise<void> {
  const outputPath = await realpath(path.resolve(outputDir));
  const realConfigPath = await realpath(path.resolve(configPath));
  const lockPath = path.join(outputPath, '.resume-build.lock');
  let lockHandle;
  try {
    lockHandle = await open(lockPath, 'wx');
  } catch (error) {
    if (isNodeErrorWithCode(error, 'EEXIST')) {
      throw new Error(`같은 출력 경로의 빌드가 이미 진행 중입니다: ${outputPath}`);
    }
    throw error;
  }
  let stagingPath: string | undefined;
  let preserveStaging = false;
  try {
    stagingPath = await mkdtemp(path.join(outputPath, '.resume-stage-'));
    const stagedOutput = path.join(stagingPath, 'output');
    await buildResume(realConfigPath, stagedOutput);
    const resume = parseResumeJson(realConfigPath, await readFile(realConfigPath, 'utf8'));
    const files = ['index.html', 'styles.css'];
    if (resume.profile.image === undefined && resume.profile.photo !== undefined) {
      const source = path.resolve(path.dirname(realConfigPath), resume.profile.photo);
      const destination = path.resolve(outputPath, resume.profile.photo);
      if (source !== destination) {
        files.push(resume.profile.photo);
      }
    }
    const backedUp: string[] = [];
    const installed: string[] = [];
    try {
      for (const file of files) {
        const destination = path.join(outputPath, file);
        const parent = path.dirname(destination);
        await mkdir(parent, { recursive: true });
        if (await realpath(parent) !== parent) {
          throw new Error('출력 파일의 상위 폴더는 심볼릭 링크일 수 없습니다.');
        }
        if (destination === realConfigPath) {
          throw new Error('출력 파일이 설정 파일과 겹칩니다.');
        }
        if (await pathExists(destination)) {
          const info = await lstat(destination);
          if (info.isFile() === false) {
            throw new Error(`출력 파일은 일반 파일이어야 합니다: ${destination}`);
          }
          const backup = path.join(stagingPath, 'backup', file);
          await mkdir(path.dirname(backup), { recursive: true });
          await rename(destination, backup);
          backedUp.push(file);
        }
        await rename(path.join(stagedOutput, file), destination);
        installed.push(file);
      }
    } catch (error) {
      try {
        for (const file of installed.reverse()) {
          await rm(path.join(outputPath, file), { force: true });
        }
        for (const file of backedUp.reverse()) {
          await rename(path.join(stagingPath, 'backup', file), path.join(outputPath, file));
        }
      } catch (restoreError) {
        preserveStaging = true;
        throw new AggregateError(
          [error, restoreError],
          `빌드 출력을 복원하지 못했습니다. 백업 경로: ${path.join(stagingPath, 'backup')}. 원인: ${String(error)}. 복원 오류: ${String(restoreError)}`,
        );
      }
      throw error;
    }
  } finally {
    if (stagingPath !== undefined && preserveStaging === false) {
      await rm(stagingPath, { recursive: true, force: true });
    }
    await lockHandle.close();
    await rm(lockPath, { force: true });
  }
}
