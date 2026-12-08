import type { Locator, Page } from "@playwright/test"
import { footer, nav } from "../selectors/nav"

export type SiteLink = { name: string; href: string }

const readLinks = (links: Locator): Promise<SiteLink[]> =>
  links.evaluateAll((anchors) =>
    anchors.map((anchor) => ({
      name: (anchor.textContent ?? "").replace(/\s+/g, " ").trim(),
      href: (anchor as HTMLAnchorElement).href
    }))
  )

export const collectNavLinks = (page: Page) => readLinks(nav.links(page))

export const collectFooterLinks = (page: Page) => readLinks(footer.links(page))

// Same-origin pages behind a set of links, without fragments or duplicates.
export const toPageUrls = (links: readonly SiteLink[], origin: string) => {
  const urls = links
    .map((link) => new URL(link.href))
    .filter((url) => url.origin === origin)
    .map((url) => `${url.origin}${url.pathname}`)
  return [...new Set(urls)].sort()
}

export const followNavLink = async (page: Page, name: string) => {
  await nav.link(page, name).click()
}

export const openMenu = async (page: Page) => {
  await nav.menuToggle(page).click()
  await nav.primary(page).locator("[aria-expanded='true']").waitFor()
}

export const closeMenu = async (page: Page) => {
  await page.keyboard.press("Escape")
  await nav.primary(page).locator("[aria-expanded='false']").waitFor()
}

export const toggleTheme = async (page: Page) => {
  await nav.themeSwitch(page).click()
  return page.locator("html").getAttribute("data-theme")
}

export const chooseLanguage = async (page: Page, name: string) => {
  await footer.languageMenu(page).click()
  await footer.language(page, name).click()
}

export const createNavFlows = (page: Page) => ({
  collectLinks: () => collectNavLinks(page),
  collectFooterLinks: () => collectFooterLinks(page),
  follow: (name: string) => followNavLink(page, name),
  openMenu: () => openMenu(page),
  closeMenu: () => closeMenu(page),
  toggleTheme: () => toggleTheme(page),
  chooseLanguage: (name: string) => chooseLanguage(page, name)
})
