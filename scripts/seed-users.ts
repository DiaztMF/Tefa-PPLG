import "dotenv/config"
import { eq } from "drizzle-orm"
import { auth } from "@/lib/auth"
import { db, isDatabaseConfigured } from "@/lib/db"
import * as schema from "@/lib/db/schema"

const DEFAULT_PASSWORD = process.env.SEED_USER_PASSWORD ?? "password"

const SEED_ACCOUNTS = [
  {
    name: "Administrator TeFa",
    email: "admin@gmail.com",
    role: "admin",
  },
  {
    name: "Talenta Siswa TeFa",
    email: "student@tefa.smkn2solo.sch.id",
    role: "siswa",
  },
  {
    name: "Mitra Client TeFa",
    email: "client@tefa.smkn2solo.sch.id",
    role: "klien",
  },
] as const

async function main() {
  if (!isDatabaseConfigured()) {
    console.error("DATABASE_URL belum dikonfigurasi.")
    process.exit(1)
  }

  for (const account of SEED_ACCOUNTS) {
    const email = account.email.toLowerCase()
    const existing = await db.query.user.findFirst({
      where: eq(schema.user.email, email),
    })

    if (!existing) {
      const created = await auth.api.signUpEmail({
        body: {
          name: account.name,
          email,
          password: DEFAULT_PASSWORD,
          role: account.role,
        },
      })
      const user = created.user as { id: string; role?: string }
      console.log(
        `Dibuat: ${email} (role=${user.role ?? account.role}, id=${user.id})`
      )
    } else if (existing.role !== account.role) {
      await db
        .update(schema.user)
        .set({ role: account.role, updatedAt: new Date() })
        .where(eq(schema.user.id, existing.id))
      console.log(`Role diperbarui: ${email} -> ${account.role}`)
    } else {
      console.log(`Sudah ada: ${email} (role=${existing.role})`)
    }
  }
}

main().catch((err) => {
  console.error("Gagal seed akun:", err)
  process.exit(1)
})
