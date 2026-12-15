import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { appendNewsletterRecord, getCollection } from '@/lib/cms/repository';
import { newsletterSchema } from '@/lib/cms/schemas';
import type { NewsletterRecord } from '@/lib/cms/types';
import { isAdminAuthenticated } from '@/lib/security/auth';

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const subscribers = await getCollection<NewsletterRecord[]>('newsletter');
  return NextResponse.json({ data: subscribers });
}

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const parsed = newsletterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Please enter a valid email address' },
        { status: 400 }
      );
    }

    const result = await appendNewsletterRecord({
      id: `sub-${crypto.randomUUID().slice(0, 8)}`,
      email: parsed.data.email.toLowerCase(),
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json(
      {
        subscribed: true,
        message: result.duplicate
          ? 'You are already on the drop list.'
          : 'You are on the drop list.',
      },
      { status: result.duplicate ? 200 : 201 }
    );
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}
