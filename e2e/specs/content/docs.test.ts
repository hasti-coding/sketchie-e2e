import { expect, test } from "../../fixtures"
import { docs } from "../../selectors/docs"
import { shared } from "../../selectors/shared"

test.describe("developer docs", () => {
  test("sidebar marks the current page and moves between pages", { tag: "@regression" }, async ({
    page,
    site
  }) => {
    await site.docs.open()

    expect(await docs.sidebarLinks(page).count()).toBeGreaterThanOrEqual(4)
    await expect(docs.currentLink(page)).toHaveAttribute("href", "/docs/")
    expect(await docs.copyButtons(page).count()).toBeGreaterThan(0)

    await site.docs.openPage("API reference")

    await expect(page).toHaveURL(/\/docs\/api\/$/)
    await expect(shared.heading(page)).toHaveText("API reference")
    await expect(docs.currentLink(page)).toHaveAttribute("href", "/docs/api/")
  })
})
