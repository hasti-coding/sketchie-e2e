import { expect } from "@playwright/test"
import type { PageMeta } from "../flows/seo"

type MetaExpectation = { path: string }

const pathOf = (url: string | null) => (url ? new URL(url).pathname : null)

// Search and sharing tags every indexable page is expected to carry.
export const expectMeta = (meta: PageMeta, { path }: MetaExpectation) => {
  expect(meta.title, "title").toMatch(/Sketchie/)
  expect(meta.description?.length ?? 0, "description length").toBeGreaterThanOrEqual(50)
  expect(meta.robots ?? "", "robots").not.toMatch(/noindex/)

  expect(meta.canonical, "canonical").toMatch(/^https:\/\//)
  expect(pathOf(meta.canonical), "canonical path").toBe(path)

  expect(meta.ogTitle, "og:title").toBeTruthy()
  expect(meta.ogDescription, "og:description").toBeTruthy()
  expect(pathOf(meta.ogUrl), "og:url path").toBe(path)
  expect(meta.ogImage, "og:image").toMatch(/^https:\/\/.+\.(jpe?g|png|webp)$/)
  expect(meta.twitterCard, "twitter:card").toBeTruthy()
}
