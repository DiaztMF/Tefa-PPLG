import test from "node:test"
import assert from "node:assert/strict"
import {
  detectImageMimeFromBytes,
  optimizeImageBuffer,
  deleteStorageObjectByUrl,
} from "../lib/storage"

test("detectImageMimeFromBytes detects JPEG, PNG, GIF, WebP and rejects non-images", () => {
  const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0])
  const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0])
  const gif = Buffer.from("GIF89a000000", "ascii")
  const webp = Buffer.from("RIFF0000WEBP", "ascii")
  const text = Buffer.from("<html>not an image</html>", "utf8")

  assert.equal(detectImageMimeFromBytes(jpeg), "image/jpeg")
  assert.equal(detectImageMimeFromBytes(png), "image/png")
  assert.equal(detectImageMimeFromBytes(gif), "image/gif")
  assert.equal(detectImageMimeFromBytes(webp), "image/webp")
  assert.equal(detectImageMimeFromBytes(text), null)
  assert.equal(detectImageMimeFromBytes(Buffer.from([0xff, 0xd8])), null)
})

test("optimizeImageBuffer converts PNG to WebP and avoids double-compressing bounded WebP", async () => {
  // 1x1 transparent PNG
  const tinyPng = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=",
    "base64"
  )

  const firstPass = await optimizeImageBuffer(tinyPng, "image/png", "avatar")
  assert.equal(firstPass.contentType, "image/webp")
  assert.equal(firstPass.extension, "webp")
  assert.equal(detectImageMimeFromBytes(firstPass.buffer), "image/webp")

  const secondPass = await optimizeImageBuffer(
    firstPass.buffer,
    "image/webp",
    "avatar"
  )
  assert.equal(secondPass.buffer, firstPass.buffer)
  assert.equal(secondPass.optimizedBytes, firstPass.buffer.length)
})

test("deleteStorageObjectByUrl safely ignores empty or foreign URLs", async () => {
  await assert.doesNotReject(() => deleteStorageObjectByUrl(null))
  await assert.doesNotReject(() => deleteStorageObjectByUrl(undefined))
  await assert.doesNotReject(() =>
    deleteStorageObjectByUrl("https://example.com/uploads/avatars/a.webp")
  )
})
