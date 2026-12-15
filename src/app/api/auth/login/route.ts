import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  sessionCookieOptions,
  signSessionToken,
  verifyAdminPassword,
} from '@/lib/security/auth';

const loginSchema = z.object({
  password: z.string().min(1).max(128),
});

export async function POST(request: Request) {
  try {
    const body: unknown = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Password is required' },
        { status: 400 }
      );
    }

    if (!verifyAdminPassword(parsed.data.password)) {
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    const token = signSessionToken();
    const isHttps =
      request.headers.get('x-forwarded-proto') === 'https' ||
      request.url.startsWith('https://');
    const response = NextResponse.json({ authenticated: true });
    response.cookies.set({ ...sessionCookieOptions(isHttps), value: token });
    return response;
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}
