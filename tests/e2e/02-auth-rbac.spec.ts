import { expect, test } from "@playwright/test"
import {
  attachErrorGuards,
  cleanupE2EData,
  clearAuthRateLimits,
  E2E_PREFIX,
  ensureE2EUser,
  loginViaForm,
  logoutViaSidebar,
} from "./helpers/e2e-utils"

test.describe("Suite B: Authentication, Mandatory Password Change & RBAC", () => {
  const studentUsername = `e2e.student1`
  const studentEmail = `${E2E_PREFIX}student1@tefa.local`
  const initialPassword = "password"
  const newPassword = "NewStrongPassword!123"

  const clientEmail = `${E2E_PREFIX}client-rbac@tefa.local`
  const clientPassword = "ClientPassword!123"

  test.beforeAll(async () => {
    await cleanupE2EData()
    await ensureE2EUser({
      idSuffix: "b-student",
      name: "[E2E] Siswa Uji",
      email: studentEmail,
      username: studentUsername,
      password: initialPassword,
      role: "siswa",
      mustChangePassword: true,
      withStudentProfile: true,
    })
    await ensureE2EUser({
      idSuffix: "b-client",
      name: "[E2E] Klien RBAC",
      email: clientEmail,
      password: clientPassword,
      role: "klien",
      mustChangePassword: false,
    })
  })

  test.afterAll(async () => {
    await cleanupE2EData()
  })

  test("B1: Student logs in via username, sees mandatory password change modal, updates password, and re-logins", async ({
    page,
  }) => {
    await clearAuthRateLimits()
    const guard = attachErrorGuards(page)

    await loginViaForm(page, {
      role: "student",
      identifier: studentUsername,
      password: initialPassword,
    })

    await expect(page).toHaveURL(/\/student/)

    // Forced password change dialog must appear
    const dialog = page.getByRole("dialog")
    await expect(dialog).toBeVisible()

    // Fill current password, new password, confirm new password, and submit
    await dialog.locator("#current-password").fill(initialPassword)
    await dialog
      .getByRole("textbox", { name: /Kata Sandi Baru/i })
      .first()
      .fill(newPassword)
    await dialog
      .getByRole("textbox", { name: /Konfirmasi Kata Sandi Baru/i })
      .fill(newPassword)
    await dialog.getByRole("button", { name: /Simpan Kata Sandi Baru/i }).click()

    await expect(dialog).toBeHidden()

    // Logout and login again with new password
    await logoutViaSidebar(page)
    await expect(page).toHaveURL(/\/login|\/$/)

    await loginViaForm(page, {
      role: "student",
      identifier: studentUsername,
      password: newPassword,
    })
    await expect(page).toHaveURL(/\/student/)
    await expect(page.getByRole("dialog")).toHaveCount(0)

    guard.assertClean()
  })

  test("B2: Client self-registration enforces klien role & validates short password", async ({
    page,
  }) => {
    await clearAuthRateLimits()
    const guard = attachErrorGuards(page)
    const freshClientEmail = `${E2E_PREFIX}reg-${Date.now()}@tefa.local`

    await page.goto("/login?role=client")
    await page.getByRole("button", { name: /Daftar sekarang/i }).click()

    await page.locator("#name").fill("[E2E] Client Baru")
    await page.locator("#email").fill(freshClientEmail)
    await page.locator("#password").fill("short")
    await page.locator('button[type="submit"]').click()

    // Should reject short password (client or API validation) without redirecting
    await expect(page).toHaveURL(/\/login/)

    await page.locator("#password").fill("ValidClientPass123!")
    await page.locator('button[type="submit"]').click()

    await expect(page).toHaveURL(/\/client/)
    guard.assertClean({ allowConsolePatterns: [/400/] })
  })

  test("B3: RBAC prevents cross-role access and redirects guests to /login", async ({
    page,
  }) => {
    await clearAuthRateLimits()
    const guard = attachErrorGuards(page)

    // Guest access to protected routes redirects to /login
    for (const protectedPath of ["/admin", "/student"]) {
      await page.goto(protectedPath)
      await expect(page).toHaveURL(/\/login/)
    }

    // Client cannot access /admin or /student
    await loginViaForm(page, {
      role: "client",
      identifier: clientEmail,
      password: clientPassword,
    })
    await expect(page).toHaveURL(/\/client/)

    await page.goto("/admin")
    await expect(page).not.toHaveURL(/\/admin$/)
    await page.goto("/student")
    await expect(page).not.toHaveURL(/\/student$/)

    guard.assertClean()
  })

  test("B4: Auth rate limiter returns 429 cleanly after repeated failed logins", async ({
    page,
  }) => {
    await clearAuthRateLimits()
    const guard = attachErrorGuards(page)

    await page.goto("/login?role=client")
    let saw429 = false
    page.on("response", (res) => {
      if (res.url().includes("/api/auth/sign-in") && res.status() === 429) {
        saw429 = true
      }
    })

    for (let i = 0; i < 6; i++) {
      await page.locator("#email").fill(clientEmail)
      await page.locator("#password").fill(`WrongPass${i}!`)
      await page.locator('button[type="submit"]').click()
      await page.waitForTimeout(150)
    }

    expect(saw429).toBe(true)
    guard.assertClean({ allowConsolePatterns: [/401|429/] })
  })
})
