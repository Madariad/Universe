import { PrismaClient } from '@prisma/client';
import { PG_RE, getRuntimeDbUrl } from './dbUrl';

const globalForPrisma = globalThis;
const url = getRuntimeDbUrl();

if (url && PG_RE.test(url) && !PG_RE.test(process.env.DATABASE_URL || '')) {
  process.env.DATABASE_URL = url;
}

export const prisma =
  globalForPrisma.__prisma ||
  new PrismaClient(url ? { datasources: { db: { url } } } : undefined);

if (process.env.NODE_ENV !== 'production') globalForPrisma.__prisma = prisma;
