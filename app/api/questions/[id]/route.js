import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { guard, jsonError, readJson, toId } from '@/lib/session';

// Ответ специалиста Центра карьеры: статус автоматически меняется на "answered".
export async function PUT(req, { params }) {
  const [, err] = await guard('admin');
  if (err) return err;
  const id = toId(params.id);
  const answer = String((await readJson(req)).answer || '').trim();
  if (!answer) return NextResponse.json({ error: 'validation', field: 'answer' }, { status: 400 });
  try {
    const question = await prisma.question.update({
      where: { id },
      data: { answer, status: 'answered', answeredAt: new Date() },
      include: { school: true },
    });
    return NextResponse.json(question);
  } catch {
    return jsonError('not_found', 404);
  }
}

export async function DELETE(req, { params }) {
  const [, err] = await guard('admin');
  if (err) return err;
  try {
    await prisma.question.delete({ where: { id: toId(params.id) } });
    return NextResponse.json({ ok: true });
  } catch {
    return jsonError('not_found', 404);
  }
}
