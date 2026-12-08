import { expect, test } from "../../fixtures"
import { routes } from "../../routes"

test.describe("crawler files", () => {
  test("robots.txt declares a sitemap that lists the main pages", { tag: "@smoke" }, async ({
    site
  }) => {
    const sitemap = await site.seo.fetchSitemap()

    expect(sitemap.declaredAt, "Sitemap line in robots.txt").toMatch(/^https:\/\/.+\.xml$/)

    const paths = sitemap.urls.map((url) => new URL(url).pathname)
    expect(paths).toEqual(
      expect.arrayContaining([routes.home, routes.pricing, routes.examples, routes.library])
    )
    expect(new Set(paths).size, "sitemap entries are unique").toBe(paths.length)
  })
})
