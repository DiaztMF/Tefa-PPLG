"use client"

export type ClientImageKind = "avatar" | "project"

/**
 * Optimizes an image file in the browser before uploading:
 * - Preserves animated/vector formats (GIF, SVG) as-is
 * - Scales down to target max dimension (512px for avatars, 1600px for projects)
 * - Encodes to WebP (quality 0.85) when smaller than the original file
 */
export async function optimizeImageFile(
  file: File,
  kind: ClientImageKind
): Promise<File> {
  if (
    typeof window === "undefined" ||
    file.type === "image/gif" ||
    file.type === "image/svg+xml" ||
    !file.type.startsWith("image/")
  ) {
    return file
  }

  const maxDimension = kind === "avatar" ? 512 : 1600

  try {
    const bitmap = await createImageBitmap(file, {
      imageOrientation: "from-image",
    })

    try {
      const scale = Math.min(
        1,
        maxDimension / Math.max(bitmap.width, bitmap.height)
      )
      const targetWidth = Math.max(1, Math.round(bitmap.width * scale))
      const targetHeight = Math.max(1, Math.round(bitmap.height * scale))

      // If already small WebP within dimensions, keep as-is
      if (scale === 1 && file.type === "image/webp" && file.size <= 350_000) {
        return file
      }

      const canvas = document.createElement("canvas")
      canvas.width = targetWidth
      canvas.height = targetHeight

      const ctx = canvas.getContext("2d")
      if (!ctx) return file

      ctx.drawImage(bitmap, 0, 0, targetWidth, targetHeight)

      const webpBlob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/webp", 0.88)
      )

      if (!webpBlob) return file

      // Only use the re-encoded blob if we resized or actually reduced size
      if (scale === 1 && webpBlob.size >= file.size) {
        return file
      }

      const baseName = file.name.replace(/\.[^.]+$/, "") || "image"
      return new File([webpBlob], `${baseName}.webp`, {
        type: "image/webp",
        lastModified: Date.now(),
      })
    } finally {
      bitmap.close()
    }
  } catch {
    return file
  }
}
