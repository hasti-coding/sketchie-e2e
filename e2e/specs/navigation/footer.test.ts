import { expect, test } from "../../fixtures"
import { routes } from "../../routes"
import { footer } from "../../selectors/nav"

test.describe("footer", () => {
  test("groups its links and points at legal, contact and log in", { tag: "@smoke" }, async ({
    page,
    site
  }) => {
    await site.home.open()

    await expect(footer.groupHeadings(page)).toHaveText([
      "Product",
      "Developers",
      "Learn",
      "Who it's for"
    ])

    const links = await site.nav.collectFooterLinks()
    expect(links.length).toBeGreaterThanOrEqual(15)
    for (const link of links) expect(link.name, `label of ${link.href}`).not.toBe("")

    await expect(footer.link(page, "Terms")).toHaveAttribute("href", routes.terms)
    await expect(footer.link(page, "Privacy")).toHaveAttribute("href", routes.privacy)
    await expect(footer.link(page, "Contact")).toHaveAttribute("href", routes.contact)
    await expect(footer.link(page, "Log in")).toHaveAttribute("href", routes.login)
  })
})
