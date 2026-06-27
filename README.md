# Announcement Board API

RESTful JSON API дошки оголошень на Express 5 + Prisma (SQLite) + celebrate (Joi) для валідації + Swagger для документації.

## Встановлення

```bash
git clone <посилання-на-репозиторій>
cd announcement-board-api
npm install
npm run prisma:migrate
```

Друга команда застосує вже наявну міграцію з `prisma/migrations/` та згенерує Prisma Client. Файл `dev.db` створиться автоматично в корені проєкту.

## Запуск

```bash
node app.js
```

API доступний на `http://localhost:3000`, інтерактивна документація Swagger - на `http://localhost:3000/api-docs`.

Для тестування маршрутів зручно відкрити `requests.http` у VS Code з розширенням REST Client - там вже є приклади всіх запитів, включно з кейсами помилок.

## Маршрути

| Метод | Шлях | Опис |
|---|---|---|
| GET | `/announcements` | Список оголошень з пошуком, сортуванням, пагінацією |
| GET | `/announcements/:id` | Одне оголошення за ID |
| POST | `/announcements` | Створення оголошення |
| PATCH | `/announcements/:id` | Часткове оновлення оголошення |
| DELETE | `/announcements/:id` | Видалення оголошення |

Query-параметри `GET /announcements` (усі опціональні):

- `search` - пошук підрядка в назві, регістронезалежний (працює і з кирилицею);
- `sort` - `newest` (за замовчуванням) або `oldest`;
- `page` - номер сторінки, по 10 записів на сторінку.

Формат відповіді:

```json
{
  "data": [ /* масив оголошень */ ],
  "pagination": { "total": 23, "page": 1, "totalPages": 3, "perPage": 10 }
}
```

## Модель даних

```prisma
model Announcement {
  id          Int      @id @default(autoincrement())
  title       String
  titleLower  String
  description String
  price       Float
  category    String
  contactInfo String
  createdAt   DateTime @default(now())
  updatedAt   DateTime @updatedAt
}
```

Поле `titleLower` зберігає назву в нижньому регістрі і заповнюється автоматично в контролерах при створенні та оновленні (якщо передається `title`). Це потрібно для коректного регістронезалежного пошуку - вбудований `LIKE` у SQLite згортає регістр лише для латинських літер, для кирилиці без цього поля пошук працював би лише за точного збігу регістру.

## Валідація (celebrate / Joi)

| Маршрут | Що перевіряється |
|---|---|
| `GET /announcements` | `search` - рядок; `sort` - лише `newest`/`oldest`; `page` - ціле число ≥ 1 |
| `GET /announcements/:id`, `PATCH /announcements/:id`, `DELETE /announcements/:id` | `id` - ціле позитивне число |
| `POST /announcements` | `title` 5-100 символів, `description` ≥ 10 символів, `price` додатне число, `category` - одне з `sale`/`service`/`job`/`other`, `contactInfo` ≥ 5 символів - усі поля обов'язкові |
| `PATCH /announcements/:id` | ті самі правила, але всі поля опціональні, при цьому тіло запиту має містити хоча б одне поле |

Текстові поля проходять через `.trim()` на рівні Joi-схеми - рядок з самих пробілів не пройде перевірку мінімальної довжини.

При помилці валідації `celebrate` повертає статус 400 з описом проблеми. Якщо запис за `id` не знайдено - Prisma викидає помилку з кодом `P2025`, яку центральний обробник в `app.js` перетворює на статус 404.

## Структура проєкту

```
announcement-board-api/
├── prisma/
│   ├── schema.prisma
│   ├── client.js
│   └── migrations/
├── src/
│   ├── controllers/
│   │   └── announcements.controller.js
│   ├── routes/
│   │   └── announcements.routes.js
│   └── validators/
│       └── announcements.validators.js
├── .env
├── .gitignore
├── app.js
├── requests.http
└── package.json
```

## Відомий нюанс залежностей

`npm audit` показує дві вразливості high severity в `lodash`, який підтягується транзитивно через `celebrate` (на момент написання — у всіх актуальних версіях celebrate 12.x–15.x). Це проблема в самій бібліотеці `celebrate`, а не в коді цього проєкту; `npm audit fix --force` пропонує лише пониження версії `celebrate` без гарантії реального усунення вразливості, тому рішення про даунгрейд краще приймати свідомо, а не автоматично.

## ! Важливо !

При виконанні дз було застосовано ШІ (claude-sonnet-4-6). 
Я старався мінімізувати використання цього інструменту, тому ШІ був використаний для перевірки коду і пошуку помилок, а також в цілях аналітики та виправлення граматичних та логічних помилок.
README було приведено до адекватного вигляду та перевірено на наявність граматичних помилок також за допомогою ШІ (gemini-2.5-pro). 
Сподіваюсь на зарахування дз з урахунком вказаного, оскільки вважаю що використання ШІ не має приховуватись - особливо враховуючи що я персонально стараюсь не виконувати завдання по методиці "фулл віддав ШІ -> профіт"