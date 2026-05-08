# PRODUCT REQUIREMENT DOCUMENT (PRD)
# Skincare Journey and Activity Tracker

## 1. Product Overview
### Product Name
Skincare Journey and Activity Tracker

### Product Type
Responsive Web App (PWA Ready)

### Product Description
Platform berbasis web untuk membantu user membangun habit skincare yang konsisten melalui checklist aktivitas, kalender treatment mingguan, reminder, product inventory, dan tracking progress.

## 2. Problem Statement
Masalah utama user skincare:
- Tidak konsisten menjalankan routine.
- Bingung urutan pemakaian produk.
- Tidak punya reminder yang fleksibel.
- Sulit melihat progress harian dan mingguan.
- Punya banyak produk tetapi tidak terjadwal.

Dampak:
- Routine sering putus.
- Produk tidak dipakai optimal.
- User kehilangan motivasi.

## 3. Solution
Membangun sistem habit skincare dengan 5 pilar:
- Contextual activity checklist.
- Weekly treatment calendar.
- Flexible notification.
- Product inventory.
- Consistency dashboard + gamification.

## 4. Target Users
### Primary Users
- Mahasiswa.
- Pekerja kantoran.
- User skincare pemula sampai menengah.
- Usia 18 sampai 35 tahun.

### Secondary Users
- Skincare enthusiast.
- Beauty content creator.
- User habit tracker.

## 5. Core Features (Global)
### 5.1 Contextual Activity Checklist
- Create activity (contoh: Morning Routine, Night Routine, Workout Routine, Mask Day).
- Add/edit/reorder checklist item.
- Mark item done/undone.
- Save completion progress per activity.

### 5.2 Weekly Treatment Calendar
- Weekly schedule treatment (mask, peeling, skin reset, recovery).
- Status warna per hari:
- Hijau: semua selesai.
- Kuning: sebagian selesai.
- Merah: miss.
- Biru: scheduled.

### 5.3 Notification System
- Reminder per activity dan jam.
- Toggle ON/OFF.
- Pre-reminder (opsional) 10-30 menit sebelum jadwal.

### 5.4 Product Inventory
- CRUD produk skincare.
- Field: name, category, brand, notes, expiry_date.
- Expiry tracker (safe, expiring soon, expired).
- Relasi produk ke checklist.

### 5.5 Dashboard and Analytics
- Daily completion.
- Streak harian.
- Weekly consistency.
- Activity log.
- Badge gamification.

## 6. Navigation and Page Structure
Sidebar utama:
- Dashboard.
- My Routines.
- Calendar.
- Products.
- Progress.
- Settings.

## 7. RPD Detail Per Page
Section ini merinci fungsi tiap page dan semua fitur yang tampil di landing/dashboard.

### 7.1 Dashboard Page (Landing)
Tujuan:
- Memberi ringkasan kondisi skincare user hari ini.
- Mengarahkan user ke aksi cepat yang paling penting.

Komponen landing dan fungsinya:

1. Hero Section
- Function:
- Menampilkan motivasi utama (contoh: Stay Consistent, Glow Naturally).
- Menampilkan progress high-level hari ini.
- Data:
- `todayCompletion`, `streakDays`, `productsExpiringSoon`.
- Actions:
- CTA `Start Today's Routine`.

2. Today Routine Overview
- Function:
- Menampilkan daftar routine hari ini + progress bar per routine.
- Membantu user melihat routine mana yang belum selesai.
- Data:
- `activities[]`, completion item per activity.
- Actions:
- Klik routine untuk buka detail di `My Routines`.

3. Skin Condition Tracker
- Function:
- Menampilkan indikator kondisi kulit (hydration, acne progress, oil control, skin mood).
- Data:
- `skinMetrics[]`.
- Actions:
- Klik metrik untuk buka detail histori di `Progress`.

4. Routine Categories
- Function:
- Menampilkan kategori routine yang aktif.
- Data:
- `routineCategories[]`.
- Actions:
- Manage category -> ke `My Routines`.

5. Upcoming Skincare Schedule
- Function:
- Menampilkan event skincare terdekat (mask night, peeling serum, skin reset).
- Data:
- `upcomingEvents[]`.
- Actions:
- View all -> ke `Calendar`.

6. Skincare Education
- Function:
- Menyediakan edukasi singkat actionable (layering, sunscreen, dll).
- Data:
- `skincareEducation`.
- Actions:
- Read more -> artikel detail.

7. Quick Action
- Function:
- Shortcut ke aksi paling sering dipakai.
- Actions:
- Start Routine.
- Add Product.
- Add Reminder.
- View Calendar.

8. Weekly Consistency Calendar
- Function:
- Menampilkan status treatment 7 hari.
- Data:
- `weeklyCalendar[]` dengan status `done`, `partial`, `missed`, `scheduled`.
- Actions:
- Open full calendar -> ke `Calendar`.

9. Product Inventory (Mini)
- Function:
- Menampilkan snapshot produk + status expiry.
- Data:
- `products[]` dan expiry state.
- Actions:
- Add Product / View all -> ke `Products`.

10. My Routines (Mini)
- Function:
- Menampilkan list routine dengan progress bar, checklist visual, streak badge.
- Data:
- `activities[]` + checklist item state.
- Actions:
- Toggle checklist item langsung dari dashboard.
- Open routine detail di `My Routines`.

Acceptance Criteria Dashboard:
- Semua komponen di atas tampil.
- Tidak ada copy/label bertema insurance/healthcare admin.
- Semua CTA mengarah ke page yang sesuai.
- Toggle checklist memperbarui progress tanpa reload penuh.

### 7.2 My Routines Page
Tujuan:
- Menjadi workspace utama untuk menjalankan routine.

Fitur:
- List routine berdasarkan waktu (morning/night/workout).
- Detail checklist per routine.
- Add/Edit/Delete/Reorder checklist item.
- Tandai selesai per item.
- Progress bar per routine.
- Riwayat completion harian.

State penting:
- Empty state saat belum ada routine.
- Error state saat simpan gagal.

Acceptance Criteria:
- User bisa membuat routine baru.
- User bisa reorder item.
- Completion tersimpan dan sinkron ke dashboard.

### 7.3 Calendar Page
Tujuan:
- Menjadwalkan treatment berkala dan memantau konsistensi mingguan.

Fitur:
- Weekly view.
- Assign activity ke hari tertentu.
- Status warna per hari (done/partial/missed/scheduled).
- Reminder indicator per schedule.
- Filter by category (mask day, peeling, recovery).

Acceptance Criteria:
- User bisa tambah/edit/hapus schedule mingguan.
- Perubahan kalender memengaruhi section weekly consistency di dashboard.

### 7.4 Products Page
Tujuan:
- Mengelola inventori produk skincare user.

Fitur:
- Product list + search.
- Add/Edit/Delete product.
- Category, brand, notes, expiry date.
- Expiry alert: safe, expiring soon (<=30 hari), expired.
- Link produk ke checklist routine.

Acceptance Criteria:
- CRUD produk berjalan.
- Produk expiring muncul alert yang jelas.
- Jumlah expiring product muncul di dashboard.

### 7.5 Progress Page
Tujuan:
- Menampilkan analitik habit user agar retention naik.

Fitur:
- Daily/weekly/monthly consistency.
- Streak history.
- Completion trend chart.
- Activity log.
- Badge and milestone unlock.

Acceptance Criteria:
- Data konsistensi sama dengan data completion real.
- Badge otomatis update saat milestone tercapai.

### 7.6 Settings Page
Tujuan:
- Konfigurasi preferensi akun dan notifikasi.

Fitur:
- Profile basic settings.
- Notification settings:
- Reminder ON/OFF global.
- Reminder per routine.
- Waktu reminder default.
- Preferences:
- Theme/lightweight mode.
- Time format.

Acceptance Criteria:
- Perubahan setting tersimpan dan langsung diterapkan.

## 8. Landing-to-Page Mapping
Mapping wajib agar semua kartu di landing punya tujuan jelas:

- Hero CTA -> My Routines (start routine).
- Today Routine Overview -> My Routines.
- Skin Condition Tracker -> Progress.
- Routine Categories -> My Routines.
- Upcoming Skincare Schedule -> Calendar.
- Skincare Education -> Education detail.
- Quick Action `Add Product` -> Products.
- Quick Action `Add Reminder` -> Settings (notifications tab).
- Weekly Consistency Calendar -> Calendar.
- Product Inventory mini -> Products.
- My Routines mini -> My Routines.

## 9. Functional API Scope (MVP)
- `GET /api/dashboard` -> data ringkasan dashboard.
- `GET /api/activities` -> list routine + checklist.
- `POST /api/activities` -> create routine.
- `POST /api/activities/:activityId/items` -> add checklist item.
- `PATCH /api/activities/:activityId/items/:itemId/toggle` -> toggle completion.
- `GET /api/products` -> list produk.
- `POST /api/products` -> create produk.

## 10. Technical Stack (Fullstack and Lightweight)
### Frontend
- React + Vite.
- Tailwind CSS.
- Zustand (state management).
- vite-plugin-pwa.

### Backend
- Node.js.
- Fastify.
- JWT auth (access + refresh token).
- Zod validation.

### Database
- PostgreSQL + Prisma (target production).
- Redis opsional untuk queue reminder.

### Deployment
- Frontend: Vercel/Netlify.
- Backend: Railway/Render/Fly.io.
- DB: Neon/Supabase Postgres.

## 11. Non-Functional Requirements
- First load cepat di mobile.
- API response target < 300 ms untuk operasi utama.
- UI responsive desktop dan mobile.
- Arsitektur modular untuk scale.

## 12. User Flow (Updated)
```mermaid
flowchart TD
A[Register or Login]
--> B[Setup Product Inventory]
--> C[Create Routine]
--> D[Schedule Weekly Calendar]
--> E[Receive Reminder]
--> F[Complete Checklist]
--> G[Save Progress]
--> H[Update Streak and Consistency]
--> I[Review Dashboard and Progress]
```
