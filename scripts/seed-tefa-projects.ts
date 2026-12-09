import "dotenv/config"
import { inArray } from "drizzle-orm"
import { db, isDatabaseConfigured } from "@/lib/db"
import { projects, projectStudents } from "@/lib/db/schema"
import {
  detectImageMimeFromBytes,
  optimizeImageBuffer,
  uploadImageToStorage,
} from "@/lib/storage"

interface PortfolioProjectSeed {
  id: string
  title: string
  category: string
  description: string
  longDescription: string
  liveUrl: string
  repoUrl: string
  techStack: string[]
  submittedBy: string
  team: { studentId: string; role: string }[]
}

const PORTFOLIO_PROJECTS: PortfolioProjectSeed[] = [
  {
    id: "proj-menoo",
    title: "Menoo — Cloud POS & QR Self-Ordering",
    category: "Web Application",
    description:
      "Platform Cloud POS multi-tenant dan QR self-ordering untuk kafe serta restoran, lengkap dengan manajemen stok bahan berbasis resep dan pembayaran online.",
    longDescription:
      "Menoo mengintegrasikan operasional kasir (POS), pelacakan pesanan dapur real-time, manajemen menu dan kategori, kontrol stok bahan baku berbasis resep (COGS otomatis), serta self-checkout pelanggan via QR meja.\n\nDibangun dengan isolasi data multi-tenant yang aman, database row locking untuk penarikan saldo merchant, integrasi payment gateway Xendit, pencetakan struk termal 58mm/80mm, serta penyimpanan aset di Cloudflare R2.",
    liveUrl: "https://www.menoo.my.id",
    repoUrl: "https://github.com/DiaztMF/Menoo",
    techStack: [
      "Next.js",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "Drizzle ORM",
      "PostgreSQL",
      "Better Auth",
      "Zustand",
      "Xendit",
      "Cloudflare R2",
    ],
    submittedBy: "std-diazt-muhammad",
    team: [
      { studentId: "std-diazt-muhammad", role: "Full-Stack Developer" },
      { studentId: "std-satrio-ernesto", role: "Full-Stack Developer" },
    ],
  },
  {
    id: "proj-neurocycle",
    title: "NeuroCycle — AI Waste Classification & Eco-Reward",
    category: "Web Application",
    description:
      "Asisten pintar pemilahan sampah berbasis AI (Gemini & TensorFlow.js) dengan peta titik daur ulang NeuroMap, riwayat pemindaian, dan sistem poin reward.",
    longDescription:
      "NeuroCycle membantu pengguna mengenali jenis sampah secara instan melalui kamera perangkat menggunakan kombinasi TensorFlow.js (MobileNet/COCO-SSD) dan Google Gemini AI.\n\nDilengkapi dengan peta interaktif Google Maps (NeuroMap) untuk menemukan lokasi bank sampah/drop point, pemindaian QR, riwayat scan, analitik kontribusi lingkungan via Recharts, serta gamifikasi poin NeuroPoints.",
    liveUrl: "https://neurocycle.my.id",
    repoUrl: "https://github.com/fyngaming/NeuroCycle",
    techStack: [
      "React",
      "TypeScript",
      "Tailwind CSS",
      "Gemini AI",
      "TensorFlow.js",
      "Google Maps",
      "Firebase",
      "Express",
      "Recharts",
    ],
    submittedBy: "std-favian-yusuf",
    team: [
      { studentId: "std-favian-yusuf", role: "AI & Full-Stack Developer" },
    ],
  },
  {
    id: "proj-klikhadir",
    title: "KlikHadir — Sistem Absensi Sekolah Terpadu",
    category: "Web Application",
    description:
      "Aplikasi web absensi sekolah modern multi-role (Admin, Guru, Siswa) berbasis Laravel, Inertia.js, dan React untuk pencatatan kehadiran dan rekap laporan.",
    longDescription:
      "KlikHadir mempermudah manajemen kehadiran guru dan siswa dalam satu portal terpadu dengan pemisahan hak akses berbasis role (Admin, Guru, dan Siswa).\n\nDibangun menggunakan Laravel sebagai backend, Inertia.js sebagai jembatan SPA tanpa API terpisah, serta React, Tailwind CSS, dan Radix UI untuk antarmuka yang cepat, responsif, dan dilengkapi grafik rekap kehadiran.",
    liveUrl: "https://klikhadir.my.id",
    repoUrl: "https://github.com/Velove21/absensi-web",
    techStack: [
      "Laravel",
      "React",
      "Inertia.js",
      "TypeScript",
      "Tailwind CSS",
      "Radix UI",
      "Recharts",
    ],
    submittedBy: "std-velove",
    team: [
      { studentId: "std-velove", role: "Full-Stack Developer" },
      { studentId: "std-salma", role: "Full-Stack Developer" },
    ],
  },
]

async function captureAndUploadCover(
  projectId: string,
  liveUrl: string
): Promise<string | null> {
  try {
    const apiUrl = `https://api.microlink.io/?url=${encodeURIComponent(liveUrl)}&screenshot=true`
    const metaRes = await fetch(apiUrl, { signal: AbortSignal.timeout(25000) })
    if (!metaRes.ok) return null
    const metaJson = (await metaRes.json()) as {
      status?: string
      data?: { screenshot?: { url?: string } }
    }
    const shotUrl = metaJson.data?.screenshot?.url
    if (!shotUrl) return null

    const imgRes = await fetch(shotUrl, { signal: AbortSignal.timeout(25000) })
    if (!imgRes.ok) return null
    const rawBuffer = Buffer.from(await imgRes.arrayBuffer())
    const detectedMime = detectImageMimeFromBytes(rawBuffer)
    if (!detectedMime) return null

    const optimized = await optimizeImageBuffer(
      rawBuffer,
      detectedMime,
      "project"
    )
    const key = `uploads/projects/${projectId}.${optimized.extension}`
    return await uploadImageToStorage({
      body: optimized.buffer,
      contentType: optimized.contentType,
      key,
    })
  } catch (err) {
    console.warn(`Preview screenshot gagal untuk ${liveUrl}:`, err)
    return null
  }
}

async function main() {
  if (!isDatabaseConfigured()) {
    console.error("DATABASE_URL belum dikonfigurasi.")
    process.exit(1)
  }

  // Hapus proyek dummy seed lama agar showcase hanya menampilkan karya asli TeFa
  await db
    .delete(projects)
    .where(inArray(projects.id, ["proj-01", "proj-02", "proj-03", "proj-04"]))

  for (const proj of PORTFOLIO_PROJECTS) {
    const coverImage = await captureAndUploadCover(proj.id, proj.liveUrl)

    await db
      .insert(projects)
      .values({
        id: proj.id,
        title: proj.title,
        category: proj.category,
        description: proj.description,
        longDescription: proj.longDescription,
        coverImage,
        liveUrl: proj.liveUrl,
        repoUrl: proj.repoUrl,
        techStack: JSON.stringify(proj.techStack),
        status: "approved",
        submittedBy: proj.submittedBy,
      })
      .onConflictDoUpdate({
        target: projects.id,
        set: {
          title: proj.title,
          category: proj.category,
          description: proj.description,
          longDescription: proj.longDescription,
          ...(coverImage ? { coverImage } : {}),
          liveUrl: proj.liveUrl,
          repoUrl: proj.repoUrl,
          techStack: JSON.stringify(proj.techStack),
          status: "approved",
          submittedBy: proj.submittedBy,
        },
      })

    for (const member of proj.team) {
      await db
        .insert(projectStudents)
        .values({
          projectId: proj.id,
          studentId: member.studentId,
          role: member.role,
        })
        .onConflictDoNothing()
    }

    console.log(
      `Proyek disiapkan: ${proj.title} (cover=${coverImage ? "uploaded WebP" : "dynamic microlink"})`
    )
  }

  console.log("Selesai menyiapkan 3 proyek portofolio TeFa!")
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Gagal seed proyek TeFa:", err)
    process.exit(1)
  })
