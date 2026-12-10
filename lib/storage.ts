import { createRequire } from "node:module"
import {
  DeleteObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3"

export type ImageUploadKind = "avatar" | "project"

interface SharpInstance {
  rotate(): SharpInstance
  resize(options: {
    width: number
    height: number
    fit: "inside"
    withoutEnlargement: boolean
  }): SharpInstance
  webp(options: { quality: number }): SharpInstance
  metadata(): Promise<{ pages?: number; width?: number; height?: number }>
  toBuffer(): Promise<Buffer>
}

type SharpFactory = (
  input: Buffer,
  options?: { animated?: boolean; limitInputPixels?: number | boolean }
) => SharpInstance

let cachedSharp: SharpFactory | null | undefined

function loadSharp(): SharpFactory | null {
  if (cachedSharp !== undefined) return cachedSharp
  try {
    const req = createRequire(import.meta.url)
    const nextReq = createRequire(req.resolve("next/package.json"))
    cachedSharp = nextReq("sharp") as SharpFactory
  } catch {
    cachedSharp = null
  }
  return cachedSharp
}

export function detectImageMimeFromBytes(
  buffer: Buffer
): "image/jpeg" | "image/png" | "image/webp" | "image/gif" | null {
  if (buffer.length < 12) return null

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "image/jpeg"
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return "image/png"
  }

  // GIF: GIF87a / GIF89a
  const header6 = buffer.subarray(0, 6).toString("ascii")
  if (header6 === "GIF87a" || header6 === "GIF89a") {
    return "image/gif"
  }

  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "image/webp"
  }

  return null
}

const MIME_TO_EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
}

export async function optimizeImageBuffer(
  inputBuffer: Buffer,
  detectedMime: "image/jpeg" | "image/png" | "image/webp" | "image/gif",
  kind: ImageUploadKind
): Promise<{
  buffer: Buffer
  contentType: string
  extension: string
  originalBytes: number
  optimizedBytes: number
}> {
  const originalBytes = inputBuffer.length
  const sharp = loadSharp()

  if (!sharp) {
    return {
      buffer: inputBuffer,
      contentType: detectedMime,
      extension: MIME_TO_EXT[detectedMime] ?? "jpg",
      originalBytes,
      optimizedBytes: originalBytes,
    }
  }

  // Preserve animated GIFs without flattening frames
  if (detectedMime === "image/gif") {
    const meta = await sharp(inputBuffer, { animated: true })
      .metadata()
      .catch(() => ({ pages: 1 }))
    if ((meta.pages ?? 1) > 1) {
      return {
        buffer: inputBuffer,
        contentType: "image/gif",
        extension: "gif",
        originalBytes,
        optimizedBytes: originalBytes,
      }
    }
  }

  const maxDimension = kind === "avatar" ? 512 : 1600

  // Avoid double-lossy compression when client already optimized to WebP within bounds
  if (detectedMime === "image/webp") {
    const meta = await sharp(inputBuffer, { limitInputPixels: 40_000_000 })
      .metadata()
      .catch(() => ({ width: undefined, height: undefined }))
    const withinBounds =
      typeof meta.width === "number" &&
      typeof meta.height === "number" &&
      meta.width <= maxDimension &&
      meta.height <= maxDimension

    if (withinBounds) {
      return {
        buffer: inputBuffer,
        contentType: "image/webp",
        extension: "webp",
        originalBytes,
        optimizedBytes: originalBytes,
      }
    }
  }

  const optimizedBuffer = await sharp(inputBuffer, {
    limitInputPixels: 40_000_000,
  })
    .rotate()
    .resize({
      width: maxDimension,
      height: maxDimension,
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({ quality: 88 })
    .toBuffer()

  return {
    buffer: optimizedBuffer,
    contentType: "image/webp",
    extension: "webp",
    originalBytes,
    optimizedBytes: optimizedBuffer.length,
  }
}

export function getS3StorageConfig() {
  const s3Endpoint = process.env.S3_ENDPOINT
  const accountId = process.env.R2_ACCOUNT_ID
  const accessKeyId =
    process.env.S3_ACCESS_KEY_ID || process.env.R2_ACCESS_KEY_ID
  const secretAccessKey =
    process.env.S3_SECRET_ACCESS_KEY || process.env.R2_SECRET_ACCESS_KEY
  const bucketName =
    process.env.S3_BUCKET_NAME || process.env.R2_BUCKET_NAME || "tefa-showcase"
  const publicUrlBase = (
    process.env.S3_PUBLIC_URL ||
    process.env.R2_PUBLIC_URL ||
    ""
  ).replace(/\/$/, "")

  const configured = Boolean(
    (s3Endpoint || accountId) && accessKeyId && secretAccessKey
  )

  if (!configured) {
    return { configured: false as const }
  }

  const endpoint = s3Endpoint
    ? s3Endpoint.replace(/\/$/, "")
    : `https://${accountId}.r2.cloudflarestorage.com`

  const client = new S3Client({
    region: process.env.S3_REGION || "us-east-1",
    endpoint,
    forcePathStyle: Boolean(s3Endpoint),
    credentials: {
      accessKeyId: accessKeyId!,
      secretAccessKey: secretAccessKey!,
    },
  })

  return {
    configured: true as const,
    client,
    bucketName,
    publicUrlBase: publicUrlBase || "https://pub-r2.dev",
  }
}

export async function uploadImageToStorage(params: {
  body: Buffer
  contentType: string
  key: string
}) {
  const config = getS3StorageConfig()
  if (!config.configured) {
    return null
  }

  await config.client.send(
    new PutObjectCommand({
      Bucket: config.bucketName,
      Key: params.key,
      Body: params.body,
      ContentType: params.contentType,
      CacheControl: "public, max-age=31536000, immutable",
    })
  )

  return `/api/media/${params.key}`
}

export async function deleteStorageObjectByUrl(
  url: string | null | undefined
): Promise<void> {
  if (!url) return
  const config = getS3StorageConfig()
  if (!config.configured) return

  let key = ""
  if (url.startsWith("/api/media/")) {
    key = url.slice("/api/media/".length).split("?")[0]
  } else {
    const prefix = `${config.publicUrlBase}/`
    if (!url.startsWith(prefix)) return
    key = url.slice(prefix.length).split("?")[0]
  }

  if (!key || !key.startsWith("uploads/")) return

  try {
    await config.client.send(
      new DeleteObjectCommand({
        Bucket: config.bucketName,
        Key: key,
      })
    )
  } catch (err) {
    console.warn("Gagal menghapus objek lama di Object Storage:", key, err)
  }
}
