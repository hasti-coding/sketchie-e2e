import type { Page } from "@playwright/test"

export const shared = {
  html: (page: Page) => page.locator("html"),
  heading: (page: Page) => page.getByRole("heading", { level: 1 }),
  headingNamed: (page: Page, name: string | RegExp) => page.getByRole("heading", { name }),
  link: (page: Page, name: string | RegExp) => page.getByRole("link", { name }),
  disclosures: (page: Page, sectionId?: string) =>
    (sectionId ? page.locator(`#${sectionId}`) : page.getByRole("main")).getByRole("group"),
  metaByName: (page: Page, name: string) => page.locator(`head meta[name="${name}"]`),
  metaByProperty: (page: Page, property: string) =>
    page.locator(`head meta[property="${property}"]`),
  canonical: (page: Page) => page.locator('head link[rel="canonical"]'),
  alternates: (page: Page) => page.locator('head link[rel="alternate"][hreflang]'),
  structuredData: (page: Page) => page.locator('script[type="application/ld+json"]')
}
