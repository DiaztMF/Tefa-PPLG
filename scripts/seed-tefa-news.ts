import "dotenv/config"
import { inArray } from "drizzle-orm"
import { db, isDatabaseConfigured } from "@/lib/db"
import { briefs, news } from "@/lib/db/schema"

interface NewsSeed {
  id: string
  title: string
  slug: string
  author: string
  content: string
}

const TEFA_NEWS: NewsSeed[] = [
  {
    id: "news-tefa-portal-resmi",
    title:
      "Peluncuran Portal Resmi TeFa PPLG SMKN 2 Surakarta & Layanan Pemesanan Software",
    slug: "peluncuran-portal-resmi-tefa-pplg-smkn2-surakarta",
    author: "Tim Studio TeFa PPLG",
    content:
      "Teaching Factory (TeFa) Pengembangan Perangkat Lunak dan Gim (PPLG) SMK Negeri 2 Surakarta resmi menghadirkan portal showcase karya siswa dan layanan pemesanan perangkat lunak untuk UMKM, sekolah, dan mitra industri.\n\nMelalui portal ini, calon klien dapat meninjau portofolio aplikasi yang dikembangkan langsung oleh siswa, mempelajari stack teknologi yang digunakan, serta mengajukan brief proyek secara terstruktur dengan pelacakan status secara real-time.",
  },
  {
    id: "news-tefa-tiga-karya-unggulan",
    title:
      "Tiga Produk Unggulan Siswa TeFa PPLG: Menoo, NeuroCycle, dan KlikHadir",
    slug: "tiga-produk-unggulan-siswa-tefa-pplg-menoo-neurocycle-klikhadir",
    author: "Instruktur Industri PPLG",
    content:
      "Studio TeFa PPLG SMKN 2 Surakarta merilis tiga aplikasi web produksi yang kini dapat dicoba langsung melalui katalog showcase:\n\n1. Menoo (menoo.my.id) — Platform Cloud POS multi-tenant dan QR self-ordering untuk bisnis F&B dengan manajemen stok berbasis resep dan integrasi pembayaran online, dikembangkan oleh Diazt Muhammad Firmansyah dan Satrio Ernesto Utomo.\n2. NeuroCycle (neurocycle.my.id) — Asisten pintar pemilahan sampah berbasis Gemini AI dan TensorFlow.js lengkap dengan peta lokasi daur ulang NeuroMap, dikembangkan oleh Favian Yusuf Ashari.\n3. KlikHadir (klikhadir.my.id) — Sistem absensi sekolah terpadu multi-role berbasis Laravel, Inertia.js, dan React, dikembangkan oleh Velove dan Salma.",
  },
  {
    id: "news-tefa-anggota-2026",
    title:
      "14 Talenta Siswa Kelas XI & XII Bergabung dalam Studio TeFa PPLG SMKN 2 Surakarta",
    slug: "14-talenta-siswa-kelas-xi-dan-xii-studio-tefa-pplg-smkn2-surakarta",
    author: "Tim Studio TeFa PPLG",
    content:
      "Sebanyak 14 siswa aktif dari kelas XI dan XII jurusan PPLG SMK Negeri 2 Surakarta tergabung dalam tim produksi Teaching Factory untuk mengerjakan layanan Web Application, Mobile Application, UI/UX Design, serta Digital Products & Templates.\n\nSetiap proyek dikerjakan dengan alur kerja standar industri software house—mulai dari perancangan antarmuka, pengembangan full-stack, pengujian otomatis, hingga deployment ke cloud dengan pendampingan instruktur.",
  },
]

async function main() {
  if (!isDatabaseConfigured()) {
    console.error("DATABASE_URL belum dikonfigurasi.")
    process.exit(1)
  }

  // Bersihkan brief dan berita dummy seed lama sebelum portal dibuka ke publik
  await db.delete(briefs).where(inArray(briefs.id, ["brief-01", "brief-02"]))
  await db.delete(news).where(inArray(news.id, ["news-01", "news-02"]))

  for (const item of TEFA_NEWS) {
    await db
      .insert(news)
      .values({
        id: item.id,
        title: item.title,
        slug: item.slug,
        author: item.author,
        content: item.content,
      })
      .onConflictDoUpdate({
        target: news.id,
        set: {
          title: item.title,
          slug: item.slug,
          author: item.author,
          content: item.content,
        },
      })
    console.log(`Berita disiapkan: ${item.title}`)
  }

  console.log("Selesai membersihkan dummy briefs dan menyiapkan berita TeFa!")
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Gagal seed berita TeFa:", err)
    process.exit(1)
  })
