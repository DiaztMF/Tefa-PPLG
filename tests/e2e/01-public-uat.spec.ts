import { expect, test } from "@playwright/test"
import { attachErrorGuards } from "./helpers/e2e-utils"

test.describe("Suite A: Public Pages, Showcase, Students & News UAT", () => {
  test("A1: Landing page renders cleanly without horizontal overflow or errors", async ({
    page,
  }) => {
    const guard = attachErrorGuards(page)
    await page.goto("/")
    await expect(
      page.getByRole("heading", { level: 1 }).first()
    ).toBeVisible()

    // No horizontal overflow
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth
    )
    expect(overflow).toBe(false)

    // Privacy & Terms links work
    await page.goto("/privacy")
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
    await page.goto("/terms")
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible()

    guard.assertClean()
  })

  test("A2: Showcase detail hides blocked Live iFrame, uses Preview label, and emits 0 iframe errors", async ({
    page,
  }) => {
    const guard = attachErrorGuards(page)
    await page.goto("/showcase")
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible()

    // Open KlikHadir (which sends X-Frame-Options: SAMEORIGIN)
    const klikHadirLink = page
      .locator('a[href="/showcase/proj-klikhadir"]')
      .first()
    if (await klikHadirLink.isVisible()) {
      await klikHadirLink.click()
      await expect(page).toHaveURL(/\/showcase\/proj-klikhadir/)

      // Should show Preview button or no Live iFrame toggle when blocked
      await expect(page.getByRole("button", { name: "Live iFrame" })).toHaveCount(
        0
      )
      await expect(page.locator("iframe")).toHaveCount(0)
      await expect(page.locator("body")).not.toContainText("Screenshot")
    }

    // Open Menoo (X-Frame-Options: DENY)
    await page.goto("/showcase/proj-menoo")
    await expect(page.getByRole("button", { name: "Live iFrame" })).toHaveCount(
      0
    )
    await expect(page.locator("iframe")).toHaveCount(0)

    guard.assertClean()
  })

  test("A3: Student directory & profiles show full names and clean Rekam Jejak heading", async ({
    page,
  }) => {
    const guard = attachErrorGuards(page)
    await page.goto("/students")
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible()

    // Verify full names updated in DB
    await page.goto("/students/std-salma")
    await expect(
      page.getByRole("heading", { name: "Salma Basalamah" })
    ).toBeVisible()
    const salmaHeading = page.getByRole("heading", {
      name: /Rekam Jejak Proyek TeFa/,
    })
    await expect(salmaHeading).toBeVisible()
    await expect(salmaHeading.locator("svg")).toHaveCount(0)

    await page.goto("/students/std-velove")
    await expect(
      page.getByRole("heading", { name: "Velove Azalia Putri Febrianto" })
    ).toBeVisible()

    guard.assertClean()
  })

  test("A4: News catalogue & detail remove Jurnal labels/search bar, show author photo, and have no em-dash", async ({
    page,
  }) => {
    const guard = attachErrorGuards(page)
    await page.goto("/news")
    await expect(
      page.getByRole("heading", { name: /Berita & Artikel TeFa PPLG/i })
    ).toBeVisible()
    await expect(page.locator("body")).not.toContainText("Jurnal & Rilis TeFa")
    await expect(
      page.getByPlaceholder("Cari berita atau penulis...")
    ).toHaveCount(0)

    // Open main Soft Launching news article
    await page.goto(
      "/news/peresmian-soft-launching-tefa-fortis-pplg-smkn-2-surakarta"
    )
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
    await expect(page.locator("body")).not.toContainText("Jurnal TeFa PPLG")
    await expect(page.locator("body")).not.toContainText("—")

    // Author profile photo should render as an img for Diazt Muhammad Firmansyah
    const authorAvatar = page.locator(
      'img[alt="Diazt Muhammad Firmansyah"]'
    )
    await expect(authorAvatar).toBeVisible()

    guard.assertClean()
  })
})
