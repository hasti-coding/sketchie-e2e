import type { Page } from "@playwright/test"
import { routes } from "../routes"
import { docs } from "../selectors/docs"
import { shared } from "../selectors/shared"

export const openDocs = async (page: Page) => {
  await page.goto(routes.docs)
  await shared.heading(page).waitFor()
}

export const openDocsPage = async (page: Page, name: string) => {
  await docs.sidebarLink(page, name).click()
  await shared.headingNamed(page, name).waitFor()
}

export const createDocsFlows = (page: Page) => ({
  open: () => openDocs(page),
  openPage: (name: string) => openDocsPage(page, name)
})
