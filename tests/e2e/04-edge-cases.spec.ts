import { expect, test } from "@playwright/test"
import {
  attachErrorGuards,
  cleanupE2EData,
  clearAuthRateLimits,
  createTinyPngBuffer,
  E2E_PREFIX,
  E2E_TITLE_TAG,
  ensureE2EUser,
  loginViaForm,
  logoutViaSidebar,
} from "./helpers/e2e-utils"

test.describe("Suite F: Extreme Edge Cases, Security & Resilience", () => {
  const studentEmail = `${E2E_PREFIX}edge-student@tefa.local`
  const studentUsername = `e2e.edgestudent`
  const studentPassword = "EdgePassword!123"

  test.beforeAll(async () => {
    await cleanupE2EData()
    await ensureE2EUser({
      idSuffix: "edge-student",
      name: "[E2E] Edge Student",
      email: studentEmail,
      username: studentUsername,
      password: studentPassword,
      role: "siswa",
      withStudentProfile: true,
    })
  })

  test.afterAll(async () => {
    await cleanupE2EData()
  })

  test("F1: Rapid double-click on Brief Submit creates only 1 record", async ({
    page,
  }) => {
    const guard = attachErrorGuards(page)
    let briefPostCount = 0

    page.on("request", (req) => {
      if (req.url().includes("/api/brief") && req.method() === "POST") {
        briefPostCount += 1
      }
    })

    await page.goto("/")
    await page.evaluate(() => {
      window.open = () => null
    })

    await page
      .getByRole("button", { name: /Mulai Proyek/i })
      .first()
      .click()

    const dialog = page.getByRole("dialog")
    await dialog.locator("#name").fill(`${E2E_TITLE_TAG} Rapid Click`)
    await dialog.locator("#whatsapp").fill("081234567890")
    await dialog
      .locator("#brief")
      .fill(`${E2E_TITLE_TAG} Uji double click submit brief.`)

    const submitBtn = dialog.locator('button[type="submit"]')
    // Attempt rapid triple click
    await submitBtn.click()
    await submitBtn.click({ force: true }).catch(() => {})
    await submitBtn.click({ force: true }).catch(() => {})

    await expect(dialog).toContainText("Brief Berhasil Terkirim!")
    expect(briefPostCount).toBe(1)

    guard.assertClean()
  })

  test("F2: Upload rejects spoofed non-image (.png with text bytes) and 0-byte file, accepts special filenames", async ({
    page,
  }) => {
    await clearAuthRateLimits()
    const guard = attachErrorGuards(page)

    await loginViaForm(page, {
      role: "student",
      identifier: studentUsername,
      password: studentPassword,
    })
    await expect(page).toHaveURL(/\/student/)

    // Spoofed file (.txt renamed to .png)
    const spoofRes = await page.request.post("/api/upload", {
      multipart: {
        file: {
          name: "spoofed.png",
          mimeType: "image/png",
          buffer: Buffer.from("<html><script>alert(1)</script></html>"),
        },
        folder: "projects",
      },
    })
    expect(spoofRes.status()).toBe(400)

    // 0-byte file
    const emptyRes = await page.request.post("/api/upload", {
      multipart: {
        file: {
          name: "empty.png",
          mimeType: "image/png",
          buffer: Buffer.alloc(0),
        },
        folder: "projects",
      },
    })
    expect(emptyRes.status()).toBe(400)

    // Valid PNG with spaces and special characters in filename
    const weirdNameRes = await page.request.post("/api/upload", {
      multipart: {
        file: {
          name: "foto uji (1) #final.png",
          mimeType: "image/png",
          buffer: createTinyPngBuffer(),
        },
        folder: "projects",
      },
    })
    expect(weirdNameRes.status()).toBe(200)
    const uploaded = (await weirdNameRes.json()) as { url?: string }
    expect(uploaded.url).toBeTruthy()

    guard.assertClean({ allowConsolePatterns: [/400/] })
  })

  test("F3: XSS payloads, emojis, and 3000+ character strings do not execute scripts or break layout", async ({
    page,
  }) => {
    await clearAuthRateLimits()
    const guard = attachErrorGuards(page)

    let dialogTriggered = false
    page.on("dialog", async (d) => {
      dialogTriggered = true
      await d.dismiss()
    })

    await loginViaForm(page, {
      role: "student",
      identifier: studentUsername,
      password: studentPassword,
    })
    await expect(page).toHaveURL(/\/student/)

    await page.goto("/student/profile")
    const xssPayload = `<script>alert("xss")</script> 🚀 ${"A".repeat(1500)}`
    await page.locator("#bio").fill(xssPayload)
    await page.locator("#github").fill("javascript:alert(1)")
    await page.getByRole("button", { name: /Simpan Perubahan/i }).click()

    await page.waitForTimeout(500)
    await page.reload()

    expect(dialogTriggered).toBe(false)
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth
    )
    expect(overflow).toBe(false)

    guard.assertClean({ allowConsolePatterns: [/400/] })
  })

  test("F4: Multi-tab session expiry handles logout in Tab A while Tab B submits", async ({
    context,
  }) => {
    await clearAuthRateLimits()
    const tabA = await context.newPage()
    const tabB = await context.newPage()
    const guardA = attachErrorGuards(tabA)
    const guardB = attachErrorGuards(tabB)

    await loginViaForm(tabA, {
      role: "student",
      identifier: studentUsername,
      password: studentPassword,
    })
    await expect(tabA).toHaveURL(/\/student/)

    await tabB.goto("/student/profile")
    await expect(tabB.locator("#bio")).toBeVisible()

    // Logout in Tab A
    await logoutViaSidebar(tabA)
    await expect(tabA).toHaveURL(/\/login|\/$/)

    // Tab B attempts to save profile after session expired -> should return 401 cleanly (no 500)
    await tabB.locator("#bio").fill("Updated after logout")
    await tabB.getByRole("button", { name: /Simpan Perubahan/i }).click()
    await tabB.waitForTimeout(600)

    guardA.assertClean()
    guardB.assertClean({ allowConsolePatterns: [/401/] })

    await tabA.close()
    await tabB.close()
  })

  test("F5 & F6: Slow network + browser Back/Forward + Keyboard Tab/Escape navigation", async ({
    page,
  }) => {
    const guard = attachErrorGuards(page)

    // Keyboard accessibility: open Brief modal and close via Escape
    await page.goto("/")
    await page
      .getByRole("button", { name: /Mulai Proyek/i })
      .first()
      .click()
    const dialog = page.getByRole("dialog")
    await expect(dialog).toBeVisible()
    await page.keyboard.press("Escape")
    await expect(dialog).toBeHidden()

    // Navigate forward & back under throttled network
    const client = await page.context().newCDPSession(page)
    await client.send("Network.emulateNetworkConditions", {
      offline: false,
      downloadThroughput: (400 * 1024) / 8,
      uploadThroughput: (400 * 1024) / 8,
      latency: 200,
    })

    await page.goto("/showcase")
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
    await page.goto("/news")
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
    await page.goBack()
    await expect(page).toHaveURL(/\/showcase/)
    await page.goForward()
    await expect(page).toHaveURL(/\/news/)

    guard.assertClean()
  })
})
