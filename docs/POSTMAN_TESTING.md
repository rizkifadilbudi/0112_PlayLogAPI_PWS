# Panduan Pengujian Lengkap PlayLog API di Postman

Dokumen ini berisi panduan pengujian **seluruh fitur dan semua HTTP method** (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`) pada **PlayLog API**, termasuk upload file (Multer), konsumsi RAWG API, serta skenario pengujian error handling, validasi, RBAC, dan rate limit.

---

## 1. Persiapan Environment di Postman

1. Pastikan PostgreSQL lokal berjalan dan server sudah aktif:
   ```powershell
   npm run db:migrate
   npm run db:seed
   npm run dev
   ```
2. Buat **Environment** baru di Postman (misalnya: `PlayLog Local`) dengan variabel berikut:

| Variable | Initial / Current Value | Keterangan |
| :--- | :--- | :--- |
| `host` | `http://localhost:3000` | Base host server lokal |
| `base_url` | `http://localhost:3000/api` | Base URL seluruh endpoint API |
| `admin_token` | *(kosong)* | Access token hasil login Admin |
| `admin_refresh` | *(kosong)* | Refresh token hasil login Admin |
| `user_token` | *(kosong)* | Access token hasil login User/Gamer |
| `user_refresh` | *(kosong)* | Refresh token hasil login User/Gamer |

3. **Akun Demo (Hasil Seeder):**
   - **Admin:** `admin@playlog.local` / `Admin123!`
   - **User/Gamer:** `gamer@playlog.local` / `Gamer123!`

4. **Cara Memasang Token di Postman:**
   Pada endpoint yang memerlukan login, buka tab **Authorization → Type: `Bearer Token`**, lalu isi Token dengan `{{admin_token}}` atau `{{user_token}}`.

5. **Script Opsional (Tab *Scripts → Post-response* di Request Login)** agar token otomatis tersimpan ke Environment:
   ```javascript
   const res = pm.response.json();
   if (res.success && res.data && res.data.access_token) {
     pm.environment.set("user_token", res.data.access_token);
     pm.environment.set("user_refresh", res.data.refresh_token);
   }
   ```
   *(Ganti menjadi `admin_token` dan `admin_refresh` pada request Login Admin).*

---

## 2. Daftar Ringkas Seluruh Endpoint (35 Endpoint)

| Modul | Method | Endpoint | Akses |
| :--- | :--- | :--- | :--- |
| **System** | `GET` | `/` | Publik |
| **System** | `GET` | `/api/health` | Publik |
| **Auth** | `POST` | `/api/auth/register` | Publik |
| **Auth** | `POST` | `/api/auth/login` | Publik |
| **Auth** | `POST` | `/api/auth/refresh` | Publik |
| **Auth** | `POST` | `/api/auth/logout` | User / Admin |
| **Auth** | `GET` | `/api/auth/me` | User / Admin |
| **Auth** | `PUT` | `/api/auth/me` | User / Admin |
| **Users** | `GET` | `/api/users` | Admin |
| **Users** | `GET` | `/api/users/:id` | Admin |
| **Users** | `PATCH` | `/api/users/:id/role` | Admin |
| **Users** | `DELETE` | `/api/users/:id` | Admin |
| **Genres** | `GET` | `/api/genres` | Publik |
| **Genres** | `GET` | `/api/genres/:id` | Publik |
| **Genres** | `POST` | `/api/genres` | Admin |
| **Genres** | `PUT` | `/api/genres/:id` | Admin |
| **Genres** | `DELETE` | `/api/genres/:id` | Admin |
| **Games (RAWG)** | `GET` | `/api/games/external/search` | Publik |
| **Games (RAWG)** | `POST` | `/api/games/import/:rawgId` | Admin |
| **Games** | `GET` | `/api/games` | Publik |
| **Games** | `GET` | `/api/games/:id` | Publik |
| **Games** | `POST` | `/api/games` | Admin |
| **Games** | `PUT` | `/api/games/:id` | Admin |
| **Games** | `DELETE` | `/api/games/:id` | Admin |
| **PlayLogs** | `GET` | `/api/play-logs` | User / Admin |
| **PlayLogs** | `GET` | `/api/play-logs/:id` | Owner / Admin |
| **PlayLogs** | `POST` | `/api/play-logs` | User / Admin |
| **PlayLogs** | `PUT` | `/api/play-logs/:id` | Owner / Admin |
| **PlayLogs** | `DELETE` | `/api/play-logs/:id` | Owner / Admin |
| **ProgressNotes** | `GET` | `/api/progress-notes` | User / Admin |
| **ProgressNotes** | `GET` | `/api/progress-notes/:id` | Owner / Admin |
| **ProgressNotes** | `POST` | `/api/progress-notes` | Owner |
| **ProgressNotes** | `PUT` | `/api/progress-notes/:id` | Owner / Admin |
| **ProgressNotes** | `DELETE` | `/api/progress-notes/:id` | Owner / Admin |
| **Reviews** | `GET` | `/api/reviews` | Publik |
| **Reviews** | `GET` | `/api/reviews/:id` | Publik |
| **Reviews** | `POST` | `/api/reviews` | User / Admin |
| **Reviews** | `PUT` | `/api/reviews/:id` | Owner |
| **Reviews** | `DELETE` | `/api/reviews/:id` | Owner / Admin |

---

## 3. Pengujian Detail per Modul

### Modul 1: System & Health Check

#### 1.1 Root Info
- **Method & URL:** `GET {{host}}/`
- **Expected Status:** `200 OK`

#### 1.2 Health Check
- **Method & URL:** `GET {{base_url}}/health`
- **Expected Status:** `200 OK`

---

### Modul 2: Authentication & Profil (`/api/auth`)

#### 2.1 Register Akun Baru
- **Method & URL:** `POST {{base_url}}/auth/register`
- **Auth:** No Auth
- **Body (`raw` → `JSON`):**
  ```json
  {
    "username": "gamer_baru",
    "email": "gamer_baru@playlog.local",
    "password": "Password123!",
    "bio": "Suka main game RPG dan Indie"
  }
  ```
- **Expected Status:** `201 Created`

#### 2.2 Login (Admin & User)
- **Method & URL:** `POST {{base_url}}/auth/login`
- **Auth:** No Auth
- **Body (`raw` → `JSON`) — Login Admin:**
  ```json
  {
    "email": "admin@playlog.local",
    "password": "Admin123!"
  }
  ```
- **Body (`raw` → `JSON`) — Login User:**
  ```json
  {
    "email": "gamer@playlog.local",
    "password": "Gamer123!"
  }
  ```
- **Expected Status:** `200 OK` (mengembalikan `user`, `access_token`, dan `refresh_token`).

#### 2.3 Get Profil Saya
- **Method & URL:** `GET {{base_url}}/auth/me`
- **Auth:** Bearer Token (`{{user_token}}`)
- **Expected Status:** `200 OK`

#### 2.4 Update Profil & Upload Avatar (Multer)
- **Method & URL:** `PUT {{base_url}}/auth/me`
- **Auth:** Bearer Token (`{{user_token}}`)
- **Body (`form-data`):**

| Key | Type | Value |
| :--- | :--- | :--- |
| `username` | Text | `gamer_satu` |
| `bio` | Text | `Menamatkan game backlog 2026` |
| `avatar` | **File** | *(Pilih file `.jpg`/`.png`/`.webp`, maks 3MB)* |

- **Expected Status:** `200 OK` (field `avatar_url` terisi `/uploads/avatars/...`).
- **Cek File:** Buka `GET {{host}}/uploads/avatars/<nama_file>` untuk memastikan gambar bisa diakses.

#### 2.5 Refresh Access Token (Token Rotation)
- **Method & URL:** `POST {{base_url}}/auth/refresh`
- **Auth:** No Auth
- **Body (`raw` → `JSON`):**
  ```json
  {
    "refresh_token": "{{user_refresh}}"
  }
  ```
- **Expected Status:** `200 OK` (mendapatkan `access_token` dan `refresh_token` baru; token lama otomatis di-revoke).

#### 2.6 Logout (Revoke Refresh Token)
- **Method & URL:** `POST {{base_url}}/auth/logout`
- **Auth:** Bearer Token (`{{user_token}}`)
- **Body (`raw` → `JSON`):**
  ```json
  {
    "refresh_token": "{{user_refresh}}"
  }
  ```
- **Expected Status:** `200 OK`

---

### Modul 3: Manajemen Pengguna — Admin Only (`/api/users`)

#### 3.1 List & Search Pengguna
- **Method & URL:** `GET {{base_url}}/users?search=gamer&role=user&page=1&limit=10`
- **Auth:** Bearer Token (`{{admin_token}}`)
- **Expected Status:** `200 OK`

#### 3.2 Detail Pengguna
- **Method & URL:** `GET {{base_url}}/users/2`
- **Auth:** Bearer Token (`{{admin_token}}`)
- **Expected Status:** `200 OK`

#### 3.3 Ubah Role Pengguna
- **Method & URL:** `PATCH {{base_url}}/users/3/role`
- **Auth:** Bearer Token (`{{admin_token}}`)
- **Body (`raw` → `JSON`):**
  ```json
  {
    "role": "admin"
  }
  ```
- **Expected Status:** `200 OK`

#### 3.4 Hapus Pengguna
- **Method & URL:** `DELETE {{base_url}}/users/3`
- **Auth:** Bearer Token (`{{admin_token}}`)
- **Expected Status:** `200 OK`

---

### Modul 4: Genre Game — CRUDS (`/api/genres`)

#### 4.1 List & Search Genre
- **Method & URL:** `GET {{base_url}}/genres?search=rpg`
- **Auth:** No Auth (Publik)
- **Expected Status:** `200 OK`

#### 4.2 Detail Genre Beserta Daftar Game
- **Method & URL:** `GET {{base_url}}/genres/1`
- **Auth:** No Auth (Publik)
- **Expected Status:** `200 OK`

#### 4.3 Tambah Genre Baru (Admin)
- **Method & URL:** `POST {{base_url}}/genres`
- **Auth:** Bearer Token (`{{admin_token}}`)
- **Body (`raw` → `JSON`):**
  ```json
  {
    "name": "Survival Horror",
    "slug": "survival-horror"
  }
  ```
- **Expected Status:** `201 Created`

#### 4.4 Update Genre (Admin)
- **Method & URL:** `PUT {{base_url}}/genres/6`
- **Auth:** Bearer Token (`{{admin_token}}`)
- **Body (`raw` → `JSON`):**
  ```json
  {
    "name": "Horror"
  }
  ```
- **Expected Status:** `200 OK`

#### 4.5 Hapus Genre (Admin)
- **Method & URL:** `DELETE {{base_url}}/genres/6`
- **Auth:** Bearer Token (`{{admin_token}}`)
- **Expected Status:** `200 OK`

---

### Modul 5: Katalog Game & RAWG API — CRUDS (`/api/games`)

#### 5.1 Cari Game Eksternal dari RAWG API
- **Method & URL:** `GET {{base_url}}/games/external/search?search=witcher&page=1&limit=5`
- **Auth:** No Auth (Publik)
- **Expected Status:** `200 OK` (catat salah satu `rawg_id`, misalnya `3328`).

#### 5.2 Import Game & Genre Otomatis dari RAWG API (Admin)
- **Method & URL:** `POST {{base_url}}/games/import/3328`
- **Auth:** Bearer Token (`{{admin_token}}`)
- **Body:** Tidak perlu body
- **Expected Status:** `201 Created` (game + genre terkait otomatis masuk ke PostgreSQL lokal).

#### 5.3 List, Filter & Search Game Lokal
- **Method & URL:** `GET {{base_url}}/games?search=elden&platform=PC&genre=action-rpg&page=1&limit=10`
- **Auth:** No Auth (Publik)
- **Expected Status:** `200 OK`

#### 5.4 Detail Game (Termasuk Genres, Reviews, & Rata-rata Rating)
- **Method & URL:** `GET {{base_url}}/games/1`
- **Auth:** No Auth (Publik)
- **Expected Status:** `200 OK`

#### 5.5 Tambah Game Manual + Upload Cover (Admin, Multer)
- **Method & URL:** `POST {{base_url}}/games`
- **Auth:** Bearer Token (`{{admin_token}}`)
- **Body (`form-data`):**

| Key | Type | Value |
| :--- | :--- | :--- |
| `title` | Text | `Persona 5 Royal` |
| `developer` | Text | `Atlus` |
| `publisher` | Text | `SEGA` |
| `platform` | Text | `PC, PS5, Nintendo Switch` |
| `release_year` | Text | `2020` |
| `description` | Text | `JRPG populer tentang Phantom Thieves.` |
| `genre_ids` | Text | `1,2` |
| `cover` | **File** | *(Pilih file gambar `.jpg`/`.png`/`.webp`)* |

- **Expected Status:** `201 Created`

#### 5.6 Update Game + Ganti Cover (Admin, Multer)
- **Method & URL:** `PUT {{base_url}}/games/4`
- **Auth:** Bearer Token (`{{admin_token}}`)
- **Body (`form-data`):**

| Key | Type | Value |
| :--- | :--- | :--- |
| `title` | Text | `Persona 5 Royal (Remastered)` |
| `genre_ids` | Text | `1,3` |
| `cover` | **File** | *(Opsional: pilih gambar baru untuk mengganti cover lama)* |

- **Expected Status:** `200 OK`

#### 5.7 Hapus Game (Admin)
- **Method & URL:** `DELETE {{base_url}}/games/4`
- **Auth:** Bearer Token (`{{admin_token}}`)
- **Expected Status:** `200 OK`

---

### Modul 6: Tracker Backlog Game — CRUDS (`/api/play-logs`)

#### 6.1 Tambah Game ke Backlog
- **Method & URL:** `POST {{base_url}}/play-logs`
- **Auth:** Bearer Token (`{{user_token}}`)
- **Body (`raw` → `JSON`):**
  ```json
  {
    "game_id": 1,
    "status": "playing",
    "progress_percent": 35,
    "hours_played": 18.5,
    "started_at": "2026-12-01"
  }
  ```
- **Expected Status:** `201 Created` *(Status yang valid: `wishlist`, `playing`, `completed`, `dropped`)*.

#### 6.2 List, Filter Status & Search Backlog Milik Sendiri
- **Method & URL:** `GET {{base_url}}/play-logs?status=playing&search=elden&page=1&limit=10`
- **Auth:** Bearer Token (`{{user_token}}`)
- **Expected Status:** `200 OK`

#### 6.3 Detail Backlog (Beserta Daftar `progressNotes`)
- **Method & URL:** `GET {{base_url}}/play-logs/1`
- **Auth:** Bearer Token (`{{user_token}}`)
- **Expected Status:** `200 OK`

#### 6.4 Update Status / Progres Backlog
- **Method & URL:** `PUT {{base_url}}/play-logs/1`
- **Auth:** Bearer Token (`{{user_token}}`)
- **Body (`raw` → `JSON`):**
  ```json
  {
    "status": "completed",
    "hours_played": 64.5,
    "completed_at": "2026-12-30"
  }
  ```
- **Expected Status:** `200 OK` *(Jika status diubah ke `completed` tanpa mengisi `progress_percent`, otomatis menjadi `100`)*.

#### 6.5 Hapus Game dari Backlog
- **Method & URL:** `DELETE {{base_url}}/play-logs/1`
- **Auth:** Bearer Token (`{{user_token}}`)
- **Expected Status:** `200 OK`

---

### Modul 7: Catatan Progres Bermain — CRUDS (`/api/progress-notes`)

*(Pastikan sudah ada `play_log_id` milik user tersebut terlebih dahulu, misalnya `id = 1`).*

#### 7.1 Tambah Catatan Progres + Upload Screenshot (Multer)
- **Method & URL:** `POST {{base_url}}/progress-notes`
- **Auth:** Bearer Token (`{{user_token}}`)
- **Body (`form-data`):**

| Key | Type | Value |
| :--- | :--- | :--- |
| `play_log_id` | Text | `1` |
| `title` | Text | `Berhasil Kalahkan Margit` |
| `note` | Text | `Akhirnya menang setelah upgrade senjata ke +4.` |
| `screenshot` | **File** | *(Opsional: pilih file gambar `.jpg`/`.png`/`.webp`)* |

- **Expected Status:** `201 Created`

#### 7.2 List, Filter & Search Catatan Progres Milik Sendiri
- **Method & URL:** `GET {{base_url}}/progress-notes?play_log_id=1&search=Margit&page=1&limit=10`
- **Auth:** Bearer Token (`{{user_token}}`)
- **Expected Status:** `200 OK`

#### 7.3 Detail Catatan Progres
- **Method & URL:** `GET {{base_url}}/progress-notes/1`
- **Auth:** Bearer Token (`{{user_token}}`)
- **Expected Status:** `200 OK`

#### 7.4 Update Catatan Progres + Ganti Screenshot
- **Method & URL:** `PUT {{base_url}}/progress-notes/1`
- **Auth:** Bearer Token (`{{user_token}}`)
- **Body (`form-data`):**

| Key | Type | Value |
| :--- | :--- | :--- |
| `title` | Text | `Berhasil Kalahkan Margit & Godrick` |
| `note` | Text | `Lanjut eksplorasi Liurnia.` |
| `screenshot` | **File** | *(Opsional: gambar baru)* |

- **Expected Status:** `200 OK`

#### 7.5 Hapus Catatan Progres
- **Method & URL:** `DELETE {{base_url}}/progress-notes/1`
- **Auth:** Bearer Token (`{{user_token}}`)
- **Expected Status:** `200 OK`

---

### Modul 8: Review Komunitas — CRUDS (`/api/reviews`)

#### 8.1 Tulis Review Game
- **Method & URL:** `POST {{base_url}}/reviews`
- **Auth:** Bearer Token (`{{user_token}}`)
- **Body (`raw` → `JSON`):**
  ```json
  {
    "game_id": 1,
    "rating": 9,
    "title": "Open-World Terbaik!",
    "content": "Desain dunia sangat luas, menantang, dan memuaskan untuk dijelajahi.",
    "is_spoiler": false
  }
  ```
- **Expected Status:** `201 Created`

#### 8.2 List, Filter & Search Review Komunitas
- **Method & URL:** `GET {{base_url}}/reviews?game_id=1&min_rating=8&is_spoiler=false&search=Open-World&page=1&limit=10`
- **Auth:** No Auth (Publik)
- **Expected Status:** `200 OK`

#### 8.3 Detail Review
- **Method & URL:** `GET {{base_url}}/reviews/1`
- **Auth:** No Auth (Publik)
- **Expected Status:** `200 OK`

#### 8.4 Update Review Pribadi (Hanya Pemilik Review)
- **Method & URL:** `PUT {{base_url}}/reviews/1`
- **Auth:** Bearer Token (`{{user_token}}`)
- **Body (`raw` → `JSON`):**
  ```json
  {
    "rating": 10,
    "title": "Masterpiece Wajib Main!",
    "content": "Setelah tamat 100%, game ini benar-benar layak dapat nilai sempurna.",
    "is_spoiler": false
  }
  ```
- **Expected Status:** `200 OK`

#### 8.5 Hapus Review (Owner atau Moderasi Admin)
- **Method & URL:** `DELETE {{base_url}}/reviews/1`
- **Auth:** Bearer Token (`{{user_token}}` untuk hapus review sendiri, atau `{{admin_token}}` untuk moderasi review user lain)
- **Expected Status:** `200 OK`

---

## 4. Skenario Uji Negatif (Validasi, Error Handling, RBAC, Multer, Rate Limit)

| Skenario Uji | Request Contoh | Expected Status |
| :--- | :--- | :--- |
| **Tanpa Token JWT** | `GET {{base_url}}/play-logs` tanpa header Authorization | `401 Unauthorized` |
| **RBAC Ditolak (Bukan Admin)** | `POST {{base_url}}/genres` pakai `{{user_token}}` | `403 Forbidden` |
| **Validasi Input Gagal** | `POST {{base_url}}/reviews` dengan `rating: 15` atau `content: "pendek"` | `400 Bad Request` |
| **Upload Format Salah (Multer)** | Upload file `.pdf`/`.txt` pada `PUT {{base_url}}/auth/me` field `avatar` | `400 Bad Request` |
| **Upload Ukuran > 3MB (Multer)** | Upload gambar > 3MB pada field `cover`/`avatar`/`screenshot` | `400 Bad Request` |
| **Duplikat Data (Unique)** | `POST {{base_url}}/play-logs` dengan `game_id` yang sama 2x | `409 Conflict` |
| **Duplikat Import RAWG** | `POST {{base_url}}/games/import/3328` sebanyak 2x | `409 Conflict` |
| **Resource Tidak Ditemukan** | `GET {{base_url}}/games/99999` | `404 Not Found` |
| **Endpoint Tidak Ditemukan** | `GET {{base_url}}/tidak-ada` | `404 Not Found` |
| **Rate Limiter Auth** | Kirim `POST {{base_url}}/auth/login` > 20x dalam 15 menit | `429 Too Many Requests` |
