import "dotenv/config"
import { db, isDatabaseConfigured } from "./index"
import { news } from "./schema"

async function seed() {
  if (!isDatabaseConfigured()) {
    console.error(
      "DATABASE_URL belum dikonfigurasi (masih menggunakan template placeholder). Isi .env terlebih dahulu sebelum menjalankan seed."
    )
    process.exit(1)
  }

  console.log("Seeding database TeFa PPLG...")

  await db
    .insert(news)
    .values([
      {
        id: "news-tefa-portal-resmi",
        title:
          "Peluncuran Portal Resmi TeFa PPLG SMKN 2 Surakarta & Layanan Pemesanan Software",
        slug: "peluncuran-portal-resmi-tefa-pplg-smkn2-surakarta",
        content:
          "Teaching Factory PPLG SMK Negeri 2 Surakarta resmi meluncurkan portal portofolio siswa dan layanan pemesanan perangkat lunak industri untuk UMKM serta mitra DUDI.",
        author: "Tim Studio TeFa PPLG",
      },
    ])
    .onConflictDoNothing()

  console.log(
    "Seed dasar selesai! Jalankan scripts/seed-tefa-members.ts, scripts/seed-tefa-projects.ts, dan scripts/seed-tefa-news.ts untuk data lengkap."
  )
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Gagal menjalankan seed:", err)
    process.exit(1)
  })
