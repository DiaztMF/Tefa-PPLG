import "dotenv/config"
import { expect, type Page } from "@playwright/test"
import { eq, ilike, or } from "drizzle-orm"
import { auth } from "../../../lib/auth"
import { db } from "../../../lib/db"
import {
  account,
  briefs,
  news,
  projects,
  rateLimit,
  session,
  students,
  user,
} from "../../../lib/db/schema"

export const E2E_PREFIX = "e2e-"
export const E2E_TITLE_TAG = "[E2E]"

export interface ErrorGuard {
  consoleErrors: string[]
  pageErrors: string[]
  serverErrors: string[]
  assertClean: (options?: { allowConsolePatterns?: RegExp[] }) => void
}

export function attachErrorGuards(page: Page): ErrorGuard {
  const consoleErrors: string[] = []
  const pageErrors: string[] = []
  const serverErrors: string[] = []

  page.on("console", (msg) => {
    if (msg.type() === "error") {
      consoleErrors.push(msg.text())
    }
  })

  page.on("pageerror", (err) => {
    pageErrors.push(err.message)
  })

  page.on("response", (res) => {
    if (res.status() >= 500) {
      serverErrors.push(`${res.status()} ${res.url()}`)
    }
  })

  return {
    consoleErrors,
    pageErrors,
    serverErrors,
    assertClean(options) {
      const filteredConsole = consoleErrors.filter(
        (text) =>
          !(options?.allowConsolePatterns ?? []).some((rx) => rx.test(text))
      )
      expect(
        pageErrors,
        `Uncaught pageerror detected: ${pageErrors.join(" | ")}`
      ).toEqual([])
      expect(
        serverErrors,
        `HTTP 5xx detected: ${serverErrors.join(" | ")}`
      ).toEqual([])
      expect(
        filteredConsole,
        `Console error detected: ${filteredConsole.join(" | ")}`
      ).toEqual([])
    },
  }
}

/**
 * Valid 1x1 PNG buffer (67 bytes) for upload tests.
 */
export function createTinyPngBuffer(): Buffer {
  return Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==",
    "base64"
  )
}

export async function ensureE2EUser(params: {
  idSuffix: string
  name: string
  email: string
  password: string
  role: "admin" | "siswa" | "klien"
  username?: string
  mustChangePassword?: boolean
  withStudentProfile?: boolean
}): Promise<{ userId: string; studentId?: string }> {
  const existing = await db
    .select({ id: user.id })
    .from(user)
    .where(eq(user.email, params.email))
    .limit(1)

  if (existing.length > 0) {
    const userId = existing[0].id
    await db
      .update(user)
      .set({
        role: params.role,
        mustChangePassword: Boolean(params.mustChangePassword),
        ...(params.username ? { username: params.username } : {}),
      })
      .where(eq(user.id, userId))

    let studentId: string | undefined
    if (params.withStudentProfile) {
      studentId = `${E2E_PREFIX}std-${params.idSuffix}`
      const existingStd = await db
        .select({ id: students.id })
        .from(students)
        .where(eq(students.id, studentId))
        .limit(1)
      if (existingStd.length === 0) {
        await db.insert(students).values({
          id: studentId,
          userId,
          name: params.name,
          email: params.email,
          entryYear: 2025,
          bio: "Bio E2E Student",
          skills: JSON.stringify(["Next.js", "Playwright"]),
          avatar: "",
        })
      }
    }
    return { userId, studentId }
  }

  const created = await auth.api.signUpEmail({
    body: {
      email: params.email,
      password: params.password,
      name: params.name,
    },
  })

  const userId = created.user.id
  await db
    .update(user)
    .set({
      role: params.role,
      mustChangePassword: Boolean(params.mustChangePassword),
      ...(params.username
        ? {
            username: params.username,
            displayUsername: params.username,
          }
        : {}),
    })
    .where(eq(user.id, userId))

  let studentId: string | undefined
  if (params.withStudentProfile) {
    studentId = `${E2E_PREFIX}std-${params.idSuffix}`
    await db.insert(students).values({
      id: studentId,
      userId,
      name: params.name,
      email: params.email,
      entryYear: 2025,
      bio: "Bio E2E Student",
      skills: JSON.stringify(["Next.js", "Playwright"]),
      avatar: "",
    })
  }

  return { userId, studentId }
}

export async function clearAuthRateLimits(): Promise<void> {
  await db.delete(rateLimit)
}

export async function cleanupE2EData(): Promise<void> {
  await db
    .delete(news)
    .where(
      or(
        ilike(news.id, `${E2E_PREFIX}%`),
        ilike(news.title, `%${E2E_TITLE_TAG}%`),
        ilike(news.slug, `${E2E_PREFIX}%`)
      )
    )

  await db
    .delete(projects)
    .where(
      or(
        ilike(projects.id, `${E2E_PREFIX}%`),
        ilike(projects.title, `%${E2E_TITLE_TAG}%`)
      )
    )

  await db
    .delete(briefs)
    .where(
      or(
        ilike(briefs.id, `${E2E_PREFIX}%`),
        ilike(briefs.briefText, `%${E2E_TITLE_TAG}%`),
        ilike(briefs.name, `%${E2E_TITLE_TAG}%`)
      )
    )

  await db
    .delete(students)
    .where(
      or(
        ilike(students.id, `${E2E_PREFIX}%`),
        ilike(students.email, `${E2E_PREFIX}%`),
        ilike(students.name, `%${E2E_TITLE_TAG}%`)
      )
    )

  const testUsers = await db
    .select({ id: user.id })
    .from(user)
    .where(ilike(user.email, `${E2E_PREFIX}%`))

  for (const row of testUsers) {
    await db.delete(session).where(eq(session.userId, row.id))
    await db.delete(account).where(eq(account.userId, row.id))
    await db.delete(user).where(eq(user.id, row.id))
  }

  await db.delete(rateLimit)
}

export async function loginViaForm(
  page: Page,
  params: {
    role: "admin" | "student" | "client"
    identifier: string
    password: string
  }
): Promise<void> {
  await page.goto(`/login?role=${params.role}`)
  const identifierInput = page.locator("#email")
  const passwordInput = page.locator("#password")
  await expect(identifierInput).toBeVisible()
  await identifierInput.fill(params.identifier)
  await passwordInput.fill(params.password)
  await page.locator('button[type="submit"]').click()
}

export async function logoutViaSidebar(page: Page): Promise<void> {
  const footerMenuBtn = page
    .locator('[data-sidebar="footer"] button')
    .last()
  if (!(await footerMenuBtn.isVisible())) {
    await page.locator('[data-sidebar="trigger"]').first().click()
  }
  await expect(footerMenuBtn).toBeVisible()
  await footerMenuBtn.click()
  await page.getByRole("menuitem", { name: /Keluar/i }).click()
}
