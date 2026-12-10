import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db, isDatabaseConfigured } from "@/lib/db";
import { news } from "@/lib/db/schema";
import { requireAdminSession } from "@/lib/auth-guard";
import { deleteStorageObjectByUrl } from "@/lib/storage";
import { safeRevalidatePath } from "@/lib/cache-revalidate";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PUT(request: NextRequest, context: RouteContext) {
  const unauthorized = await requireAdminSession(request);
  if (unauthorized) return unauthorized;

  try {
    const { id } = await context.params;
    const body = await request.json();
    const { title, content, author, coverImage } = body;

    if (!title || !content) {
      return NextResponse.json(
        { error: "Judul dan isi berita wajib diisi." },
        { status: 400 }
      );
    }

    const authorName = author ? String(author).trim() : "Tim TeFa PPLG";
    const nextCoverImage = coverImage ? String(coverImage).trim() : null;
    let existingSlug = "";

    if (isDatabaseConfigured()) {
      const [existing] = await db
        .select({ coverImage: news.coverImage })
        .from(news)
        .where(eq(news.id, id))
        .limit(1);

      const [updated] = await db
        .update(news)
        .set({
          title: String(title).trim(),
          coverImage: nextCoverImage,
          content: String(content).trim(),
          author: authorName,
        })
        .where(eq(news.id, id))
        .returning({ slug: news.slug });

      if (!updated) {
        return NextResponse.json(
          { error: "Berita tidak ditemukan." },
          { status: 404 }
        );
      }
      existingSlug = updated.slug;

      if (existing?.coverImage && existing.coverImage !== nextCoverImage) {
        await deleteStorageObjectByUrl(existing.coverImage);
      }
    }

    safeRevalidatePath("/");
    safeRevalidatePath("/news");
    if (existingSlug) safeRevalidatePath(`/news/${existingSlug}`);
    return NextResponse.json({
      success: true,
      id,
      article: {
        id,
        title: String(title).trim(),
        slug: existingSlug,
        coverImage: nextCoverImage ?? undefined,
        content: String(content).trim(),
        author: authorName,
        createdAt: new Date().toISOString().split("T")[0],
      },
    });
  } catch (err) {
    console.error("PUT /api/news/[id] error:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui berita." },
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
      const [deleted] = await db
        .delete(news)
        .where(eq(news.id, id))
        .returning({ coverImage: news.coverImage });

      if (deleted?.coverImage) {
        await deleteStorageObjectByUrl(deleted.coverImage);
      }
    }
    safeRevalidatePath("/");
    safeRevalidatePath("/news");
    return NextResponse.json({ success: true, id });
  } catch (err) {
    console.error("DELETE /api/news/[id] error:", err);
    return NextResponse.json(
      { error: "Gagal menghapus berita." },
      { status: 500 }
    );
  }
}
