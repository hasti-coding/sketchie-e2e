import { expect, test } from "../../fixtures"
import { contact } from "../../selectors/contact"
import { shared } from "../../selectors/shared"

// Nothing here sends the form: the checks stop at what a visitor sees before pressing send.
test.describe("contact page", () => {
  test.beforeEach(async ({ site }) => {
    await site.contact.open()
  })

  test("asks for a name, an email and a message, and offers a demo", { tag: "@smoke" }, async ({
    page
  }) => {
    await expect(shared.heading(page)).toBeVisible()

    await expect(contact.name(page)).toHaveAttribute("required", "")
    await expect(contact.email(page)).toHaveAttribute("required", "")
    await expect(contact.email(page)).toHaveAttribute("type", "email")
    await expect(contact.message(page)).toHaveAttribute("required", "")
    await expect(contact.submit(page)).toBeEnabled()

    // The calendar widget itself is third-party and blocked; its direct link is ours.
    await expect(contact.booking(page)).toBeVisible()
    await expect(contact.bookingLink(page)).toHaveAttribute("href", /^https:\/\//)
  })

  test("topic picker offers choices and shows the chosen one", { tag: "@regression" }, async ({
    page,
    site
  }) => {
    const topics = await site.contact.collectTopics()
    expect(topics.length).toBeGreaterThanOrEqual(3)

    const chosen = topics.at(-1) ?? ""
    await site.contact.chooseTopic(chosen)

    await expect(contact.topic(page)).toContainText(chosen)
    await expect(contact.topic(page)).toHaveAttribute("aria-expanded", "false")
  })
})
