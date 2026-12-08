import type { Locator, Page } from "@playwright/test"

export const examples = {
  cards: (page: Page) => page.locator("article[id^='example-']"),
  cardVideo: (card: Locator) => card.locator("video"),
  jumpLinks: (page: Page) => page.locator("a[href^='#example-']"),
  target: (page: Page, hash: string) => page.locator(hash)
}
