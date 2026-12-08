import { expectNoHorizontalScroll } from "../../checks/layout"
import { expect, test } from "../../fixtures"
import { routes } from "../../routes"
import { pricing } from "../../selectors/pricing"

test.describe("pricing page", () => {
  test.beforeEach(async ({ site }) => {
    await site.pricing.open()
  })

  test("lists the plans with a price and a sign-up link", { tag: ["@smoke", "@phone"] }, async ({
    page,
    site
  }) => {
    const plans = await site.pricing.collectPlans()

    expect(plans.map((plan) => plan.name)).toEqual(["Free", "Solo", "Plus", "Pro"])
    for (const plan of plans) {
      expect(plan.price, `price of ${plan.name}`).toMatch(/^\$\d+(\.\d{2})?$/)
      expect(plan.signUpHref, `sign-up link of ${plan.name}`).toBe(routes.signUp)
    }
    expect(plans[0]?.price).toBe("$0")
    await expect(pricing.planCards(page).first()).toBeVisible()
    await expectNoHorizontalScroll(page)
  })

  test("choosing a plan selects only that plan", { tag: "@regression" }, async ({ page, site }) => {
    await expect(pricing.planRadios(page).and(page.locator(":checked"))).toHaveCount(0)

    await site.pricing.choosePlan("Plus")
    await expect(pricing.planRadio(page, "Plus")).toBeChecked()

    await site.pricing.choosePlan("Pro")
    await expect(pricing.planRadio(page, "Pro")).toBeChecked()
    await expect(pricing.planRadio(page, "Plus")).not.toBeChecked()
  })

  test("rates table prices every style by video length", { tag: "@regression" }, async ({
    page,
    site
  }) => {
    const columns = await pricing.rateColumns(page).allTextContents()
    const rates = await site.pricing.collectRates()

    expect(columns.length).toBeGreaterThanOrEqual(3)
    expect(rates.length).toBeGreaterThanOrEqual(2)
    for (const rate of rates) {
      expect(rate.style, "style name").not.toBe("")
      expect(rate.credits, `credits for ${rate.style}`).toHaveLength(columns.length - 1)
      // Longer videos cost more, so each row climbs from left to right.
      expect(rate.credits, `credits for ${rate.style}`).toEqual(
        [...rate.credits].sort((a, b) => a - b)
      )
      expect(rate.credits.every((credits) => credits > 0)).toBe(true)
    }
  })
})
