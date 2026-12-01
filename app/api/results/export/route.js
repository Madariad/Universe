import { prisma } from '@/lib/prisma';
import { guard } from '@/lib/session';
import { resultsWhere } from '@/lib/results';

export const dynamic = 'force-dynamic';

const HEADERS = {
  ru: ['Дата', 'Школа', 'Логин', 'Район', 'Имя', 'Класс', 'Ведущий профиль', 'Технический %', 'Естественно-научный %', 'Гуманитарный %'],
  kk: ['Күні', 'Мектеп', 'Логин', 'Аудан', 'Аты-жөні', 'Сынып', 'Жетекші бейін', 'Техникалық %', 'Жаратылыстану-ғылыми %', 'Гуманитарлық %'],
};
const PROFILE_NAMES = {
  ru: { tech: 'Технический', science: 'Естественно-научный', humanities: 'Гуманитарный' },
  kk: { tech: 'Техникалық', science: 'Жаратылыстану-ғылыми', humanities: 'Гуманитарлық' },
};

const cell = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
const pad = (n) => String(n).padStart(2, '0');
const fmt = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;

// Экспорт результатов в CSV (UTF-8 с BOM, разделитель ";" — корректно открывается в Excel)
export async function GET(req) {
  const [, err] = await guard('admin');
  if (err) return err;
  const params = req.nextUrl.searchParams;
  const lang = params.get('lang') === 'kk' ? 'kk' : 'ru';
  const results = await prisma.testResult.findMany({
    where: resultsWhere(params),
    orderBy: { createdAt: 'desc' },
    include: { school: true },
  });

  const rows = [HEADERS[lang]];
  for (const r of results) {
    rows.push([
      fmt(r.createdAt),
      lang === 'kk' ? r.school.nameKk : r.school.nameRu,
      r.school.login,
      lang === 'kk' ? r.school.districtKk : r.school.districtRu,
      r.studentName,
      r.grade,
      PROFILE_NAMES[lang][r.leading],
      r.tech,
      r.science,
      r.humanities,
    ]);
  }
  const csv = '\uFEFF' + rows.map((row) => row.map(cell).join(';')).join('\r\n');
  const stamp = new Date().toISOString().slice(0, 10);
  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="test-results-${stamp}.csv"`,
    },
  });
}
