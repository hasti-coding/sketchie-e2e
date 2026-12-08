import { AxeBuilder } from "@axe-core/playwright"
import { expect, type Page, type TestInfo } from "@playwright/test"

const wcagTags = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]

// Scans against WCAG 2.1 A/AA, attaches every violation to the report and fails on critical ones.
export const expectNoCriticalA11y = async (page: Page, testInfo: TestInfo) => {
  const { violations } = await new AxeBuilder({ page }).withTags(wcagTags).analyze()

  await testInfo.attach("axe-violations.json", {
    body: JSON.stringify(violations, null, 2),
    contentType: "application/json"
  })

  const critical = violations
    .filter((violation) => violation.impact === "critical")
    .map((violation) => `${violation.id}: ${violation.help} (${violation.nodes.length} nodes)`)

  expect(critical, "critical accessibility violations").toEqual([])
}
