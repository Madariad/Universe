import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { guard, jsonError, readJson, toId } from '@/lib/session';
import { TOPICS } from '@/lib/constants';

export const dynamic = 'force-dynamic';

// Админ видит все обращения (с фильтрами), школа — только свои.
export async function GET(req) {
  const [session, err] = await guard('admin', 'school');
  if (err) return err;
  const params = req.nextUrl.searchParams;
  const where = {};
  if (session.role === 'school') {
    where.schoolId = session.schoolId;
  } else {
    const schoolId = toId(params.get('schoolId'));
    if (schoolId) where.schoolId = schoolId;
  }
  const status = params.get('status');
  if (status === 'new' || status === 'answered') where.status = status;

  const questions = await prisma.question.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: { school: true },
  });
  return NextResponse.json(questions);
}

export async function POST(req) {
  const [session, err] = await guard('school');
  if (err) return err;
  const body = await readJson(req);
  const authorName = String(body.authorName || '').trim();
  const text = String(body.text || '').trim();
  const topic = String(body.topic || '');
  if (!authorName) return NextResponse.json({ error: 'validation', field: 'authorName' }, { status: 400 });
  if (!TOPICS.includes(topic)) return NextResponse.json({ error: 'validation', field: 'topic' }, { status: 400 });
  if (text.length < 5) return NextResponse.json({ error: 'validation', field: 'text' }, { status: 400 });

  const school = await prisma.school.findUnique({ where: { id: session.schoolId } });
  if (!school) return jsonError('unauthorized', 401);

  const question = await prisma.question.create({
    data: { schoolId: school.id, authorName, topic, text },
    include: { school: true },
  });
  return NextResponse.json(question, { status: 201 });
}
