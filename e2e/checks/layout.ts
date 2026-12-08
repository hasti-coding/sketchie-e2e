import { expect, type Locator, type Page } from "@playwright/test"

export const expectNoHorizontalScroll = async (page: Page) => {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
  )
  expect(overflow, "pixels of horizontal overflow").toBeLessThanOrEqual(0)
}

// A native <details> element, exposed to assistive tech as a group.
export const expectDisclosure = async (disclosure: Locator, state: "open" | "closed") => {
  await expect(disclosure).toHaveJSProperty("open", state === "open")
}
