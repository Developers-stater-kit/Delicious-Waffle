import crypto from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCollection, saveCollection } from '@/lib/cms/repository';
import {
  instagramCreateSchema,
  instagramPostSchema,
  menuItemCreateSchema,
  menuItemSchema,
  reviewCreateSchema,
  reviewItemSchema,
  signatureWaffleSchema,
  siteConfigSchema,
} from '@/lib/cms/schemas';
import type { CollectionName } from '@/lib/cms/types';
import { isAdminAuthenticated } from '@/lib/security/auth';

const PUBLIC_READABLE = new Set<CollectionName>([
  'site',
  'signatures',
  'menu',
  'reviews',
  'instagram',
]);

const ADMIN_ONLY = new Set<CollectionName>(['orders', 'newsletter']);

const MUTABLE_LIST_SCHEMAS = {
  menu: { create: menuItemCreateSchema, full: menuItemSchema },
  reviews: { create: reviewCreateSchema, full: reviewItemSchema },
  instagram: { create: instagramCreateSchema, full: instagramPostSchema },
  signatures: { create: signatureWaffleSchema, full: signatureWaffleSchema },
} as const;

type MutableListCollection = keyof typeof MUTABLE_LIST_SCHEMAS;

function isValidCollection(name: string): name is CollectionName {
  return PUBLIC_READABLE.has(name as CollectionName) || ADMIN_ONLY.has(name as CollectionName);
}

function isMutableList(name: string): name is MutableListCollection {
  return name in MUTABLE_LIST_SCHEMAS;
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ collection: string }> }
) {
  const { collection } = await context.params;
  if (!isValidCollection(collection)) {
    return NextResponse.json({ error: 'Unknown collection' }, { status: 404 });
  }

  if (ADMIN_ONLY.has(collection) && !(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const data = await getCollection(collection);
  return NextResponse.json({ data });
}

export async function POST(
  request: Request,
  context: { params: Promise<{ collection: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { collection } = await context.params;
  if (!isMutableList(collection)) {
    return NextResponse.json({ error: 'Collection does not support item creation' }, { status: 400 });
  }

  try {
    const body: unknown = await request.json();
    const parsed = MUTABLE_LIST_SCHEMAS[collection].create.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', issues: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const existing = await getCollection<Array<{ id: string; order?: number }>>(collection);
    const id =
      'id' in parsed.data && parsed.data.id
        ? parsed.data.id
        : `${collection}-${crypto.randomUUID().slice(0, 8)}`;

    if (existing.some((item) => item.id === id)) {
      return NextResponse.json({ error: 'Duplicate ID' }, { status: 409 });
    }

    const created = {
      ...parsed.data,
      id,
      order: parsed.data.order ?? existing.length + 1,
    };

    await saveCollection(collection, [...existing, created]);
    revalidatePath('/');
    return NextResponse.json({ data: created }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ collection: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { collection } = await context.params;
  try {
    const body: unknown = await request.json();

    if (collection === 'site') {
      const parsed = siteConfigSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { error: 'Validation failed', issues: parsed.error.flatten() },
          { status: 400 }
        );
      }
      await saveCollection('site', parsed.data);
      revalidatePath('/');
      return NextResponse.json({ data: parsed.data });
    }

    if (!isMutableList(collection)) {
      return NextResponse.json({ error: 'Unsupported collection' }, { status: 400 });
    }

    const arraySchema = z.array(MUTABLE_LIST_SCHEMAS[collection].full);
    const parsed = arraySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', issues: parsed.error.flatten() },
        { status: 400 }
      );
    }

    await saveCollection(collection, parsed.data);
    revalidatePath('/');
    return NextResponse.json({ data: parsed.data });
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ collection: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { collection } = await context.params;
  if (!isMutableList(collection)) {
    return NextResponse.json({ error: 'Unsupported collection' }, { status: 400 });
  }

  try {
    const body: unknown = await request.json();
    const parsed = MUTABLE_LIST_SCHEMAS[collection].full.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Validation failed', issues: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const existing = await getCollection<Array<{ id: string }>>(collection);
    const index = existing.findIndex((item) => item.id === parsed.data.id);
    if (index === -1) {
      return NextResponse.json({ error: 'Item not found' }, { status: 404 });
    }

    const updated = [...existing];
    updated[index] = parsed.data;
    await saveCollection(collection, updated);
    revalidatePath('/');
    return NextResponse.json({ data: parsed.data });
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ collection: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { collection } = await context.params;
  if (!isMutableList(collection) || collection === 'signatures') {
    return NextResponse.json(
      { error: 'Deletion not supported for this collection' },
      { status: 400 }
    );
  }

  const url = new URL(request.url);
  const id = url.searchParams.get('id');
  if (!id || !/^[a-zA-Z0-9_-]+$/.test(id)) {
    return NextResponse.json({ error: 'Valid item id query param required' }, { status: 400 });
  }

  const existing = await getCollection<Array<{ id: string }>>(collection);
  const filtered = existing.filter((item) => item.id !== id);
  if (filtered.length === existing.length) {
    return NextResponse.json({ error: 'Item not found' }, { status: 404 });
  }

  await saveCollection(collection, filtered);
  revalidatePath('/');
  return NextResponse.json({ deleted: id });
}
