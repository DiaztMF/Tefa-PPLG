import { NextRequest, NextResponse } from "next/server"
import { GetObjectCommand } from "@aws-sdk/client-s3"
import { getS3StorageConfig } from "@/lib/storage"

interface RouteContext {
  params: Promise<{ key: string[] }>
}

export async function GET(_request: NextRequest, context: RouteContext) {
  const { key: segments } = await context.params
  const key = segments.join("/")

  if (!key || !key.startsWith("uploads/") || key.includes("..")) {
    return NextResponse.json({ error: "Invalid media key." }, { status: 400 })
  }

  const config = getS3StorageConfig()
  if (!config.configured) {
    return NextResponse.json(
      { error: "Object Storage belum dikonfigurasi." },
      { status: 503 }
    )
  }

  try {
    const object = await config.client.send(
      new GetObjectCommand({
        Bucket: config.bucketName,
        Key: key,
      })
    )

    if (!object.Body) {
      return NextResponse.json({ error: "File tidak ditemukan." }, { status: 404 })
    }

    const bytes = await object.Body.transformToByteArray()

    return new NextResponse(Buffer.from(bytes), {
      status: 200,
      headers: {
        "Content-Type": object.ContentType || "image/webp",
        "Cache-Control": "public, max-age=31536000, immutable",
        "Content-Length": String(bytes.byteLength),
      },
    })
  } catch (err) {
    const statusCode =
      (err as { $metadata?: { httpStatusCode?: number } })?.$metadata
        ?.httpStatusCode ?? 500
    if (statusCode === 404) {
      return NextResponse.json({ error: "File tidak ditemukan." }, { status: 404 })
    }
    console.error("GET /api/media error:", key, err)
    return NextResponse.json(
      { error: "Gagal mengambil media." },
      { status: 500 }
    )
  }
}
