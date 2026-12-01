import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession, jsonError } from '@/lib/session';

export const dynamic = 'force-dynamic';

export async function GET() {
  const session = await getSession();
  if (!session) return jsonError('unauthorized', 401);
  const user = await prisma.user.findUnique({
    where: { id: session.uid },
    include: { school: true },
  });
  if (!user) return jsonError('unauthorized', 401);
  return NextResponse.json({ role: user.role, login: user.login, school: user.school });
}
