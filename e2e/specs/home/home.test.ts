import { expectDisclosure, expectNoHorizontalScroll } from "../../checks/layout"
import { expect, test } from "../../fixtures"
import { routes } from "../../routes"
import { home } from "../../selectors/home"
import { shared } from "../../selectors/shared"

test.describe("home page", () => {
  test.beforeEach(async ({ site }) => {
    await site.home.open()
  })

  test("hero shows the headline and its calls to action", { tag: ["@smoke", "@phone"] }, async ({
    page
  }) => {
    await expect(home.heading(page)).toBeVisible()
    await expect(home.heading(page)).not.toBeEmpty()

    await expect(home.heroLink(page, "Get started free")).toBeVisible()
    await expect(home.heroLink(page, "Book a demo")).toHaveAttribute(
      "href",
      `${routes.contact}#book-demo`
    )

    const signUpHrefs = await home
      .signUpLinks(page)
      .evaluateAll((links) => links.map((link) => link.getAttribute("href")))
    expect(signUpHrefs.length).toBeGreaterThanOrEqual(3)
    expect(new Set(signUpHrefs)).toEqual(new Set([routes.signUp]))

    await expectNoHorizontalScroll(page)
  })

  test("page is built from its sections, each with a heading", { tag: "@smoke" }, async ({
    page,
    site
  }) => {
    const sections = await site.home.collectSectionIds()

    expect(sections).toEqual(
      expect.arrayContaining(["examples", "editor", "audience", "how", "pricing", "faq"])
    )
    for (const id of sections) {
      await expect(home.sectionHeading(page, id), `heading of #${id}`).toBeVisible()
    }

    const audienceHrefs = await home
      .audienceLinks(page)
      .evaluateAll((links) => links.map((link) => link.getAttribute("href") ?? ""))
    expect(audienceHrefs.length).toBeGreaterThanOrEqual(3)
    for (const href of audienceHrefs) expect(href).toMatch(/^\/for\/[a-z-]+\/$/)
  })

  test("prompt box counts characters and example chips fill it", {
    tag: ["@regression", "@phone"]
  }, async ({ page, site }) => {
    const empty = await site.home.readPromptCount()
    expect(empty.used).toBe(0)
    expect(empty.limit).toBeGreaterThan(0)

    const typed = await site.home.typePrompt("Explain tides")
    expect(typed).toEqual({ used: "Explain tides".length, limit: empty.limit })

    const example = await site.home.pickPromptExample(0)
    await expect(home.promptInput(page)).toHaveValue(example)
    expect((await site.home.readPromptCount()).used).toBe(example.length)
    await expect(home.promptSubmit(page)).toBeEnabled()
  })

  test("scene editor demo switches to the chosen scene", { tag: "@regression" }, async ({
    page,
    site
  }) => {
    const buttons = home.sceneButtons(page)
    const summaryBefore = await home.sceneSummary(page).textContent()

    const panelId = await site.home.selectScene(3)

    await expect(buttons.nth(3)).toHaveAttribute("aria-pressed", "true")
    await expect(buttons.and(page.locator("[aria-pressed='true']"))).toHaveCount(1)
    await expect(home.scenePanel(page, panelId)).toBeVisible()
    await expect(home.sceneSummary(page)).not.toHaveText(summaryBefore ?? "")
  })

  test("frequently asked questions expand on demand", { tag: "@regression" }, async ({ page }) => {
    const questions = shared.disclosures(page, "faq")
    const second = questions.nth(1)

    expect(await questions.count()).toBeGreaterThanOrEqual(3)
    await expectDisclosure(second, "closed")

    await second.locator("summary").click()
    await expectDisclosure(second, "open")

    await second.locator("summary").click()
    await expectDisclosure(second, "closed")
  })
})
