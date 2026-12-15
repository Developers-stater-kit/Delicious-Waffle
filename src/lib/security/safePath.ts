import path from 'node:path';

export const PROJECT_ROOT = process.cwd();
export const CONTENT_DIR = path.resolve(PROJECT_ROOT, 'content');
export const UPLOADS_DIR = path.resolve(PROJECT_ROOT, 'public', 'uploads');

export function resolveSafeContentPath(fileName: string): string {
  const cleanName = path.basename(fileName);
  const resolved = path.resolve(CONTENT_DIR, cleanName);
  if (!resolved.startsWith(CONTENT_DIR + path.sep)) {
    throw new Error('Invalid content path');
  }
  return resolved;
}

export function resolveSafeUploadPath(folder: string, fileName: string): string {
  const safeFolder = folder.replace(/[^a-zA-Z0-9_-]/g, '');
  const safeFile = path.basename(fileName).replace(/[^a-zA-Z0-9._-]/g, '');
  const targetDir = safeFolder
    ? path.resolve(UPLOADS_DIR, safeFolder)
    : UPLOADS_DIR;
  const resolved = path.resolve(targetDir, safeFile);
  if (!resolved.startsWith(UPLOADS_DIR + path.sep)) {
    throw new Error('Invalid upload path');
  }
  return resolved;
}
