import { expectImageReachable } from "../../checks/links"
import { expect, test } from "../../fixtures"
import { examples } from "../../selectors/examples"

test.describe("examples page", () => {
  test.beforeEach(async ({ site }) => {
    await site.examples.open()
  })

  test("every example has a title, a poster and a video file", { tag: "@smoke" }, async ({
    page,
    site
  }) => {
    const cards = await site.examples.collect()

    expect(cards.length).toBeGreaterThanOrEqual(10)
    for (const card of cards) {
      expect(card.title, `title of #${card.id}`).not.toBe("")
      expect(card.poster, `poster of #${card.id}`).not.toBe("")
      expect(card.source, `video file of #${card.id}`).toMatch(/^https:\/\/.+\.mp4$/)
    }
    expect(new Set(cards.map((card) => card.id)).size).toBe(cards.length)

    // Posters are what a visitor sees before pressing play; sample the first few.
    for (const card of cards.slice(0, 3)) await expectImageReachable(page.request, card.poster)
    await expect(examples.cardVideo(examples.cards(page).first())).toHaveAttribute("controls", "")
  })

  test("length strip jumps to examples that exist on the page", { tag: "@regression" }, async ({
    page,
    site
  }) => {
    const targets = await site.examples.collectJumpTargets()

    expect(targets.length).toBeGreaterThanOrEqual(5)
    for (const hash of targets) await expect(examples.target(page, hash)).toHaveCount(1)

    const [first = ""] = targets
    await examples.jumpLinks(page).first().click()
    await expect(page).toHaveURL(new RegExp(`${first}$`))
    await expect(examples.target(page, first)).toBeInViewport()
  })
})
