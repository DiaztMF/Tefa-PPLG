import { NextRequest, NextResponse } from "next/server"
import { eq } from "drizzle-orm"
import { auth } from "@/lib/auth"
import { db, isDatabaseConfigured } from "@/lib/db"
import { students } from "@/lib/db/schema"
import { ensureStudentForUser } from "@/lib/db/queries"
import { deleteStorageObjectByUrl } from "@/lib/storage"
import { safeRevalidatePath } from "@/lib/cache-revalidate"

function isStudentRole(user: { role?: unknown }): boolean {
  const role = typeof user.role === "string" ? user.role : ""
  return role === "siswa" || role === "student"
}

export async function GET(request: NextRequest) {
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

  const user = session.user as {
    id: string
    email?: string | null
    name?: string | null
    role?: unknown
  }
  if (!isStudentRole(user)) {
    return NextResponse.json(
      { error: "Forbidden. Hanya akun siswa yang memiliki profil talenta." },
      { status: 403 }
    )
  }

  const student = await ensureStudentForUser({
    id: String(user.id),
    email: String(user.email ?? ""),
    name: user.name,
  })

  return NextResponse.json({ student })
}

export async function PATCH(request: NextRequest) {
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
    const user = session.user as {
      id: string
      email?: string | null
      name?: string | null
      role?: unknown
    }
    if (!isStudentRole(user)) {
      return NextResponse.json(
        { error: "Forbidden. Hanya akun siswa yang memiliki profil talenta." },
        { status: 403 }
      )
    }

    const student = await ensureStudentForUser({
      id: String(user.id),
      email: String(user.email ?? ""),
      name: user.name,
    })

    if (!student) {
      return NextResponse.json(
        { error: "Profil siswa tidak ditemukan." },
        { status: 404 }
      )
    }

    const body = await request.json()
    const { avatar, bio, skills, github, linkedin } = body

    const skillList: string[] = Array.isArray(skills)
      ? skills.map((s) => String(s).trim()).filter(Boolean)
      : String(skills ?? "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)

    const nextAvatar = avatar ? String(avatar).trim() : null

    await db
      .update(students)
      .set({
        avatar: nextAvatar,
        bio: bio ? String(bio).trim() : "",
        skills: JSON.stringify(skillList),
        github: github ? String(github).trim() : null,
        linkedin: linkedin ? String(linkedin).trim() : null,
      })
      .where(eq(students.id, student.id))

    if (student.avatar && student.avatar !== nextAvatar) {
      await deleteStorageObjectByUrl(student.avatar)
    }

    const updated = await ensureStudentForUser({
      id: String(user.id),
      email: String(user.email ?? ""),
      name: user.name,
    })

    safeRevalidatePath("/")
    safeRevalidatePath("/students")
    safeRevalidatePath(`/students/${student.id}`)
    return NextResponse.json({ success: true, student: updated })
  } catch (err) {
    console.error("PATCH /api/student/profile error:", err)
    return NextResponse.json(
      { error: "Gagal memperbarui profil siswa." },
      { status: 500 }
    )
  }
}
