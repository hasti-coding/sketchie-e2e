import type { Page } from "@playwright/test"
import { routes } from "../routes"
import { pricing } from "../selectors/pricing"
import { shared } from "../selectors/shared"

export type Plan = { name: string; price: string; signUpHref: string }
export type Rate = { style: string; credits: number[] }

export const openPricing = async (page: Page) => {
  await page.goto(routes.pricing)
  await shared.heading(page).waitFor()
}

export const collectPlans = (page: Page): Promise<Plan[]> =>
  pricing.planCards(page).evaluateAll((cards) =>
    cards.map((card) => {
      const label = card.querySelector("input[type='radio']")?.getAttribute("aria-label") ?? ""
      return {
        name: label.replace(/^Select /, ""),
        price: card.textContent?.match(/\$\d+(?:\.\d{2})?/)?.[0] ?? "",
        signUpHref: card.querySelector("a")?.getAttribute("href") ?? ""
      }
    })
  )

// The radios sit under the plan cards, so a plan is chosen the way a keyboard user does it.
export const choosePlan = async (page: Page, name: string) => {
  await pricing.planRadio(page, name).press("Space")
}

export const collectRates = (page: Page): Promise<Rate[]> =>
  pricing.rateRows(page).evaluateAll((rows) =>
    rows.map((row) => ({
      style: row.querySelector("th")?.textContent?.trim() ?? "",
      credits: [...row.querySelectorAll("td")].map((cell) => Number(cell.textContent?.trim()))
    }))
  )

export const createPricingFlows = (page: Page) => ({
  open: () => openPricing(page),
  collectPlans: () => collectPlans(page),
  choosePlan: (name: string) => choosePlan(page, name),
  collectRates: () => collectRates(page)
})
