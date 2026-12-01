import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { guard, jsonError, readJson } from '@/lib/session';
import { hashPassword, loginTaken, parseSchoolBody } from '@/lib/schools';

export const dynamic = 'force-dynamic';

export async function GET() {
  const [, err] = await guard('admin');
  if (err) return err;
  const schools = await prisma.school.findMany({
    orderBy: [{ districtCode: 'asc' }, { schoolNumber: 'asc' }],
    include: { _count: { select: { questions: true, results: true } } },
  });
  return NextResponse.json(schools);
}

export async function POST(req) {
  const [, err] = await guard('admin');
  if (err) return err;
  const parsed = parseSchoolBody(await readJson(req), { requirePassword: true });
  if (parsed.error) return NextResponse.json(parsed, { status: 400 });
  const { data, password } = parsed;
  if (await loginTaken(data.login)) return jsonError('login_taken', 409);

  const school = await prisma.school.create({
    data: {
      ...data,
      user: {
        create: { login: data.login, role: 'school', passwordHash: await hashPassword(password) },
      },
    },
  });
  return NextResponse.json(school, { status: 201 });
}
