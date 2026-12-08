import type { Page } from "@playwright/test"

export const nav = {
  primary: (page: Page) => page.getByRole("navigation", { name: "Primary" }),
  links: (page: Page) => nav.primary(page).getByRole("link"),
  link: (page: Page, name: string) => nav.primary(page).getByRole("link", { name, exact: true }),
  menuToggle: (page: Page) => nav.primary(page).getByRole("button", { name: /navigation menu/i }),
  themeSwitch: (page: Page) => nav.primary(page).getByRole("switch")
}

export const footer = {
  root: (page: Page) => page.getByRole("contentinfo"),
  links: (page: Page) => footer.root(page).getByRole("link"),
  link: (page: Page, name: string) => footer.root(page).getByRole("link", { name, exact: true }),
  groupHeadings: (page: Page) => footer.root(page).getByRole("heading"),
  // The menu's label is translated, so it is located by structure rather than by name.
  languageMenu: (page: Page) => footer.root(page).locator("summary"),
  languageList: (page: Page) => footer.root(page).getByRole("listbox"),
  language: (page: Page, name: string) =>
    footer.languageList(page).getByRole("link", { name, exact: true })
}
