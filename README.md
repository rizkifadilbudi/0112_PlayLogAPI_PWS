# PlayLog API — Tracker Backlog Game & Review Komunitas

Backend REST API untuk mencatat daftar game (`wishlist`, `playing`, `completed`, `dropped`), catatan progres bermain per sesi (beserta screenshot), ulasan singkat & rating komunitas, serta integrasi pencarian & import katalog game dari **RAWG API**.

## Tech Stack
- **Runtime & Framework:** Node.js, Express.js
- **Database & ORM:** PostgreSQL (Lokal & **Supabase** Cloud), Sequelize ORM & Sequelize CLI (`.sequelizerc`)
- **External API:** RAWG Video Games Database API (`fetch` bawaan Node.js)
- **Authentication & Security:** JWT (Access Token & Refresh Token), `bcryptjs`, `helmet`, `cors`, `express-rate-limit`
- **Validation:** `express-validator`
- **File Upload:** `multer` (Avatar, Cover Game, Screenshot Progres)
- **API Docs:** Swagger UI (`/api-docs`, dengan aset CDN agar tampil di Vercel)
- **Deployment:** Vercel Serverless (`api/index.js` & `vercel.json`)

## Struktur Proyek
```text
├── .sequelizerc
├── .env.example
├── package.json
├── vercel.json
├── api/
│   └── index.js
├── docs/
│   ├── playlog-erd.drawio
│   ├── playlog-usecase.drawio
│   ├── POSTMAN_TESTING.md
│   └── postman/
│       ├── playlog-api.postman_collection.json
│       └── playlog-local.postman_environment.json
├── uploads/
└── src/
    ├── app.js
    ├── server.js
    ├── config/
    │   ├── database.js
    │   └── swagger.js
    ├── controllers/
    ├── middlewares/
    │   ├── auth.js
    │   ├── errorHandler.js
    │   ├── rateLimiter.js
    │   ├── upload.js
    │   └── validate.js
    ├── migrations/
    ├── models/
    ├── routes/
    ├── seeders/
    ├── services/
    │   └── rawgService.js
    ├── utils/
    └── validators/
```

## Panduan Menjalankan Secara Lokal

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Salin file environment dan sesuaikan kredensial PostgreSQL (lokal atau Supabase) serta `RAWG_API_KEY`:**
   ```bash
   copy .env.example .env
   ```

3. **Buat database (khusus PostgreSQL lokal), jalankan migrasi, dan isi data awal (seeder):**
   ```bash
   npm run db:create   # lewati jika memakai Supabase
   npm run db:migrate
   npm run db:seed
   ```

4. **Jalankan server:**
   ```bash
   npm run dev
   ```
   - Base URL: `http://localhost:3000/api`
   - Swagger UI: `http://localhost:3000/api-docs`

## Koneksi Supabase & Deployment ke Vercel
1. **Supabase (Session Pooler):**
   Gunakan parameter **Session Pooler** (port `5432`) dari Supabase dan aktifkan `DB_SSL=true` di `.env` maupun Environment Variables Vercel.
2. **Environment Variables di Vercel (`Settings → Environment Variables`):**
   - `NODE_ENV=production`
   - `DB_HOST`, `DB_PORT=5432`, `DB_NAME=postgres`, `DB_USER`, `DB_PASSWORD`, `DB_SSL=true`
   - `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`
   - `RAWG_API_KEY`, `RAWG_BASE_URL=https://api.rawg.io/api`
3. **Konfigurasi Serverless:**
   - `vercel.json` mengarahkan seluruh route ke `api/index.js`.
   - `src/config/database.js` menyertakan `dialectModule: require('pg')` agar driver PostgreSQL ikut ter-bundle di Vercel.
   - `src/app.js` mengaktifkan `trust proxy`, Swagger UI via CDN, dan fallback direktori upload ke `/tmp/uploads` di environment Vercel.

## Akun Demo (Hasil Seeder)
| Role | Email | Password |
| :--- | :--- | :--- |
| `admin` | `admin@playlog.local` | `Admin123!` |
| `user` | `gamer@playlog.local` | `Gamer123!` |

## Ringkasan Endpoint Utama
- **System:** `GET /`, `GET /api/health`, `GET /api-docs`
- **Auth:** `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/refresh`, `POST /api/auth/logout`, `GET /api/auth/me`, `PUT /api/auth/me` (upload `avatar`)
- **Users (Admin):** `GET /api/users`, `GET /api/users/:id`, `PATCH /api/users/:id/role`, `DELETE /api/users/:id`
- **Genres (CRUDS):** `GET /api/genres`, `GET /api/genres/:id`, `POST /api/genres` (Admin), `PUT /api/genres/:id` (Admin), `DELETE /api/genres/:id` (Admin)
- **Games (CRUDS):** `GET /api/games`, `GET /api/games/:id`, `POST /api/games` (Admin, upload `cover`), `PUT /api/games/:id` (Admin, upload `cover`), `DELETE /api/games/:id` (Admin)
- **Games (RAWG API Consumption):** `GET /api/games/external/search?search=...`, `POST /api/games/import/:rawgId` (Admin)
- **PlayLogs (CRUDS):** `GET /api/play-logs`, `GET /api/play-logs/:id`, `POST /api/play-logs`, `PUT /api/play-logs/:id`, `DELETE /api/play-logs/:id`
- **ProgressNotes (CRUDS):** `GET /api/progress-notes`, `GET /api/progress-notes/:id`, `POST /api/progress-notes` (upload `screenshot`), `PUT /api/progress-notes/:id` (upload `screenshot`), `DELETE /api/progress-notes/:id`
- **Reviews (CRUDS):** `GET /api/reviews`, `GET /api/reviews/:id`, `POST /api/reviews`, `PUT /api/reviews/:id`, `DELETE /api/reviews/:id` (Owner / Admin moderasi)

## Pengujian di Postman
- Panduan lengkap semua endpoint & method: `docs/POSTMAN_TESTING.md`
- File siap import ke Postman:
  - Collection: `docs/postman/playlog-api.postman_collection.json`
  - Environment: `docs/postman/playlog-local.postman_environment.json`

## Progress Mingguan
- **Week 1:** Perancangan ERD & Use Case diagram, inisialisasi Express.js + PostgreSQL + Sequelize ORM, autentikasi JWT (access & refresh token) + bcrypt, middleware (auth, role, error handling, rate limit, Multer upload, validasi), implementasi 5 fitur CRUDS, dan Swagger UI.
- **Week 2:** Integrasi external API **RAWG** (`search` & `import` game + genre otomatis ke PostgreSQL), sinkronisasi kolom `rawg_id` di migrasi/model/ERD, dokumentasi pengujian Postman lengkap beserta file Collection & Environment siap import, migrasi koneksi database ke **Supabase** (SSL Session Pooler), serta penyesuaian deployment serverless **Vercel** (`api/index.js`, `vercel.json`, `dialectModule: pg`, Swagger CDN, dan fallback Multer `/tmp/uploads`).
