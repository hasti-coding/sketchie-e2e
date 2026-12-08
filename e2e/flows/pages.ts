import type { Page } from "@playwright/test"
import { type RouteName, routes } from "../routes"
import { shared } from "../selectors/shared"

// Opens any public page by route name and waits for its main heading.
export const openPage = async (page: Page, name: RouteName) => {
  const response = await page.goto(routes[name])
  await shared.heading(page).waitFor()
  return response
}

export const collectHeadings = (page: Page, level: number) =>
  page.getByRole("heading", { level }).allTextContents()

export const createPageFlows = (page: Page) => ({
  open: (name: RouteName) => openPage(page, name),
  collectHeadings: (level: number) => collectHeadings(page, level)
})
