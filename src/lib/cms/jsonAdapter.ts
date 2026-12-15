import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { CONTENT_DIR, resolveSafeContentPath } from '@/lib/security/safePath';
import type { CollectionName } from './types';

const COLLECTION_FILES: Record<CollectionName, string> = {
  site: 'site.json',
  signatures: 'signatures.json',
  menu: 'menu.json',
  reviews: 'reviews.json',
  instagram: 'instagram.json',
  orders: 'orders.json',
  newsletter: 'newsletter.json',
};

export async function readJsonCollection<T>(collection: CollectionName): Promise<T> {
  const filePath = resolveSafeContentPath(COLLECTION_FILES[collection]);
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
  await fs.mkdir(CONTENT_DIR, { recursive: true });
  const targetPath = resolveSafeContentPath(COLLECTION_FILES[collection]);
  const tempPath = path.join(
    CONTENT_DIR,
    `.${COLLECTION_FILES[collection]}.${crypto.randomUUID()}.tmp`
  );
  const serialized = JSON.stringify(data, null, 2) + '\n';
  await fs.writeFile(tempPath, serialized, 'utf-8');
  await fs.rename(tempPath, targetPath);
}
