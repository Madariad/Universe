/* eslint-disable no-console */
// Скрипт сборки для локального запуска и Vercel:
// 1. Находит строку подключения PostgreSQL (Prisma Postgres / Neon / Supabase).
// 2. Генерирует Prisma Client, создаёт таблицы (prisma db push) и заполняет стартовые данные (только если БД пустая).
// 3. Запускает next build.

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Подгружаем локальный .env (если есть), не перезаписывая переменные окружения Vercel
const envPath = path.join(__dirname, '..', '.env');
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*"?([^"#\r\n]*)"?\s*$/i);
    if (m && process.env[m[1]] === undefined) {
      process.env[m[1]] = m[2];
    }
  }
}

const { PG_RE, getRuntimeDbUrl, getDirectDbUrl } = require('../lib/dbUrl');

const runtimeUrl = getRuntimeDbUrl();
const directUrl = getDirectDbUrl();

function run(cmd, envOverrides = {}) {
  console.log(`\n▶ ${cmd}`);
  execSync(cmd, {
    stdio: 'inherit',
    env: { ...process.env, ...envOverrides },
  });
}

if (!PG_RE.test(runtimeUrl || '')) {
  console.error(
    '\n❌ Не найдена переменная окружения PostgreSQL (DATABASE_URL / POSTGRES_URL / PRISMA_DATABASE_URL)!\n' +
      'В панели Vercel откройте проект → вкладка Storage → нажмите Connect Project у вашей базы данных (или Settings → Environment Variables), затем нажмите Redeploy.\n'
  );
  process.exit(1);
}

console.log('✅ Подключение PostgreSQL найдено. Синхронизируем схему и собираем проект…');
run('npx prisma generate', { DATABASE_URL: runtimeUrl });
run('npx prisma db push --skip-generate', { DATABASE_URL: directUrl });
run('node prisma/seed.js --if-empty', { DATABASE_URL: runtimeUrl });
run('npx next build', { DATABASE_URL: runtimeUrl });
