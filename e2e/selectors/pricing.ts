import type { Page } from "@playwright/test"

export const pricing = {
  plans: (page: Page) => page.getByRole("radiogroup", { name: "Choose a plan" }),
  planCards: (page: Page) => pricing.plans(page).getByRole("article"),
  planRadios: (page: Page) => pricing.plans(page).getByRole("radio"),
  planRadio: (page: Page, name: string) =>
    pricing.plans(page).getByRole("radio", { name: `Select ${name}`, exact: true }),
  rates: (page: Page) => page.getByRole("table"),
  rateColumns: (page: Page) => pricing.rates(page).getByRole("columnheader"),
  rateRows: (page: Page) => pricing.rates(page).locator("tbody").getByRole("row")
}
