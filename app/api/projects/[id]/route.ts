import { NextRequest, NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db, isDatabaseConfigured } from "@/lib/db";
import { projectStudents, projects } from "@/lib/db/schema";
import { getStudentByUser } from "@/lib/db/queries";
import { requireAdminSession } from "@/lib/auth-guard";
import { deleteStorageObjectByUrl } from "@/lib/storage";
import { safeRevalidatePath } from "@/lib/cache-revalidate";

interface RouteContext {
  params: Promise<{ id: string }>;
}

async function authorizeOwnerOrAdmin(
  request: NextRequest,
  projectId: string,
  action: "edit" | "delete"
) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) {
    return {
      error: NextResponse.json(
        { error: "Unauthorized. Silakan login terlebih dahulu." },
        { status: 401 }
      ),
    };
  }

  const user = session.user as { id: string; email?: string; role?: string };
  if (user.role === "admin") {
    return { isAdmin: true as const, currentStatus: undefined };
  }

  const [project] = await db
    .select({ status: projects.status, submittedBy: projects.submittedBy })
    .from(projects)
    .where(eq(projects.id, projectId))
    .limit(1);

  if (!project) {
    return {
      error: NextResponse.json(
        { error: "Proyek tidak ditemukan." },
        { status: 404 }
      ),
    };
  }

  const student = await getStudentByUser(
    String(user.id),
    String(user.email ?? "")
  );

  let isMember = Boolean(student && project.submittedBy === student.id);
  if (student && !isMember) {
    const [membership] = await db
      .select({ studentId: projectStudents.studentId })
      .from(projectStudents)
      .where(
        and(
          eq(projectStudents.projectId, projectId),
          eq(projectStudents.studentId, student.id)
        )
      )
      .limit(1);
    isMember = Boolean(membership);
  }

  if (!isMember) {
    return {
      error: NextResponse.json(
        { error: "Forbidden. Anda tidak memiliki akses ke proyek ini." },
        { status: 403 }
      ),
    };
  }

  if (
    action === "delete" &&
    project.status !== "pending" &&
    project.status !== "rejected"
  ) {
    return {
      error: NextResponse.json(
        {
          error:
            "Proyek yang sudah disetujui hanya dapat dihapus oleh admin.",
        },
        { status: 403 }
      ),
    };
  }

  return { isAdmin: false as const, currentStatus: project.status };
}

export async function PUT(request: NextRequest, context: RouteContext) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Database belum dikonfigurasi. Tidak dapat menyimpan data." },
      { status: 503 }
    );
  }

  try {
    const { id } = await context.params;
    const access = await authorizeOwnerOrAdmin(request, id, "edit");
    if (access.error) return access.error;

    const body = await request.json();
    const {
      title,
      category,
      description,
      longDescription,
      techStack,
      liveUrl,
      repoUrl,
      imageUrl,
      team,
    } = body;

    if (!title || !description || !category) {
      return NextResponse.json(
        { error: "Judul, deskripsi, dan kategori wajib diisi." },
        { status: 400 }
      );
    }

    const [existingProject] = await db
      .select({ coverImage: projects.coverImage })
      .from(projects)
      .where(eq(projects.id, id))
      .limit(1);

    const nextCoverImage = imageUrl || null;

    const updatedProject = await db.transaction(async (tx) => {
      const [updated] = await tx
        .update(projects)
        .set({
          title: String(title).trim(),
          category: String(category).trim(),
          description: String(description).trim(),
          longDescription: longDescription ? String(longDescription).trim() : null,
          techStack: Array.isArray(techStack)
            ? JSON.stringify(techStack)
            : JSON.stringify(
                String(techStack || "")
                  .split(",")
                  .map((s) => s.trim())
                  .filter(Boolean)
              ),
          liveUrl: liveUrl || null,
          repoUrl: repoUrl || null,
          coverImage: nextCoverImage,
          ...(access.isAdmin || access.currentStatus === "approved"
            ? {}
            : { status: "pending", rejectionNote: null }),
        })
        .where(eq(projects.id, id))
        .returning({ id: projects.id });

      if (!updated) return null;

      if (Array.isArray(team)) {
        await tx.delete(projectStudents).where(eq(projectStudents.projectId, id));
        const validTeam = (
          team as { studentId?: string; role?: string }[]
        ).filter((m) => m.studentId);

        if (validTeam.length > 0) {
          await tx
            .insert(projectStudents)
            .values(
              validTeam.map((member) => ({
                projectId: id,
                studentId: String(member.studentId),
                role: member.role || "Developer",
              }))
            )
            .onConflictDoNothing();
        }
      }

      return updated;
    });

    if (!updatedProject) {
      return NextResponse.json(
        { error: "Proyek tidak ditemukan." },
        { status: 404 }
      );
    }

    if (
      existingProject?.coverImage &&
      existingProject.coverImage !== nextCoverImage
    ) {
      await deleteStorageObjectByUrl(existingProject.coverImage);
    }

    safeRevalidatePath("/");
    safeRevalidatePath("/showcase");
    safeRevalidatePath(`/showcase/${id}`);
    return NextResponse.json({ success: true, id });
  } catch (err) {
    console.error("PUT /api/projects/[id] error:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui proyek." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const unauthorized = await requireAdminSession(request);
  if (unauthorized) return unauthorized;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const { status, rejectionNote } = body;

    if (status !== "approved" && status !== "rejected") {
      return NextResponse.json(
        { error: "Status harus approved atau rejected." },
        { status: 400 }
      );
    }

    if (!isDatabaseConfigured()) {
      return NextResponse.json(
        { error: "Database belum dikonfigurasi. Tidak dapat menyimpan data." },
        { status: 503 }
      );
    }

    const updated = await db
      .update(projects)
      .set({
        status,
        rejectionNote:
          status === "rejected" && rejectionNote
            ? String(rejectionNote).trim()
            : null,
      })
      .where(eq(projects.id, id))
      .returning({ id: projects.id });

    if (updated.length === 0) {
      return NextResponse.json(
        { error: "Proyek tidak ditemukan." },
        { status: 404 }
      );
    }

    safeRevalidatePath("/");
    safeRevalidatePath("/showcase");
    safeRevalidatePath(`/showcase/${id}`);
    return NextResponse.json({ success: true, id, status });
  } catch (err) {
    console.error("PATCH /api/projects/[id] error:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui status proyek." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "Database belum dikonfigurasi. Tidak dapat menyimpan data." },
      { status: 503 }
    );
  }

  try {
    const { id } = await context.params;
    const access = await authorizeOwnerOrAdmin(request, id, "delete");
    if (access.error) return access.error;

    const [deletedProject] = await db
      .delete(projects)
      .where(eq(projects.id, id))
      .returning({ coverImage: projects.coverImage });

    if (deletedProject?.coverImage) {
      await deleteStorageObjectByUrl(deletedProject.coverImage);
    }
    safeRevalidatePath("/");
    safeRevalidatePath("/showcase");
    safeRevalidatePath(`/showcase/${id}`);
    return NextResponse.json({ success: true, id });
  } catch (err) {
    console.error("DELETE /api/projects/[id] error:", err);
    return NextResponse.json(
      { error: "Gagal menghapus proyek." },
      { status: 500 }
    );
  }
}
