import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { guard, jsonError, readJson } from '@/lib/session';
import { scoreAnswers } from '@/lib/testQuestions';
import { resultsWhere } from '@/lib/results';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  const [, err] = await guard('admin');
  if (err) return err;
  const results = await prisma.testResult.findMany({
    where: resultsWhere(req.nextUrl.searchParams),
    orderBy: { createdAt: 'desc' },
    include: { school: true },
  });
  return NextResponse.json(results);
}

// Сохранение анкеты: подсчёт на сервере, привязка к school_id из сессии.
export async function POST(req) {
  const [session, err] = await guard('school');
  if (err) return err;
  const body = await readJson(req);
  const studentName = String(body.studentName || '').trim();
  const grade = Number(body.grade);
  if (!studentName) return NextResponse.json({ error: 'validation', field: 'studentName' }, { status: 400 });
  if (grade !== 10 && grade !== 11) return NextResponse.json({ error: 'validation', field: 'grade' }, { status: 400 });
  const score = scoreAnswers(body.answers);
  if (!score) return NextResponse.json({ error: 'validation', field: 'answers' }, { status: 400 });

  const school = await prisma.school.findUnique({ where: { id: session.schoolId } });
  if (!school) return jsonError('unauthorized', 401);

  const result = await prisma.testResult.create({
    data: {
      schoolId: school.id,
      studentName,
      grade,
      tech: score.tech,
      science: score.science,
      humanities: score.humanities,
      leading: score.leading,
      answers: JSON.stringify(body.answers),
    },
  });
  const programs = await prisma.program.findMany({
    where: { profile: score.leading },
    orderBy: { nameRu: 'asc' },
  });
  return NextResponse.json({ result, programs }, { status: 201 });
}
