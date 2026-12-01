import "dotenv/config"
import { eq } from "drizzle-orm"
import { auth } from "@/lib/auth"
import { db, isDatabaseConfigured } from "@/lib/db"
import * as schema from "@/lib/db/schema"

const ADMIN_EMAIL = (process.env.ADMIN_EMAIL ?? "admin@gmail.com").toLowerCase()
const ADMIN_NAME = process.env.ADMIN_NAME ?? "Administrator TeFa"

async function main() {
  if (!process.env.ADMIN_PASSWORD) {
    console.error("ADMIN_PASSWORD harus diisi via environment variabel.")
    process.exit(1)
  }

  if (!isDatabaseConfigured()) {
    console.error(
      "DATABASE_URL belum dikonfigurasi (masih placeholder). Isi .env terlebih dahulu sebelum menjalankan seeder admin."
    )
    process.exit(1)
  }

  const existing = await db.query.user.findFirst({
    where: eq(schema.user.email, ADMIN_EMAIL),
  })

  if (!existing) {
    const created = await auth.api.signUpEmail({
      body: {
        name: ADMIN_NAME,
        email: ADMIN_EMAIL,
        password: process.env.ADMIN_PASSWORD,
        role: "admin",
      },
    })

    const user = created.user as { id: string; role?: string }
    console.log(
      `Admin berhasil dibuat: ${ADMIN_EMAIL} (id=${user.id}, role=${user.role ?? "admin"})`
    )
  } else if (existing.role !== "admin") {
    await db
      .update(schema.user)
      .set({ role: "admin", updatedAt: new Date() })
      .where(eq(schema.user.id, existing.id))

    console.log(
      `Role diperbarui menjadi admin: ${ADMIN_EMAIL} (id=${existing.id})`
    )
  } else {
    console.log(`Admin sudah ada: ${ADMIN_EMAIL} (id=${existing.id})`)
  }
}

main().catch((err) => {
  console.error("Gagal membuat admin:", err)
  process.exit(1)
})
