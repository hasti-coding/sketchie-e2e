import { expect, test } from "../../fixtures"
import { shared } from "../../selectors/shared"

const legalPages = [
  { route: "privacy", title: "Privacy Policy" },
  { route: "terms", title: "Terms of Service" }
] as const

test.describe("legal pages", () => {
  for (const { route, title } of legalPages) {
    test(`${title} shows a revision date and numbered sections`, { tag: "@smoke" }, async ({
      page,
      site
    }) => {
      await site.pages.open(route)

      await expect(shared.heading(page)).toHaveText(title)
      await expect(page.getByText(/^Last updated: \w+ \d{1,2}, \d{4}$/)).toBeVisible()

      const sections = await site.pages.collectHeadings(3)
      expect(sections.length).toBeGreaterThanOrEqual(10)
      for (const section of sections) expect(section).toMatch(/^\d+[a-z]?\. \S/)

      await expect(shared.link(page, /@sketchie\.ai$/).first()).toHaveAttribute("href", /^mailto:/)
    })
  }
})
