// Серверные хелперы: чтение сессии из HTTP-only cookie и проверка ролей.
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { SESSION_COOKIE, verifySession } from './auth';

export async function getSession() {
  const token = cookies().get(SESSION_COOKIE)?.value;
  return verifySession(token);
}

/**
 * Проверяет авторизацию и роль.
 * Использование: const [session, error] = await guard('admin'); if (error) return error;
 */
export async function guard(...roles) {
  const session = await getSession();
  if (!session) return [null, jsonError('unauthorized', 401)];
  if (roles.length && !roles.includes(session.role)) return [null, jsonError('forbidden', 403)];
  return [session, null];
}

export function jsonError(code, status = 400) {
  return NextResponse.json({ error: code }, { status });
}

export async function readJson(req) {
  try {
    return await req.json();
  } catch {
    return {};
  }
}

export function toId(value) {
  const n = Number.parseInt(value, 10);
  return Number.isFinite(n) && n > 0 ? n : null;
}
