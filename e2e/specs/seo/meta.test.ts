import { expectImageReachable } from "../../checks/links"
import { expectMeta } from "../../checks/meta"
import { expect, test } from "../../fixtures"
import { routes } from "../../routes"

const indexedPages = ["pricing", "examples", "library"] as const

test.describe("search and sharing tags", () => {
  test("home page has its tags, translations, structured data and share image", {
    tag: "@regression"
  }, async ({ page, site }) => {
    await site.home.open()

    const meta = await site.seo.collectMeta()
    expectMeta(meta, { path: routes.home })
    await expectImageReachable(page.request, meta.ogImage ?? "")

    const alternates = await site.seo.collectAlternates()
    const languages = alternates.map((alternate) => alternate.hreflang)
    expect(languages).toEqual(expect.arrayContaining(["en", "x-default"]))
    for (const alternate of alternates) expect(alternate.href).toMatch(/^https:\/\/.+\/$/)

    expect((await site.seo.collectStructuredDataTypes()).length).toBeGreaterThan(0)
  })

  for (const name of indexedPages) {
    test(`${name} page has a title, description, canonical and share tags`, {
      tag: "@regression"
    }, async ({ site }) => {
      await site.pages.open(name)

      expectMeta(await site.seo.collectMeta(), { path: routes[name] })
    })
  }
})
