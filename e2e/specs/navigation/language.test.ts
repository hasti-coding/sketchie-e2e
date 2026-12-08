import { expect, test } from "../../fixtures"
import { footer } from "../../selectors/nav"
import { shared } from "../../selectors/shared"

test.describe("languages", () => {
  test("language menu opens the translated home page", { tag: "@regression" }, async ({
    page,
    site
  }) => {
    await site.home.open()
    await expect(shared.html(page)).toHaveAttribute("lang", "en")

    await site.nav.chooseLanguage("Español")

    await expect(page).toHaveURL(/\/es\/$/)
    await expect(shared.html(page)).toHaveAttribute("lang", "es")
    await expect(shared.heading(page)).toBeVisible()
    await expect(footer.languageMenu(page)).toContainText("Español")
  })

  test.describe("with a Spanish browser", () => {
    test.use({ locale: "es-ES" })

    test("the home page redirects to the Spanish version", { tag: "@regression" }, async ({
      page
    }) => {
      await page.goto("/")

      await expect(page).toHaveURL(/\/es\/$/)
      await expect(shared.html(page)).toHaveAttribute("lang", "es")
    })
  })
})
