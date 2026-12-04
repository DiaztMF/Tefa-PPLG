import "dotenv/config"
import fs from "node:fs"
import path from "node:path"
import { eq, or } from "drizzle-orm"
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3"
import { auth } from "@/lib/auth"
import { db, isDatabaseConfigured } from "@/lib/db"
import * as schema from "@/lib/db/schema"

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
]

function createS3Uploader() {
  const s3Endpoint = process.env.S3_ENDPOINT
  const accountId = process.env.R2_ACCOUNT_ID
  const accessKeyId = process.env.S3_ACCESS_KEY_ID || process.env.R2_ACCESS_KEY_ID
  const secretAccessKey =
    process.env.S3_SECRET_ACCESS_KEY || process.env.R2_SECRET_ACCESS_KEY
  const bucketName =
    process.env.S3_BUCKET_NAME || process.env.R2_BUCKET_NAME || "tefa-showcase"
  const publicUrlBase =
    process.env.S3_PUBLIC_URL || process.env.R2_PUBLIC_URL || ""

  if (!((s3Endpoint || accountId) && accessKeyId && secretAccessKey && publicUrlBase)) {
    throw new Error("Konfigurasi Object Storage (S3/R2) di .env belum lengkap.")
  }

  const endpoint = s3Endpoint
    ? s3Endpoint.replace(/\/$/, "")
    : `https://${accountId}.r2.cloudflarestorage.com`

  const client = new S3Client({
    region: process.env.S3_REGION || "us-east-1",
    endpoint,
    forcePathStyle: Boolean(s3Endpoint),
    credentials: {
      accessKeyId: accessKeyId!,
      secretAccessKey: secretAccessKey!,
    },
  })

  return async function uploadAvatar(username: string): Promise<string> {
    const filePath = path.join(AVATARS_DIR, `${username}.jpg`)
    const body = fs.readFileSync(filePath)
    const key = `uploads/avatars/${username}.jpg`

    await client.send(
      new PutObjectCommand({
        Bucket: bucketName,
        Key: key,
        Body: body,
        ContentType: "image/jpeg",
      })
    )

    return `${publicUrlBase.replace(/\/$/, "")}/${key}`
  }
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

  const uploadAvatar = createS3Uploader()

  for (const member of TEFA_MEMBERS) {
    const email = `${member.username}@siswa.tefa.smkn2solo.sch.id`
    const avatarUrl = await uploadAvatar(member.username)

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
