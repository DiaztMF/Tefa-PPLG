import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import {
  detectImageMimeFromBytes,
  optimizeImageBuffer,
  uploadImageToStorage,
  type ImageUploadKind,
} from "@/lib/storage";

const MAX_INPUT_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB before optimization

export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: request.headers });
    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized. Silakan login terlebih dahulu." },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const rawKind = formData.get("kind");
    const kind: ImageUploadKind = rawKind === "avatar" ? "avatar" : "project";

    if (!file) {
      return NextResponse.json(
        { error: "File gambar tidak ditemukan." },
        { status: 400 }
      );
    }

    if (file.size > MAX_INPUT_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { error: "Ukuran file maksimal 10 MB." },
        { status: 400 }
      );
    }

    const rawBuffer = Buffer.from(await file.arrayBuffer());
    const detectedMime = detectImageMimeFromBytes(rawBuffer);

    if (!detectedMime) {
      return NextResponse.json(
        { error: "File bukan gambar JPG, PNG, WebP, atau GIF yang valid." },
        { status: 400 }
      );
    }

    const optimized = await optimizeImageBuffer(rawBuffer, detectedMime, kind);
    const folder = kind === "avatar" ? "uploads/avatars" : "uploads/projects";
    const key = `${folder}/${Date.now()}-${Math.random().toString(36).substring(2, 8)}.${optimized.extension}`;

    const publicUrl = await uploadImageToStorage({
      body: optimized.buffer,
      contentType: optimized.contentType,
      key,
    });

    if (!publicUrl) {
      return NextResponse.json({
        success: true,
        url: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1200&auto=format&fit=crop&q=80",
        message:
          "Object Storage (R2/S3) belum dikonfigurasi. Menggunakan URL gambar sampel.",
        filename: key,
        originalBytes: optimized.originalBytes,
        optimizedBytes: optimized.optimizedBytes,
      });
    }

    return NextResponse.json({
      success: true,
      url: publicUrl,
      key,
      originalBytes: optimized.originalBytes,
      optimizedBytes: optimized.optimizedBytes,
      message: "Gambar berhasil dioptimasi dan diunggah ke Object Storage!",
    });
  } catch (error) {
    console.error("Object Storage Upload Error:", error);
    return NextResponse.json(
      { error: "Gagal mengunggah gambar ke Object Storage." },
      { status: 500 }
    );
  }
}
