import { expect, test } from "../../fixtures"
import { nav } from "../../selectors/nav"
import { shared } from "../../selectors/shared"

const missingPath = "/no-such-page-e2e/"

test.describe("unknown address", () => {
  // The 404 answer is the point of this test, so the page guard must let it through.
  test.use({ allowedFailures: [new RegExp(`^404: GET .*${missingPath}$`)] })

  test("answers 404 with a way back home", { tag: "@regression" }, async ({ page, site }) => {
    const response = await page.goto(missingPath)

    expect(response?.status()).toBe(404)
    expect((await site.seo.collectMeta()).robots).toMatch(/noindex/)
    await expect(nav.primary(page)).toBeVisible()
    await expect(shared.link(page, "Back to the homepage")).toHaveAttribute("href", "/")
  })
})
