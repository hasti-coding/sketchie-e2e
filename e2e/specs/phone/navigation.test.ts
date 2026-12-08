import { expect, test } from "../../fixtures"
import { routes } from "../../routes"
import { nav } from "../../selectors/nav"
import { shared } from "../../selectors/shared"

test.describe("phone navigation", () => {
  test.beforeEach(async ({ site }) => {
    await site.home.open()
  })

  test("menu button opens and closes the navigation", { tag: ["@smoke", "@phone"] }, async ({
    page,
    site
  }) => {
    await expect(nav.link(page, "Pricing")).toBeHidden()
    await expect(nav.menuToggle(page)).toHaveAttribute("aria-expanded", "false")

    await site.nav.openMenu()
    await expect(nav.menuToggle(page)).toHaveAccessibleName("Close navigation menu")
    for (const name of ["Library", "The science", "Pricing"]) {
      await expect(nav.link(page, name)).toBeVisible()
    }

    await site.nav.closeMenu()
    await expect(nav.menuToggle(page)).toHaveAccessibleName("Open navigation menu")
    await expect(nav.link(page, "Pricing")).toBeHidden()
  })

  test("a link in the menu opens its page", { tag: ["@regression", "@phone"] }, async ({
    page,
    site
  }) => {
    await site.nav.openMenu()
    await site.nav.follow("Pricing")

    await expect(page).toHaveURL(routes.pricing)
    await expect(shared.heading(page)).toBeVisible()
    await expect(nav.menuToggle(page)).toHaveAttribute("aria-expanded", "false")
  })
})
