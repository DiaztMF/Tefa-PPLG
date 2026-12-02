import { NextRequest, NextResponse } from "next/server"
import { eq } from "drizzle-orm"
import { auth } from "@/lib/auth"
import { db, isDatabaseConfigured } from "@/lib/db"
import { briefs } from "@/lib/db/schema"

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

  try {
    const body = await request.json()
    const trackingToken = String(body.trackingToken ?? "").trim()
    if (!trackingToken) {
      return NextResponse.json(
        { error: "Kode tracking wajib diisi." },
        { status: 400 }
      )
    }

    const user = session.user as { id: string }
    const [brief] = await db
      .select()
      .from(briefs)
      .where(eq(briefs.trackingToken, trackingToken))
      .limit(1)

    if (!brief) {
      return NextResponse.json(
        { error: "Brief dengan kode tracking tersebut tidak ditemukan." },
        { status: 404 }
      )
    }

    if (brief.userId && brief.userId !== user.id) {
      return NextResponse.json(
        { error: "Brief ini sudah terhubung dengan akun klien lain." },
        { status: 403 }
      )
    }

    if (!brief.userId) {
      await db
        .update(briefs)
        .set({ userId: user.id })
        .where(eq(briefs.id, brief.id))
    }

    return NextResponse.json({
      success: true,
      brief: {
        id: brief.id,
        name: brief.name,
        org: brief.org || "-",
        whatsapp: brief.whatsapp,
        service: brief.service,
        budget: brief.budget,
        briefText: brief.briefText,
        trackingToken: brief.trackingToken,
        status: brief.status,
        createdAt: brief.createdAt.toISOString().split("T")[0],
      },
    })
  } catch (err) {
    console.error("POST /api/client/briefs/claim error:", err)
    return NextResponse.json(
      { error: "Gagal mengklaim brief." },
      { status: 500 }
    )
  }
}
