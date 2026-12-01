import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { guard } from '@/lib/session';

export const dynamic = 'force-dynamic';

// KPI для кабинета Центра карьеры
export async function GET() {
  const [, err] = await guard('admin');
  if (err) return err;
  const [schools, results, newQuestions, events] = await Promise.all([
    prisma.school.count(),
    prisma.testResult.count(),
    prisma.question.count({ where: { status: 'new' } }),
    prisma.event.count(),
  ]);
  return NextResponse.json({ schools, results, newQuestions, events });
}
