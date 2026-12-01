# Портал «Университет ↔ Школы»

Портал Центра карьеры, профориентации и трудоустройства НАО «Жетысуский университет им. И. Жансугурова» для работы со школами Жетысуской области.
Интерфейс на двух языках: **Қазақша / Русский** (переключатель `ҚАЗ | РУС`, выбор хранится в `localStorage`).

**Стек:** Next.js 14 (App Router, полноценный бэкенд в API Routes) · React 18 · Tailwind CSS · Prisma ORM · SQLite · bcrypt · JWT в HTTP-only cookie (`jose`).

---

## 🚀 Запуск

Нужен **Node.js 18.18+** (рекомендуется 20 или новее).

```bash
# 1. Установка зависимостей (Prisma Client генерируется автоматически)
npm install

# 2. Миграция БД + seed
npm run setup

# 3. Запуск в режиме разработки
npm run dev
```

Откройте http://localhost:3000.

> Файл `.env` уже есть в проекте (см. `.env.example`). Перед публикацией обязательно смените `JWT_SECRET` и укажите адрес сайта задач в `NEXT_PUBLIC_MATH_SITE_URL`.

### Отдельные команды

| Команда | Что делает |
|---|---|
| `npx prisma migrate deploy` | применяет миграции из `prisma/migrations` |
| `npm run db:seed` | заново заполняет БД демо-данными (**сначала очищает все таблицы**) |
| `npm run db:reset` | удаляет БД, применяет миграции и запускает seed |
| `npm run db:migrate` | создаёт новую миграцию после изменения `schema.prisma` |
| `npm run db:studio` | веб-интерфейс для просмотра БД (Prisma Studio) |
| `npm run build && npm start` | production-сборка и запуск |

### Переменные окружения (`.env`)

| Переменная | Назначение |
|---|---|
| `DATABASE_URL` | путь к SQLite (`file:./dev.db` → `prisma/dev.db`) |
| `JWT_SECRET` | секрет для подписи сессий |
| `COOKIE_SECURE` | `true`, если сайт работает по HTTPS |
| `NEXT_PUBLIC_MATH_SITE_URL` | ссылка на сайт с прикладными задачами по Алгебре и Геометрии (кнопка «Открыть сайт задач»). Значение подставляется при сборке, поэтому после изменения нужен `npm run build` |

---

## 🔑 Учётные записи (из seed)

Вход **один для всех** на главной странице: роль определяется по логину.

| Роль | Логин | Пароль |
|---|---|---|
| Центр карьеры (admin) | `career_center` | `admin123` |
| Абай ауылының мектебі (Каратальский р-н) | `191107` | `Абай ауылы` |
| Кәлпе ауылының мектебі (Каратальский р-н) | `191135` | `Кәлпе ауылы` |
| Жаңаталап ауылының мектебі (Каратальский р-н) | `191141` | `Жаңаталап ауылы` |
| Теректі ауылының мектебі (Коксуский р-н) | `190547` | `Теректі ауылы` |
| Қаратал ауылының мектебі (Коксуский р-н) | `190515` | `Қаратал ауылы` |
| Калиновка ауылының мектебі (Коксуский р-н) | `190521` | `Калиновка ауылы` |

**Логин школы** = `19` (Жетысуская область) + 2 цифры кода района + 2 цифры номера школы.
Все пароли хранятся только в виде bcrypt-хешей. Пароли с казахскими буквами вводятся на казахской раскладке.

---

## 📁 Структура проекта

```
├── app/
│   ├── page.jsx                  # Публичная главная + единая форма входа
│   ├── layout.jsx, globals.css   # Общий layout, Tailwind
│   ├── admin/                    # Кабинет Центра карьеры (только role=admin)
│   │   ├── page.jsx              #   Школы: KPI, таблица, добавление/редактирование
│   │   ├── questions/page.jsx    #   Вопросы от школ + ответы
│   │   ├── events/page.jsx       #   CRUD мероприятий
│   │   ├── results/page.jsx      #   Результаты тестов, фильтры, сводка, CSV
│   │   └── programs/page.jsx     #   CRUD специальностей + экскурсии/проекты
│   ├── school/                   # Кабинет школы (только role=school)
│   │   ├── page.jsx              #   Главный экран: 4 карточки + мероприятия
│   │   ├── test/page.jsx         #   Профориентационный тест
│   │   ├── programs/page.jsx     #   Специальности, трудоустройство, экскурсия
│   │   └── consultations/page.jsx#   Вопросы в Центр карьеры + история
│   └── api/                      # Бэкенд (REST)
│       ├── auth/{login,logout,me}
│       ├── stats                 # KPI
│       ├── schools[/id]
│       ├── questions[/id]
│       ├── events[/id]
│       ├── results  (+ /export → CSV)
│       ├── programs[/id]
│       └── showcase[/id]
├── components/                   # UI: оболочки кабинетов, формы, модалки, карточки, i18n
├── lib/
│   ├── i18n.js                   # Словарь kk / ru
│   ├── testQuestions.js          # 10 вопросов анкеты + подсчёт процентов
│   ├── auth.js, session.js       # JWT, cookie, проверка ролей
│   ├── crud.js                   # Фабрика CRUD-обработчиков
│   └── prisma.js, constants.js …
├── middleware.js                 # Защита /admin и /school по ролям
└── prisma/
    ├── schema.prisma             # Схема БД
    ├── migrations/               # SQL-миграции
    └── seed.js                   # Демо-данные
```

---

## 🗄️ Схема базы данных

```mermaid
erDiagram
  User   |o--o| School : "учётная запись школы"
  School ||--o{ Question : "обращения"
  School ||--o{ TestResult : "анкеты"

  User {
    int id PK
    string login UK
    string passwordHash
    string role "admin | school"
    int schoolId FK
  }
  School {
    int id PK
    string nameKk
    string nameRu
    string districtKk
    string districtRu
    string districtCode
    string schoolNumber
    string login UK
  }
  Question {
    int id PK
    int schoolId FK
    string authorName
    string topic "major | admission | math | excursion"
    string text
    string status "new | answered"
    string answer
    datetime answeredAt
    datetime createdAt
  }
  TestResult {
    int id PK
    int schoolId FK
    string studentName
    int grade "10 | 11"
    int tech
    int science
    int humanities
    string leading
    string answers
    datetime createdAt
  }
  Event {
    int id PK
    string titleKk
    string titleRu
    string descriptionKk
    string descriptionRu
    datetime startsAt
    string format "offline | online"
    string location
  }
  Program {
    int id PK
    string nameKk
    string nameRu
    string profile "tech | science | humanities"
    string subjectsKk
    string subjectsRu
    string descriptionKk
    string descriptionRu
    string careersKk
    string careersRu
    string employersKk
    string employersRu
  }
  Showcase {
    int id PK
    string kind "tour | project"
    string titleKk
    string titleRu
    string descriptionKk
    string descriptionRu
    string url
  }
```

При удалении школы каскадно удаляются её учётная запись, обращения и результаты тестов.

---

## 🔐 Безопасность

- Пароли хешируются через **bcrypt** (10 раундов).
- Сессия хранится в **JWT** (HS256, 7 дней) в cookie с флагами `HttpOnly` и `SameSite=Lax`.
- `middleware.js` не пускает школу в `/admin`, а админа — в `/school`.
- Каждый API-метод сам проверяет роль. Школа видит **только свои** обращения, а `school_id` при сохранении берётся из сессии, а не из запроса.
- Проценты по анкете считает сервер (клиент передаёт только номера выбранных ответов).

## 📊 Профориентационный тест

10 вопросов, в каждом 3 варианта ответа: Технический / Естественно-научный / Гуманитарный. Процент профиля = доля ответов этого профиля. При равенстве ведущий профиль выбирается в порядке tech → science → humanities. После теста ученик видит специальности ведущего профиля из таблицы `Program`.

## 📥 Экспорт CSV

Кнопка «Экспорт в CSV» учитывает выбранные фильтры (школа, профиль) и язык интерфейса. Файл сохраняется в UTF-8 с BOM и разделителем `;`, поэтому корректно открывается в Excel.

## 🎥 Виртуальная экскурсия

В разделе «Специальности и вуз → Виртуальная экскурсия» укажите ссылку:
- на видео YouTube (`youtube.com/watch?v=…`, `youtu.be/…`, `/shorts/…`) — оно встроится плеером прямо на странице;
- на любую другую страницу (3D-тур и т. п.) — у школы появится кнопка «Открыть 3D-тур».

В seed указана временная ссылка на поиск видео ZHETYSU UNIVERSITY на YouTube. Замените её на ссылку на конкретное видео.
