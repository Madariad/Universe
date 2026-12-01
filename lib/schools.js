import bcrypt from 'bcryptjs';
import { prisma } from '@/lib/prisma';

/** Логин школы: "19" (Жетысуская обл.) + 2 цифры района + 2 цифры номера школы */
export function buildSchoolLogin(districtCode, schoolNumber) {
  return `19${districtCode}${schoolNumber}`;
}

/** Валидация тела запроса создания/редактирования школы */
export function parseSchoolBody(body, { requirePassword }) {
  const s = (v) => (typeof v === 'string' ? v.trim() : '');
  const data = {
    nameKk: s(body.nameKk),
    nameRu: s(body.nameRu),
    districtKk: s(body.districtKk),
    districtRu: s(body.districtRu),
    districtCode: s(body.districtCode),
    schoolNumber: s(body.schoolNumber),
  };
  const password = typeof body.password === 'string' ? body.password.normalize('NFC') : '';
  for (const [k, v] of Object.entries(data)) if (!v) return { error: 'validation', field: k };
  if (!/^\d{2}$/.test(data.districtCode)) return { error: 'validation', field: 'districtCode' };
  if (!/^\d{2}$/.test(data.schoolNumber)) return { error: 'validation', field: 'schoolNumber' };
  if (requirePassword && password.trim().length < 4) return { error: 'validation', field: 'password' };
  if (!requirePassword && password && password.trim().length < 4) return { error: 'validation', field: 'password' };
  data.login = buildSchoolLogin(data.districtCode, data.schoolNumber);
  return { data, password };
}

export async function loginTaken(login, exceptSchoolId) {
  const user = await prisma.user.findUnique({ where: { login } });
  return Boolean(user && user.schoolId !== exceptSchoolId);
}

export const hashPassword = (pwd) => bcrypt.hash(pwd, 10);
