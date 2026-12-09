import { NextRequest, NextResponse } from "next/server"
import { eq } from "drizzle-orm"
import { auth } from "@/lib/auth"
import { db, isDatabaseConfigured } from "@/lib/db"
import { user } from "@/lib/db/schema"
import { isRateLimited } from "@/lib/rate-limit"

export async function POST(request: NextRequest) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Database belum dikonfigurasi." },
      { status: 503 }
    )
  }

  const session = await auth.api.getSession({ headers: request.headers })
  if (!session) {
    return NextResponse.json(
      { error: "Unauthorized. Silakan login terlebih dahulu." },
      { status: 401 }
    )
  }

  if (await isRateLimited(`change-pw:${session.user.id}`, 5, 60_000)) {
    return NextResponse.json(
      { error: "Terlalu banyak percobaan. Coba lagi dalam 1 menit." },
      { status: 429 }
    )
  }

  try {
    const body = await request.json()
    const currentPassword =
      typeof body?.currentPassword === "string" ? body.currentPassword : ""
    const newPassword =
      typeof body?.newPassword === "string" ? body.newPassword : ""

    if (!currentPassword || !newPassword) {
      return NextResponse.json(
        { error: "Kata sandi saat ini dan kata sandi baru wajib diisi." },
        { status: 400 }
      )
    }

    if (newPassword.length < 8) {
      return NextResponse.json(
        { error: "Kata sandi baru minimal 8 karakter." },
        { status: 400 }
      )
    }

    if (newPassword === currentPassword) {
      return NextResponse.json(
        { error: "Kata sandi baru harus berbeda dari kata sandi saat ini." },
        { status: 400 }
      )
    }

    await auth.api.changePassword({
      body: {
        currentPassword,
        newPassword,
        revokeOtherSessions: false,
      },
      headers: request.headers,
    })

    await db
      .update(user)
      .set({ mustChangePassword: false, updatedAt: new Date() })
      .where(eq(user.id, String(session.user.id)))

    return NextResponse.json({ success: true })
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Gagal mengubah kata sandi."
    const isInvalidCurrent =
      message.toLowerCase().includes("invalid") ||
      message.toLowerCase().includes("incorrect") ||
      message.toLowerCase().includes("password")

    return NextResponse.json(
      {
        error: isInvalidCurrent
          ? "Kata sandi saat ini tidak sesuai."
          : "Gagal mengubah kata sandi. Silakan coba lagi.",
      },
      { status: 400 }
    )
  }
}
