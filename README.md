# TeFa PPLG — SMKN 2 Surakarta

Portal showcase karya siswa dan pemesanan layanan perangkat lunak resmi Teaching Factory (TeFa) PPLG SMK Negeri 2 Surakarta.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-16.2.6-black)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.2.4-149eca)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38bdf8)](https://tailwindcss.com/)
[![Drizzle ORM](https://img.shields.io/badge/Drizzle_ORM-0.45-c5f74f)](https://orm.drizzle.team/)

## Installation

Clone repository dan install dependensi menggunakan `pnpm`:

```bash
git clone https://github.com/DiaztMF/Tefa-PPLG.git
cd Tefa-PPLG
pnpm install
```

Salin `.env.example` menjadi `.env`, isi koneksi database PostgreSQL, `BETTER_AUTH_SECRET`, serta kredensial S3/R2, lalu jalankan migrasi:

```bash
cp .env.example .env
pnpm db:migrate
```

## Quick Start

```bash
# Jalankan development server (Turbopack)
pnpm dev

# Verifikasi test, typecheck, lint, dan production build
pnpm test
pnpm typecheck
pnpm lint
pnpm build
```

## What

Portal web berbasis Next.js 16 App Router yang menggabungkan etalase karya perangkat lunak siswa (`Showcase`), direktori talenta angkatan (`Students`), publikasi rilis (`News`), serta formulir pengajuan proyek (`Brief`) yang terhubung ke tiga workspace terpisah: **Admin CMS**, **Student Workspace**, dan **Client Portal**.

## Why

Banyak portofolio sekolah hanya berupa arsip statis sehingga calon mitra industri (DUDI) dan UMKM kesulitan melihat demo aplikasi nyata, melacak tim pengembangnya, atau langsung memesan proyek. TeFa PPLG menyatukan showcase interaktif (preview screenshot WebP + live iframe), pembaruan profil mandiri siswa dengan login username, pengajuan & pelacakan brief klien berbasis token, serta kurasi admin dalam satu aplikasi ringan.

## API / Routes

### Halaman Utama & Workspace
- `/` — Landing page layanan, highlight showcase, statistik real-time, dan modal pengajuan brief
- `/showcase`, `/showcase/[id]` — Katalog karya terfilter kategori/tech stack dan detail proyek + preview
- `/students`, `/students/[id]` — Direktori siswa & alumni (kelas dihitung otomatis dari `entryYear`)
- `/news`, `/news/[slug]` — Indeks dan halaman baca berita/rilis studio
- `/login` — Login multi-role (Admin, Student via username/email, Client + registrasi)
- `/student/*` — Workspace siswa (ringkasan, proyek, ajukan/edit proyek, profil & ubah sandi)
- `/client/*` — Portal klien (ringkasan, ajukan brief, lacak & klaim brief via token)
- `/admin/*` — CMS admin (overview, kurasi proyek, data siswa, inbound briefs, berita)

### API Endpoints
- `GET/POST /api/projects`, `PUT/PATCH/DELETE /api/projects/[id]` — CRUD & kurasi status proyek
- `GET/POST /api/students`, `PUT/DELETE /api/students/[id]`, `GET /api/students/public` — Data talenta siswa
- `GET/PATCH /api/student/profile` — Pembaruan profil mandiri siswa
- `GET/POST /api/brief`, `PATCH/DELETE /api/brief/[id]`, `POST /api/client/briefs/claim` — Pengajuan, tracking, dan klaim brief
- `GET/POST /api/news`, `PUT/DELETE /api/news/[id]` — Publikasi artikel berita
- `POST /api/upload` — Upload gambar dengan validasi magic bytes, optimasi WebP (`512px`/`1600px`), dan header `Cache-Control: immutable`
- `POST /api/account/change-password` — Ubah kata sandi (rate-limited) + reset flag `mustChangePassword`
- `POST /api/client/register`, `GET /api/stats`, `/api/auth/[...all]` — Registrasi klien, statistik publik, dan Better Auth

## Examples

### Seeding Data Produksi (Anggota, Proyek, Berita)

```bash
# 1. Buat akun admin awal
pnpm db:seed-admin

# 2. Seed anggota TeFa (kompres foto -> WebP S3/R2 + akun username)
pnpm exec tsx scripts/seed-tefa-members.ts

# 3. Seed 3 karya portofolio (Menoo, NeuroCycle, KlikHadir)
pnpm exec tsx scripts/seed-tefa-projects.ts

# 4. Seed berita resmi & bersihkan brief dummy
pnpm exec tsx scripts/seed-tefa-news.ts
```

### Menjalankan via Docker

```bash
docker compose up --build -d
```

## Architecture & Development Guides

Panduan konvensi kode, aturan Next.js 16, Drizzle ORM, TypeScript strict, dan komponen UI tersedia lengkap di [`AGENTS.md`](AGENTS.md).

## License

Dirilis di bawah lisensi [MIT](LICENSE).
