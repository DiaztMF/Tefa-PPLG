import { NextRequest, NextResponse } from "next/server"
import { eq } from "drizzle-orm"
import { auth } from "@/lib/auth"
import { db, isDatabaseConfigured } from "@/lib/db"
import { briefs } from "@/lib/db/schema"

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: trackingToken } = await params

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Database belum dikonfigurasi." },
      { status: 503 }
    )
  }

  try {
    const [brief] = await db
      .select()
      .from(briefs)
      .where(eq(briefs.trackingToken, trackingToken))
      .limit(1)

    if (!brief) {
      return NextResponse.json(
        { error: "Brief tidak ditemukan." },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      brief: {
        id: brief.id,
        name: brief.name,
        org: brief.org,
        whatsapp: brief.whatsapp,
        service: brief.service,
        budget: brief.budget,
        briefText: brief.briefText,
        status: brief.status,
        createdAt: brief.createdAt.toISOString().split("T")[0],
      },
    })
  } catch (err) {
    console.error("GET /api/brief/[id] error:", err)
    return NextResponse.json(
      { error: "Gagal memuat detail brief." },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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
    const { id } = await params
    const user = session.user as { id: string; role?: string }
    const isAdmin = user.role === "admin"

    const [brief] = await db
      .select({ id: briefs.id, userId: briefs.userId, status: briefs.status })
      .from(briefs)
      .where(eq(briefs.id, id))
      .limit(1)

    if (!brief) {
      return NextResponse.json(
        { error: "Brief tidak ditemukan." },
        { status: 404 }
      )
    }

    if (!isAdmin && brief.userId !== user.id) {
      return NextResponse.json(
        { error: "Forbidden. Anda tidak memiliki akses ke brief ini." },
        { status: 403 }
      )
    }

    if (!isAdmin && brief.status !== "Baru") {
      return NextResponse.json(
        { error: "Brief yang sedang diproses tidak dapat dibatalkan." },
        { status: 403 }
      )
    }

    await db.delete(briefs).where(eq(briefs.id, id))
    return NextResponse.json({ success: true, id })
  } catch (err) {
    console.error("DELETE /api/brief/[id] error:", err)
    return NextResponse.json(
      { error: "Gagal membatalkan brief." },
      { status: 500 }
    )
  }
}
