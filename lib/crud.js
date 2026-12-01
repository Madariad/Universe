// Фабрика типовых CRUD-обработчиков для справочников (мероприятия, программы, экскурсии).
import { NextResponse } from 'next/server';
import { prisma } from './prisma';
import { guard, jsonError, readJson, toId } from './session';

function buildData(body, { fields, required = [], enums = {}, transform }) {
  const data = {};
  for (const f of fields) {
    if (body[f] === undefined || body[f] === null) continue;
    data[f] = typeof body[f] === 'string' ? body[f].trim() : body[f];
  }
  for (const f of required) {
    if (data[f] === undefined || data[f] === '') return { error: 'validation', field: f };
  }
  for (const [f, allowed] of Object.entries(enums)) {
    if (data[f] !== undefined && !allowed.includes(data[f])) return { error: 'validation', field: f };
  }
  if (transform) {
    const res = transform(data);
    if (res?.error) return res;
  }
  return { data };
}

export function collectionHandlers(model, cfg) {
  const { readRoles = ['admin', 'school'], orderBy = { createdAt: 'desc' }, where } = cfg;
  return {
    async GET(req) {
      const [, err] = await guard(...readRoles);
      if (err) return err;
      const params = req.nextUrl.searchParams;
      const items = await prisma[model].findMany({
        where: where ? where(params) : undefined,
        orderBy,
        take: toId(params.get('limit')) || undefined,
      });
      return NextResponse.json(items);
    },
    async POST(req) {
      const [, err] = await guard('admin');
      if (err) return err;
      const built = buildData(await readJson(req), cfg);
      if (built.error) return NextResponse.json(built, { status: 400 });
      const item = await prisma[model].create({ data: built.data });
      return NextResponse.json(item, { status: 201 });
    },
  };
}

export function itemHandlers(model, cfg) {
  return {
    async PUT(req, { params }) {
      const [, err] = await guard('admin');
      if (err) return err;
      const id = toId(params.id);
      if (!id) return jsonError('not_found', 404);
      const built = buildData(await readJson(req), cfg);
      if (built.error) return NextResponse.json(built, { status: 400 });
      try {
        const item = await prisma[model].update({ where: { id }, data: built.data });
        return NextResponse.json(item);
      } catch {
        return jsonError('not_found', 404);
      }
    },
    async DELETE(req, { params }) {
      const [, err] = await guard('admin');
      if (err) return err;
      const id = toId(params.id);
      try {
        await prisma[model].delete({ where: { id } });
        return NextResponse.json({ ok: true });
      } catch {
        return jsonError('not_found', 404);
      }
    },
  };
}
