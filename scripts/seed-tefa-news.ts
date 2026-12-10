import "dotenv/config"
import fs from "node:fs"
import path from "node:path"
import { db, isDatabaseConfigured } from "@/lib/db"
import { news } from "@/lib/db/schema"
import {
  detectImageMimeFromBytes,
  optimizeImageBuffer,
  uploadImageToStorage,
} from "@/lib/storage"

const DOCS_DIR =
  process.env.TEFA_NEWS_PHOTOS_DIR ||
  "C:\\Users\\advan\\Downloads\\TEFA\\Dokumentasi Resmi"

const PHOTO_FILES = {
  cover: "PERESMIAN SOFT LOUNCHING TEFA FORTIS PPLG SMKN 2 SURAKARTA (14-10-2026).jpg",
  pakSugiyono: "Pak Sugiyono - Kepala Sekolah SMK N 2 Surakarta.jpg",
  pakSidik: "Pak Sidik - Kepala Jurusan PPLG.jpg",
  buFitri: "Bu Fitri - Fortis Digital ID.jpg",
  pakDanu: "Pak Danu - Perwakilan Solo Technopark.jpg",
} as const

async function uploadNewsPhoto(
  filename: string,
  targetSlug: string
): Promise<string> {
  const fullPath = path.join(DOCS_DIR, filename)
  const rawBuffer = fs.readFileSync(fullPath)
  const detectedMime = detectImageMimeFromBytes(rawBuffer)
  if (!detectedMime) {
    throw new Error(`Format gambar tidak valid: ${fullPath}`)
  }

  const optimized = await optimizeImageBuffer(rawBuffer, detectedMime, "project")
  const key = `uploads/news/${targetSlug}.${optimized.extension}`
  const url = await uploadImageToStorage({
    body: optimized.buffer,
    contentType: optimized.contentType,
    key,
  })

  if (!url) {
    throw new Error("Object Storage (S3/R2) belum dikonfigurasi.")
  }

  console.log(
    `Uploaded ${targetSlug}.${optimized.extension} (${Math.round(
      optimized.originalBytes / 1024
    )} KB -> ${Math.round(optimized.optimizedBytes / 1024)} KB)`
  )
  return url
}

async function main() {
  if (!isDatabaseConfigured()) {
    console.error("DATABASE_URL belum dikonfigurasi.")
    process.exit(1)
  }

  if (!fs.existsSync(DOCS_DIR)) {
    console.error(`Folder dokumentasi tidak ditemukan: ${DOCS_DIR}`)
    process.exit(1)
  }

  const [coverUrl, sugiyonoUrl, sidikUrl, fitriUrl, danuUrl] = await Promise.all([
    uploadNewsPhoto(PHOTO_FILES.cover, "soft-launching-tefa-fortis-2026-cover"),
    uploadNewsPhoto(PHOTO_FILES.pakSugiyono, "soft-launching-pak-sugiyono"),
    uploadNewsPhoto(PHOTO_FILES.pakSidik, "soft-launching-pak-sidik"),
    uploadNewsPhoto(PHOTO_FILES.buFitri, "soft-launching-bu-fitri"),
    uploadNewsPhoto(PHOTO_FILES.pakDanu, "soft-launching-pak-danu"),
  ])

  const content = [
    "Teaching Factory (TeFa) jurusan Pengembangan Perangkat Lunak dan Gim (PPLG) SMK Negeri 2 Surakarta resmi menggelar **Soft Launching TeFa Fortis PPLG** pada 14 Oktober 2026 di aula sekolah. Mengusung semangat *\"Menjelajahi Masa Depan: Berakar pada Budaya, Mendunia dengan Teknologi\"*, peresmian ini menandai langkah baru sekolah dalam menghadirkan unit produksi perangkat lunak yang dikelola langsung oleh siswa dengan pendampingan mitra industri.",
    "Acara ini dibuka dengan sambutan dari Kepala SMK Negeri 2 Surakarta, Bapak Sugiyono, yang menyampaikan dukungan penuh terhadap hadirnya ruang belajar berbasis proyek nyata agar siswa terbiasa bekerja dengan standar industri sejak di bangku SMK.",
    `![Sambutan Kepala SMK Negeri 2 Surakarta, Bapak Sugiyono, dalam acara Soft Launching TeFa Fortis PPLG](${sugiyonoUrl})`,
    "Kepala Jurusan PPLG, Bapak Sidik, turut memaparkan arah pengembangan TeFa PPLG sebagai wadah kolaborasi siswa kelas XI dan XII - mulai dari perancangan antarmuka, pengembangan aplikasi web maupun mobile, hingga pengelolaan proyek bagi UMKM dan instansi.",
    `![Paparan Kepala Jurusan PPLG, Bapak Sidik, mengenai arah pengembangan TeFa PPLG SMKN 2 Surakarta](${sidikUrl})`,
    "Peresmian ini mendapat dukungan langsung dari **Fortis Digital ID** sebagai mitra industri pendukung. Perwakilan Fortis Digital ID, Ibu Fitri, hadir memberikan sambutan serta berbagi pandangan mengenai pentingnya kesiapan talenta muda menghadapi kebutuhan industri digital saat ini.",
    `![Sambutan Ibu Fitri selaku perwakilan mitra industri Fortis Digital ID](${fitriUrl})`,
    "Turut hadir pula perwakilan dari **Solo Technopark**, Bapak Danu, yang memberikan apresiasi sekaligus memperkuat sinergi antara sekolah, mitra industri, dan ekosistem inovasi teknologi di Kota Surakarta.",
    `![Bapak Danu selaku perwakilan Solo Technopark menyampaikan dukungan pada ekosistem inovasi TeFa PPLG](${danuUrl})`,
    "Melalui Soft Launching TeFa Fortis PPLG ini, siswa diharapkan tidak hanya mengasah kemampuan teknis di kelas, tetapi juga mampu melahirkan karya digital yang bermanfaat nyata bagi masyarakat dan dunia usaha, sejalan dengan slogan untuk tetap berakar pada budaya lokal sambil melangkah mendunia lewat teknologi.",
  ].join("\n\n")

  // Gantikan seluruh berita seeder lama dengan 1 berita utama resmi
  await db.delete(news)

  await db.insert(news).values({
    id: "news-soft-launching-tefa-fortis-2026",
    title: "Peresmian Soft Launching TeFa Fortis PPLG SMKN 2 Surakarta",
    slug: "peresmian-soft-launching-tefa-fortis-pplg-smkn-2-surakarta",
    coverImage: coverUrl,
    content,
    author: "Diazt Muhammad Firmansyah",
    createdAt: new Date("2026-10-14T09:00:00+07:00"),
  })

  console.log("Selesai menerbitkan berita utama Soft Launching TeFa Fortis PPLG!")
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Gagal seed berita utama TeFa:", err)
    process.exit(1)
  })
