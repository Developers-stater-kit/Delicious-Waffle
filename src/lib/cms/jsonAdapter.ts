import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { CONTENT_DIR, resolveSafeContentPath } from '@/lib/security/safePath';
import type { CollectionName } from './types';

const TMP_CONTENT_DIR = path.join(os.tmpdir(), 'delicious-waffle-content');

const COLLECTION_FILES: Record<CollectionName, string> = {
  site: 'site.json',
  signatures: 'signatures.json',
  menu: 'menu.json',
  reviews: 'reviews.json',
  instagram: 'instagram.json',
  orders: 'orders.json',
  newsletter: 'newsletter.json',
};

const READ_ONLY_FS_CODES = new Set(['EROFS', 'EACCES', 'EPERM']);

function resolveTmpContentPath(fileName: string): string {
  const cleanName = path.basename(fileName);
  const resolved = path.resolve(TMP_CONTENT_DIR, cleanName);
  if (!resolved.startsWith(TMP_CONTENT_DIR + path.sep)) {
    throw new Error('Invalid temporary content path');
  }
  return resolved;
}

async function writeAtomicJson(dir: string, targetPath: string, fileName: string, data: unknown) {
  await fs.mkdir(dir, { recursive: true });
  const tempPath = path.join(dir, `.${fileName}.${crypto.randomUUID()}.tmp`);
  const serialized = JSON.stringify(data, null, 2) + '\n';
  await fs.writeFile(tempPath, serialized, 'utf-8');
  await fs.rename(tempPath, targetPath);
}

export async function readJsonCollection<T>(collection: CollectionName): Promise<T> {
  const fileName = COLLECTION_FILES[collection];
  const tmpPath = resolveTmpContentPath(fileName);

  try {
    const rawTmp = await fs.readFile(tmpPath, 'utf-8');
    return JSON.parse(rawTmp) as T;
  } catch (tmpErr) {
    const tmpCode = (tmpErr as NodeJS.ErrnoException).code;
    if (tmpCode && tmpCode !== 'ENOENT') {
      throw tmpErr;
    }
  }

  const filePath = resolveSafeContentPath(fileName);
  try {
    const raw = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(raw) as T;
  } catch (err) {
    const nodeErr = err as NodeJS.ErrnoException;
    if (
      nodeErr.code === 'ENOENT' &&
      (collection === 'orders' || collection === 'newsletter')
    ) {
      return [] as unknown as T;
    }
    throw err;
  }
}

export async function writeJsonCollection<T>(
  collection: CollectionName,
  data: T
): Promise<void> {
  const fileName = COLLECTION_FILES[collection];
  const targetPath = resolveSafeContentPath(fileName);

  try {
    await writeAtomicJson(CONTENT_DIR, targetPath, fileName, data);
  } catch (err) {
    const code = (err as NodeJS.ErrnoException).code;
    if (!code || !READ_ONLY_FS_CODES.has(code)) {
      throw err;
    }
    // Serverless deployments (e.g. Vercel) mount the bundle read-only; fall back to /tmp.
    const tmpTargetPath = resolveTmpContentPath(fileName);
    await writeAtomicJson(TMP_CONTENT_DIR, tmpTargetPath, fileName, data);
  }
}
