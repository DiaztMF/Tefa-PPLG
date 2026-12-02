import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { isDatabaseConfigured } from "@/lib/db"
import { getClientIp, isRateLimited } from "@/lib/rate-limit"

export async function POST(request: NextRequest) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Database belum dikonfigurasi." },
      { status: 503 }
    )
  }

  const ip = getClientIp(request)
  if (await isRateLimited(`client-register:${ip}`, 5, 60_000)) {
    return NextResponse.json(
      { error: "Terlalu banyak percobaan pendaftaran. Coba lagi nanti." },
      { status: 429 }
    )
  }

  try {
    const body = await request.json()
    const name = String(body.name ?? "").trim()
    const email = String(body.email ?? "")
      .trim()
      .toLowerCase()
    const password = String(body.password ?? "")

    if (!name || !email || password.length < 8) {
      return NextResponse.json(
        { error: "Nama, email, dan kata sandi (minimal 8 karakter) wajib diisi." },
        { status: 400 }
      )
    }

    const created = await auth.api.signUpEmail({
      body: {
        name,
        email,
        password,
        role: "klien",
      },
    })

    return NextResponse.json({
      success: true,
      user: created.user,
    })
  } catch (err) {
    console.error("POST /api/client/register error:", err)
    return NextResponse.json(
      { error: "Gagal mendaftarkan akun. Email mungkin sudah digunakan." },
      { status: 400 }
    )
  }
}
