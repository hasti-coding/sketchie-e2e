import type { Page } from "@playwright/test"

export const docs = {
  sidebar: (page: Page) => page.getByRole("navigation", { name: "Documentation" }),
  sidebarLinks: (page: Page) => docs.sidebar(page).getByRole("link"),
  sidebarLink: (page: Page, name: string) =>
    docs.sidebar(page).getByRole("link", { name, exact: true }),
  currentLink: (page: Page) => docs.sidebar(page).locator("a[aria-current='page']"),
  copyButtons: (page: Page) => page.getByRole("button", { name: "Copy code" })
}
