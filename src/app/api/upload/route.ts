import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { NextResponse } from 'next/server';
import sharp from 'sharp';
import { isAdminAuthenticated } from '@/lib/security/auth';
import { resolveSafeUploadPath, UPLOADS_DIR } from '@/lib/security/safePath';

const MAX_FILE_BYTES = 8 * 1024 * 1024; // 8 MB
const ALLOWED_FOLDERS = new Set(['hero', 'signatures', 'menu', 'about', 'instagram', 'starter']);
const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);

function hasValidImageMagicBytes(buf: Buffer): boolean {
  if (buf.length < 12) return false;
  const isJpeg = buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  const isPng =
    buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  const isWebp =
    buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buf.subarray(8, 12).toString('ascii') === 'WEBP';
  const isIsoBase = buf.subarray(4, 8).toString('ascii') === 'ftyp';
  return isJpeg || isPng || isWebp || isIsoBase;
}

async function listFolderImages(folder: string): Promise<Array<{ url: string; folder: string; name: string }>> {
  const dir = path.resolve(UPLOADS_DIR, folder);
  try {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    return entries
      .filter((entry) => entry.isFile() && /\.(webp|avif|png|jpe?g)$/i.test(entry.name))
      .map((entry) => ({
        url: `/uploads/${folder}/${entry.name}`,
        folder,
        name: entry.name,
      }));
  } catch {
    return [];
  }
}

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const folders = Array.from(ALLOWED_FOLDERS);
  const grouped = await Promise.all(folders.map((folder) => listFolderImages(folder)));
  return NextResponse.json({ files: grouped.flat() });
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get('file');
    const folderRaw = String(formData.get('folder') || 'menu').toLowerCase();
    const folder = ALLOWED_FOLDERS.has(folderRaw) ? folderRaw : 'menu';

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'Image file is required' }, { status: 400 });
    }

    if (!ALLOWED_MIME.has(file.type)) {
      return NextResponse.json(
        { error: 'Only JPEG, PNG, WebP, or AVIF images are allowed' },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_BYTES) {
      return NextResponse.json({ error: 'Image exceeds 8 MB limit' }, { status: 400 });
    }

    const inputBuffer = Buffer.from(await file.arrayBuffer());
    if (!hasValidImageMagicBytes(inputBuffer)) {
      return NextResponse.json({ error: 'Invalid image binary signature' }, { status: 400 });
    }

    const baseName = file.name
      .replace(/\.[^/.]+$/, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 32);

    const outputFileName = `${baseName || 'waffle'}-${crypto.randomBytes(4).toString('hex')}.webp`;
    const targetPath = resolveSafeUploadPath(folder, outputFileName);
    await fs.mkdir(path.dirname(targetPath), { recursive: true });

    // Strip EXIF/metadata and normalize to crisp WebP for fast page loads
    await sharp(inputBuffer)
      .rotate()
      .resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 84 })
      .toFile(targetPath);

    return NextResponse.json(
      {
        url: `/uploads/${folder}/${outputFileName}`,
        folder,
        name: outputFileName,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: 'Image upload failed' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const url = new URL(request.url);
  const folder = url.searchParams.get('folder') || '';
  const name = url.searchParams.get('name') || '';

  if (!ALLOWED_FOLDERS.has(folder) || folder === 'starter' || !name) {
    return NextResponse.json({ error: 'Invalid media target' }, { status: 400 });
  }

  try {
    const targetPath = resolveSafeUploadPath(folder, name);
    await fs.unlink(targetPath);
    return NextResponse.json({ deleted: `/uploads/${folder}/${name}` });
  } catch {
    return NextResponse.json({ error: 'Media file not found' }, { status: 404 });
  }
}
