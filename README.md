# Sistem Peminjaman Kunci Ruangan Kampus
**Universitas Kristen Wira Wacana Sumba (UNKRISWINA Sumba)**

Aplikasi web full-stack berbasis **Next.js (App Router)**, **JavaScript**, **Prisma ORM**, **MySQL 8 (InnoDB)**, **Tailwind CSS**, dan **Auth.js (NextAuth)** yang dibangun mengikuti rancangan *Software Architecture Document (SAD) Evaluasi 3*.

## Struktur Layered Architecture
- **Presentation Layer (`src/app`, `src/middleware.js`, `src/actions`, `src/validations`, `src/components`)**: Routing App Router, proteksi sesi & peran pada Middleware, validasi input Zod, serta komponen antarmuka React responsif.
- **Business Layer (`src/services`)**: Logika aturan bisnis (`auth.service.js`, `room.service.js`, `borrowing.service.js`, `report.service.js`) termasuk pembatasan 1 peminjaman aktif per pengguna, pencegahan bentrok jadwal, serta kalkulasi keterlambatan.
- **Data Layer (`src/repositories`, `prisma/schema.prisma`)**: Akses data terparameter via Prisma Client dengan transaksi atomik dan pembaruan bersyarat (`AD-07`).

## Cara Menjalankan di Lokal
1. Salin berkas environment:
   ```bash
   cp .env.example .env
   ```
   Sesuaikan `DATABASE_URL` dengan kredensial MySQL 8 lokal Anda dan isi `AUTH_SECRET`.
2. Instal dependensi:
   ```bash
   npm install
   ```
3. Jalankan migrasi basis data Prisma & isi data awal (*seeding*):
   ```bash
   npm run db:migrate
   npm run db:seed
   ```
4. Jalankan server pengembangan:
   ```bash
   npm run dev
   ```
5. Jalankan pengujian unit Vitest:
   ```bash
   npm test
   ```

## Akun Demo Hasil Seeding (Password: `123456`)
- **Mahasiswa**: `umbu.mhs` / `123456`
- **Dosen**: `yulius.dosen` / `123456`
- **Petugas / Admin (Security)**: `lukas.admin` / `123456`
