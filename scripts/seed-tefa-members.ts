import "dotenv/config"
import fs from "node:fs"
import path from "node:path"
import { eq, or } from "drizzle-orm"
import { auth } from "@/lib/auth"
import { db, isDatabaseConfigured } from "@/lib/db"
import * as schema from "@/lib/db/schema"
import {
  detectImageMimeFromBytes,
  optimizeImageBuffer,
  uploadImageToStorage,
} from "@/lib/storage"

const DEFAULT_PASSWORD = "password"

const AVATARS_DIR =
  process.env.TEFA_AVATARS_DIR ||
  "C:\\Users\\advan\\.gemini\\antigravity-cli\\brain\\9888818b-b845-4f82-a738-aab7332285cb\\scratch\\avatars"

interface MemberSeed {
  name: string
  username: string
  entryYear: number
}

const TEFA_MEMBERS: MemberSeed[] = [
  { name: "Aizat Fahim Firmansyah", username: "aizat.fahim", entryYear: 2025 },
  { name: "Dintania Aulia Putri", username: "dintania.aulia", entryYear: 2025 },
  { name: "Favian Yusuf Ashari", username: "favian.yusuf", entryYear: 2024 },
  { name: "Felisianna Olive Drisana", username: "felisianna.olive", entryYear: 2025 },
  { name: "Jason Christopher Hukom", username: "jason.christopher", entryYear: 2025 },
  { name: "Josua Bagus Rusdianto", username: "josua.bagus", entryYear: 2025 },
  { name: "Muhammad Akbar Ramadhani", username: "muhammad.akbar", entryYear: 2025 },
  { name: "Nalasyifa Amaranggana", username: "nalasyifa.amaranggana", entryYear: 2025 },
  { name: "Ratu Dewi Kencana Sari", username: "ratu.dewi", entryYear: 2025 },
  { name: "Satrio Ernesto Utomo", username: "satrio.ernesto", entryYear: 2025 },
  { name: "Stefanus Natalino Putra Pratama", username: "stefanus.natalino", entryYear: 2025 },
  { name: "Velove Azalia Putri Febrianto", username: "velove", entryYear: 2024 },
  { name: "Salma Basalamah", username: "salma", entryYear: 2024 },
  { name: "Diazt Muhammad Firmansyah", username: "diazt.muhammad", entryYear: 2024 },
]

async function uploadOptimizedAvatar(username: string): Promise<string> {
  const filePath = path.join(AVATARS_DIR, `${username}.jpg`)
  const rawBuffer = fs.readFileSync(filePath)
  const detectedMime = detectImageMimeFromBytes(rawBuffer)
  if (!detectedMime) {
    throw new Error(`Format gambar tidak valid untuk ${filePath}`)
  }

  const optimized = await optimizeImageBuffer(rawBuffer, detectedMime, "avatar")
  const key = `uploads/avatars/${username}.${optimized.extension}`
  const url = await uploadImageToStorage({
    body: optimized.buffer,
    contentType: optimized.contentType,
    key,
  })

  if (!url) {
    throw new Error("Konfigurasi Object Storage (S3/R2) di .env belum lengkap.")
  }

  return url
}

async function main() {
  if (!isDatabaseConfigured()) {
    console.error("DATABASE_URL belum dikonfigurasi.")
    process.exit(1)
  }

  if (!fs.existsSync(AVATARS_DIR)) {
    console.error(
      `Direktori avatar tidak ditemukan: ${AVATARS_DIR}. Set TEFA_AVATARS_DIR terlebih dahulu.`
    )
    process.exit(1)
  }

  for (const member of TEFA_MEMBERS) {
    const email = `${member.username}@siswa.tefa.smkn2solo.sch.id`
    const avatarUrl = await uploadOptimizedAvatar(member.username)

    const existingUser = await db.query.user.findFirst({
      where: or(
        eq(schema.user.username, member.username),
        eq(schema.user.email, email)
      ),
    })

    let userId: string

    if (!existingUser) {
      const created = await auth.api.signUpEmail({
        body: {
          name: member.name,
          email,
          password: DEFAULT_PASSWORD,
          username: member.username,
          displayUsername: member.username,
          role: "siswa",
          mustChangePassword: true,
        },
      })
      userId = (created.user as { id: string }).id
      console.log(`User dibuat: ${member.username} (${member.entryYear})`)
    } else {
      userId = existingUser.id
      await db
        .update(schema.user)
        .set({
          name: member.name,
          username: member.username,
          displayUsername: member.username,
          image: avatarUrl,
          role: "siswa",
          updatedAt: new Date(),
        })
        .where(eq(schema.user.id, userId))
      console.log(`User diperbarui: ${member.username}`)
    }

    const existingStudent = await db.query.students.findFirst({
      where: or(
        eq(schema.students.userId, userId),
        eq(schema.students.email, email)
      ),
    })

    if (!existingStudent) {
      const studentId = `std-${member.username.replace(/\./g, "-")}`
      await db.insert(schema.students).values({
        id: studentId,
        name: member.name,
        avatar: avatarUrl,
        entryYear: member.entryYear,
        skills: "[]",
        email,
        userId,
      })
      console.log(`  -> Profil siswa dibuat: ${studentId}`)
    } else {
      await db
        .update(schema.students)
        .set({
          name: member.name,
          avatar: avatarUrl,
          entryYear: member.entryYear,
          userId,
        })
        .where(eq(schema.students.id, existingStudent.id))
      console.log(`  -> Profil siswa diperbarui: ${existingStudent.id}`)
    }
  }

  console.log("Selesai seed 11 anggota TeFa!")
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Gagal seed anggota TeFa:", err)
    process.exit(1)
  })
