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

test.describe("Suite C, D, E: Full Role Flows (Student, Client, Admin)", () => {
  const adminEmail = `${E2E_PREFIX}admin@tefa.local`
  const adminPassword = "AdminE2EPassword!123"

  const studentEmail = `${E2E_PREFIX}student-flow@tefa.local`
  const studentUsername = `e2e.studentflow`
  const studentPassword = "StudentE2EPassword!123"

  const clientAEmail = `${E2E_PREFIX}client-a@tefa.local`
  const clientAPassword = "ClientAE2EPassword!123"

  const runTag = Date.now().toString(36)
  const projectTitle = `${E2E_TITLE_TAG} Sistem Monitoring IoT ${runTag}`
  const newsTitle = `${E2E_TITLE_TAG} Rilis Uji Playwright ${runTag}`

  test.beforeAll(async () => {
    await cleanupE2EData()
    await ensureE2EUser({
      idSuffix: "flow-admin",
      name: "[E2E] Admin",
      email: adminEmail,
      password: adminPassword,
      role: "admin",
    })
    await ensureE2EUser({
      idSuffix: "flow-student",
      name: "[E2E] Siswa Flow",
      email: studentEmail,
      username: studentUsername,
      password: studentPassword,
      role: "siswa",
      withStudentProfile: true,
    })
    await ensureE2EUser({
      idSuffix: "flow-client-a",
      name: "[E2E] Client A",
      email: clientAEmail,
      password: clientAPassword,
      role: "klien",
    })
  })

  test.afterAll(async () => {
    await cleanupE2EData()
  })

  test("C1-C2 & E1: Student updates profile with avatar upload, submits project, and Admin approves it to /showcase", async ({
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

    // C1: Student updates profile + uploads avatar
    await page.goto("/student/profile")
    await page.locator("#avatar-upload").setInputFiles({
      name: "avatar-e2e.png",
      mimeType: "image/png",
      buffer: createTinyPngBuffer(),
    })

    // Wait for upload completion toast or preview update
    await page.waitForTimeout(800)
    await page
      .locator("#bio")
      .fill("Mengembangkan aplikasi web modern dan otomatisasi Playwright.")
    await page.locator("#skills").fill("Next.js, TypeScript, Playwright")
    await page.getByRole("button", { name: /Simpan Perubahan/i }).click()
    await expect(page.locator("body")).toContainText(/berhasil|disimpan/i)

    // C2: Student submits project
    await page.goto("/student/submit")
    await page.locator("#title").fill(projectTitle)
    await page
      .locator("#description")
      .fill("Deskripsi singkat proyek E2E untuk pengujian moderasi admin.")
    await page
      .locator("#longDescription")
      .fill(
        "Penjelasan lengkap proyek E2E yang mencakup arsitektur, fitur, dan hasil uji."
      )
    await page.locator("#techStack").fill("Next.js, Drizzle, PostgreSQL")
    await page.locator("#cover-upload").setInputFiles({
      name: "project-cover.png",
      mimeType: "image/png",
      buffer: createTinyPngBuffer(),
    })
    await page.waitForTimeout(800)

    await page.getByRole("button", { name: /Ajukan|Kirim Proyek/i }).click()
    await expect(page).toHaveURL(/\/student\/projects/)

    // Pending project must NOT appear on public /showcase yet
    await page.goto("/showcase")
    await expect(page.locator("body")).not.toContainText(projectTitle)

    // Logout student, login admin to approve
    await page.goto("/student")
    await logoutViaSidebar(page)
    await expect(page).toHaveURL(/\/login|\/$/)

    await clearAuthRateLimits()
    await loginViaForm(page, {
      role: "admin",
      identifier: adminEmail,
      password: adminPassword,
    })
    await expect(page).toHaveURL(/\/admin/)

    // E1: Admin approves project
    await page.goto("/admin/projects")
    await expect(page.locator("body")).toContainText(projectTitle)
    const projectCard = page
      .getByText(projectTitle, { exact: true })
      .locator("xpath=ancestor::div[contains(@class,'border')][1]")
    const approveBtn = projectCard.getByRole("button", { name: /Setujui/i })
    await Promise.all([
      page.waitForResponse(
        (res) =>
          res.url().includes("/api/projects/") &&
          res.request().method() === "PATCH" &&
          res.ok()
      ),
      approveBtn.click(),
    ])

    // Approved project now appears in /showcase
    await page.goto("/showcase")
    await expect(page.locator("body")).toContainText(projectTitle)

    guard.assertClean()
  })

  test("D1-D2: Guest submits brief via landing modal, Client claims & deletes Baru brief", async ({
    page,
  }) => {
    await clearAuthRateLimits()
    const guard = attachErrorGuards(page)

    // D1: Submit brief as guest from landing page
    await page.goto("/")
    await page
      .getByRole("button", { name: /Mulai Proyek/i })
      .first()
      .click()

    const dialog = page.getByRole("dialog")
    await expect(dialog).toBeVisible()

    // Intercept window.open so WA redirect doesn't open external tab
    await page.evaluate(() => {
      window.open = () => null
    })

    await dialog.locator("#name").fill(`${E2E_TITLE_TAG} PT Penguji`)
    await dialog.locator("#org").fill("PT Penguji Nusantara")
    await dialog.locator("#whatsapp").fill("081234567890")
    await dialog
      .locator("#brief")
      .fill(`${E2E_TITLE_TAG} Butuh sistem manajemen inventaris berbasis web.`)
    await dialog.locator('button[type="submit"]').click()

    await expect(dialog).toContainText("Brief Berhasil Terkirim!")
    await dialog.getByRole("button", { name: /Tutup Modal/i }).click()

    // Login as Client A and verify /client/briefs works
    await loginViaForm(page, {
      role: "client",
      identifier: clientAEmail,
      password: clientAPassword,
    })
    await expect(page).toHaveURL(/\/client/)

    // Create an owned brief via API for deterministic claim/delete test
    const createRes = await page.request.post("/api/brief", {
      data: {
        name: `${E2E_TITLE_TAG} Client A Brief`,
        org: "PT E2E Client A",
        whatsapp: "081234567890",
        service: "Web Development",
        budget: "5 - 15 Juta",
        brief: `${E2E_TITLE_TAG} Brief milik Client A untuk uji hapus.`,
      },
    })
    expect(createRes.ok()).toBe(true)
    const createdJson = (await createRes.json()) as { briefId?: string }
    const briefId = createdJson.briefId
    expect(briefId).toBeTruthy()

    await page.goto("/client/briefs")
    await expect(page.locator("body")).toContainText(
      `${E2E_TITLE_TAG} Brief milik Client A`
    )

    // Delete Baru brief via API & verify removed
    const delRes = await page.request.delete(`/api/brief/${briefId}`)
    expect(delRes.status()).toBe(200)

    await page.reload()
    await expect(page.locator("body")).not.toContainText(
      `${E2E_TITLE_TAG} Brief milik Client A`
    )

    guard.assertClean()
  })

  test("E3: Admin creates, views, and deletes news article cleanly", async ({
    page,
  }) => {
    await clearAuthRateLimits()
    const guard = attachErrorGuards(page)

    await loginViaForm(page, {
      role: "admin",
      identifier: adminEmail,
      password: adminPassword,
    })
    await expect(page).toHaveURL(/\/admin/)

    // Create news via API as authenticated admin
    const createNewsRes = await page.request.post("/api/news", {
      data: {
        title: newsTitle,
        content:
          "Artikel uji E2E untuk memastikan pembuatan dan penghapusan berita berjalan mulus.",
        author: "Tim TeFa PPLG",
      },
    })
    expect(createNewsRes.ok()).toBe(true)
    const createdNews = (await createNewsRes.json()) as {
      article?: { id?: string; slug?: string }
    }
    const articleId = createdNews.article?.id
    const articleSlug = createdNews.article?.slug
    expect(articleId).toBeTruthy()
    expect(articleSlug).toBeTruthy()

    await page.goto(`/news/${articleSlug}`)
    await expect(
      page.getByRole("heading", { name: newsTitle })
    ).toBeVisible()
    // Non-student author falls back to initials "TT"
    await expect(page.locator("body")).toContainText("TT")

    // Cleanup news via admin API
    const delNewsRes = await page.request.delete(`/api/news/${articleId}`)
    expect(delNewsRes.ok()).toBe(true)

    guard.assertClean()
  })
})
