import { expect, test } from "../../fixtures"
import { nav } from "../../selectors/nav"
import { shared } from "../../selectors/shared"

test.describe("blog", () => {
  test("index renders inside the site layout", { tag: "@regression" }, async ({ page, site }) => {
    const response = await site.pages.open("blog")

    expect(response?.status()).toBe(200)
    await expect(page.getByRole("main")).toBeVisible()
    await expect(shared.heading(page)).toBeVisible()
    await expect(nav.primary(page)).toBeVisible()
  })
})
