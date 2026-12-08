import { expectNoCriticalA11y } from "../../checks/a11y"
import { test } from "../../fixtures"

const scannedPages = [
  { name: "home", tag: ["@regression", "@phone"] },
  { name: "pricing", tag: ["@regression"] },
  { name: "library", tag: ["@regression"] },
  { name: "contact", tag: ["@regression"] },
  { name: "login", tag: ["@regression"] }
] as const

// The full list of violations is attached to each test in the HTML report.
test.describe("accessibility", () => {
  for (const { name, tag } of scannedPages) {
    test(`${name} page has no critical violations`, { tag: [...tag] }, async ({ page, site }) => {
      await site.pages.open(name)

      await expectNoCriticalA11y(page, test.info())
    })
  }
})
