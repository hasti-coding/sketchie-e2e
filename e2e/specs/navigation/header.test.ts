import { expectLinksHealthy } from "../../checks/links"
import { expect, test } from "../../fixtures"
import { toPageUrls } from "../../flows/nav"
import { routes } from "../../routes"
import { home } from "../../selectors/home"
import { nav } from "../../selectors/nav"
import { shared } from "../../selectors/shared"

const primaryLinks = [
  "Library",
  "Scene editing",
  "How it works",
  "The science",
  "Who it is for",
  "Pricing"
] as const

test.describe("header navigation", () => {
  test.beforeEach(async ({ site }) => {
    await site.home.open()
  })

  test("shows the primary links and the sign-up button", { tag: "@smoke" }, async ({ page }) => {
    for (const name of primaryLinks) await expect(nav.link(page, name)).toBeVisible()

    await expect(nav.link(page, "Get started free")).toHaveAttribute("href", routes.signUp)
    await expect(nav.menuToggle(page)).toBeHidden()
  })

  test("header and footer links resolve without errors", { tag: "@smoke" }, async ({
    page,
    site
  }) => {
    // One request per link, in turn, so this takes longer than a single page check.
    test.slow()

    const links = [...(await site.nav.collectLinks()), ...(await site.nav.collectFooterLinks())]
    const urls = toPageUrls(links, new URL(page.url()).origin)

    expect(urls.length).toBeGreaterThanOrEqual(15)
    await expectLinksHealthy(page.request, urls)
  })

  test("a section link scrolls to that section", { tag: "@regression" }, async ({ page, site }) => {
    await site.nav.follow("Scene editing")

    await expect(page).toHaveURL(/#editor$/)
    await expect(home.sectionHeading(page, "editor")).toBeInViewport()
  })

  test("a page link opens that page", { tag: "@regression" }, async ({ page, site }) => {
    await site.nav.follow("Pricing")

    await expect(page).toHaveURL(routes.pricing)
    await expect(shared.heading(page)).toBeVisible()
    await expect(nav.link(page, "Pricing")).toBeVisible()
  })

  test("theme switch turns on dark mode and remembers it", { tag: "@regression" }, async ({
    page,
    site
  }) => {
    await expect(shared.html(page)).toHaveAttribute("data-theme", "day")

    expect(await site.nav.toggleTheme()).toBe("night")
    await expect(nav.themeSwitch(page)).toBeChecked()

    await page.reload()
    await expect(shared.html(page)).toHaveAttribute("data-theme", "night")
    await expect(nav.themeSwitch(page)).toBeChecked()
  })
})
