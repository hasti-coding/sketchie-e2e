import type { Page } from "@playwright/test"
import { routes } from "../routes"
import { library } from "../selectors/library"
import { shared } from "../selectors/shared"

export const openLibrary = async (page: Page) => {
  await page.goto(routes.library)
  await shared.heading(page).waitFor()
}

export const collectGradeLinks = (page: Page) =>
  library.gradeLinks(page).evaluateAll((links) => links.map((link) => link.getAttribute("href")))

// The search filters an index that ships with the page; nothing is sent to the server.
export const searchLibrary = async (page: Page, term: string) => {
  await library.searchBox(page).fill(term)
}

export const createLibraryFlows = (page: Page) => ({
  open: () => openLibrary(page),
  collectGradeLinks: () => collectGradeLinks(page),
  search: (term: string) => searchLibrary(page, term)
})
