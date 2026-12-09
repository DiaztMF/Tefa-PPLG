import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db, isDatabaseConfigured } from "@/lib/db";
import { projects, students } from "@/lib/db/schema";
import { requireAdminSession } from "@/lib/auth-guard";
import { deleteStorageObjectByUrl } from "@/lib/storage";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PUT(request: NextRequest, context: RouteContext) {
  const unauthorized = await requireAdminSession(request);
  if (unauthorized) return unauthorized;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const { name, entryYear, bio, skills, github, linkedin, avatar, email } = body;

    if (!name || !entryYear) {
      return NextResponse.json(
        { error: "Nama dan Tahun Masuk wajib diisi." },
        { status: 400 }
      );
    }

    const skillList: string[] = Array.isArray(skills)
      ? skills
      : String(skills || "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);

    const finalSkills =
      skillList.length > 0 ? skillList : ["HTML", "CSS", "JavaScript"];

    const nextAvatar = avatar ? String(avatar).trim() : null;

    if (isDatabaseConfigured()) {
      const [existingStudent] = await db
        .select({ avatar: students.avatar })
        .from(students)
        .where(eq(students.id, id))
        .limit(1);

      await db
        .update(students)
        .set({
          name: String(name).trim(),
          entryYear: Number(entryYear),
          bio: bio ? String(bio).trim() : "Siswa PPLG SMK",
          avatar: nextAvatar,
          ...(email !== undefined
            ? { email: email ? String(email).trim() : null }
            : {}),
          skills: JSON.stringify(finalSkills),
          github: github ? String(github).trim() : null,
          linkedin: linkedin ? String(linkedin).trim() : null,
        })
        .where(eq(students.id, id));

      if (existingStudent?.avatar && existingStudent.avatar !== nextAvatar) {
        await deleteStorageObjectByUrl(existingStudent.avatar);
      }
    }

    return NextResponse.json({
      success: true,
      id,
      student: {
        id,
        name: String(name).trim(),
        entryYear: Number(entryYear),
        bio: bio ? String(bio).trim() : "Siswa PPLG SMK",
        avatar: avatar || "",
        skills: finalSkills,
        github: github || undefined,
        linkedin: linkedin || undefined,
      },
    });
  } catch (err) {
    console.error("PUT /api/students/[id] error:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui data siswa." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  const unauthorized = await requireAdminSession(request);
  if (unauthorized) return unauthorized;

  try {
    const { id } = await context.params;
    if (isDatabaseConfigured()) {
      const ownedProjects = await db
        .select({ coverImage: projects.coverImage })
        .from(projects)
        .where(eq(projects.submittedBy, id));

      const [deletedStudent] = await db
        .delete(students)
        .where(eq(students.id, id))
        .returning({ avatar: students.avatar });

      if (deletedStudent?.avatar) {
        await deleteStorageObjectByUrl(deletedStudent.avatar);
      }
      for (const proj of ownedProjects) {
        if (proj.coverImage) {
          await deleteStorageObjectByUrl(proj.coverImage);
        }
      }
    }
    return NextResponse.json({ success: true, id });
  } catch (err) {
    console.error("DELETE /api/students/[id] error:", err);
    return NextResponse.json(
      { error: "Gagal menghapus data siswa." },
      { status: 500 }
    );
  }
}
