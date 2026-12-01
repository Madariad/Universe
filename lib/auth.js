// Edge-совместимые функции работы с JWT (используются и в middleware, и в API).
import { SignJWT, jwtVerify } from 'jose';

export const SESSION_COOKIE = 'zhu_session';
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 дней

function secretKey() {
  return new TextEncoder().encode(process.env.JWT_SECRET || 'dev-only-insecure-secret');
}

export async function signSession(payload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE}s`)
    .sign(secretKey());
}

export async function verifySession(token) {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey());
    return payload;
  } catch {
    return null;
  }
}

export function homeForRole(role) {
  return role === 'admin' ? '/admin' : '/school';
}
