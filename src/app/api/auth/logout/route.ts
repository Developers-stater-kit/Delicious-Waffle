import { NextResponse } from 'next/server';
import { SESSION_COOKIE_NAME } from '@/lib/security/auth';

export async function POST() {
  const response = NextResponse.json({ authenticated: false });
  response.cookies.set({
    name: SESSION_COOKIE_NAME,
    value: '',
    httpOnly: true,
    path: '/',
    maxAge: 0,
  });
  return response;
}
