import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { guard, jsonError, readJson, toId } from '@/lib/session';
import { hashPassword, loginTaken, parseSchoolBody } from '@/lib/schools';

export async function PUT(req, { params }) {
  const [, err] = await guard('admin');
  if (err) return err;
  const id = toId(params.id);
  const existing = id && (await prisma.school.findUnique({ where: { id } }));
  if (!existing) return jsonError('not_found', 404);

  const parsed = parseSchoolBody(await readJson(req), { requirePassword: false });
  if (parsed.error) return NextResponse.json(parsed, { status: 400 });
  const { data, password } = parsed;
  if (await loginTaken(data.login, id)) return jsonError('login_taken', 409);

  const userData = { login: data.login };
  if (password) userData.passwordHash = await hashPassword(password);

  const school = await prisma.school.update({
    where: { id },
    data: {
      ...data,
      user: {
        upsert: {
          update: userData,
          create: { ...userData, role: 'school', passwordHash: userData.passwordHash || (await hashPassword(data.login)) },
        },
      },
    },
  });
  return NextResponse.json(school);
}

export async function DELETE(req, { params }) {
  const [, err] = await guard('admin');
  if (err) return err;
  const id = toId(params.id);
  try {
    // каскадно удаляются учётная запись, вопросы и результаты тестов школы
    await prisma.school.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return jsonError('not_found', 404);
  }
}
