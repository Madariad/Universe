// Поиск URL базы данных PostgreSQL (Prisma Postgres / Neon / Supabase на Vercel)
const fs = require('fs');
const path = require('path');

const PG_RE = /^(postgres|postgresql|prisma\+postgres):\/\//i;

// Локальная подгрузка .env (если переменные ещё не заданы окружением Vercel / Next.js)
const envPath = path.join(__dirname, '..', '.env');
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*"?([^"#\r\n]*)"?\s*$/i);
    if (m && process.env[m[1]] === undefined) {
      process.env[m[1]] = m[2];
    }
  }
}

function findEnvPg(suffixes) {
  for (const suffix of suffixes) {
    for (const [k, v] of Object.entries(process.env)) {
      if ((k === suffix || k.endsWith(`_${suffix}`)) && PG_RE.test(v || '')) {
        return v;
      }
    }
  }
  return null;
}

function getRuntimeDbUrl() {
  const candidates = [
    process.env.DATABASE_URL_POOLED,
    process.env.POSTGRES_PRISMA_URL,
    process.env.PRISMA_DATABASE_URL,
    process.env.POSTGRES_URL,
    process.env.NEON_DATABASE_URL,
    process.env.DATABASE_URL,
  ];
  return (
    candidates.find((u) => PG_RE.test(u || '')) ||
    findEnvPg(['DATABASE_URL_POOLED', 'POSTGRES_PRISMA_URL', 'PRISMA_DATABASE_URL', 'DATABASE_URL', 'POSTGRES_URL']) ||
    process.env.DATABASE_URL
  );
}

function getDirectDbUrl() {
  const candidates = [
    process.env.DATABASE_URL_UNPOOLED,
    process.env.POSTGRES_URL_NON_POOLING,
    process.env.POSTGRES_URL,
    process.env.PRISMA_DATABASE_URL,
    process.env.DATABASE_URL,
  ];
  return (
    candidates.find((u) => PG_RE.test(u || '') && !u.includes('pooled.')) ||
    findEnvPg(['DATABASE_URL_UNPOOLED', 'POSTGRES_URL_NON_POOLING', 'POSTGRES_URL']) ||
    getRuntimeDbUrl()
  );
}

module.exports = { PG_RE, getRuntimeDbUrl, getDirectDbUrl };
