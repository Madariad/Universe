import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';
import { SESSION_COOKIE, SESSION_MAX_AGE, homeForRole, signSession } from '@/lib/auth';
import { jsonError, readJson } from '@/lib/session';

// Единый вход: роль определяется по найденной учётной записи (логину).
export async function POST(req) {
  const { login, password } = await readJson(req);
  if (!login || !password) return jsonError('invalid_credentials', 401);

  const user = await prisma.user.findUnique({
    where: { login: String(login).trim() },
    include: { school: true },
  });
  const ok = user && (await bcrypt.compare(String(password).normalize('NFC'), user.passwordHash));
  if (!ok) return jsonError('invalid_credentials', 401);

  const token = await signSession({
    uid: user.id,
    role: user.role,
    login: user.login,
    schoolId: user.schoolId ?? null,
  });

  const res = NextResponse.json({ role: user.role, redirect: homeForRole(user.role) });
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.COOKIE_SECURE === 'true' || process.env.VERCEL === '1',
    path: '/',
    maxAge: SESSION_MAX_AGE,
  });
  return res;
}
