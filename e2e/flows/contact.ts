import type { Page } from "@playwright/test"
import { routes } from "../routes"
import { contact } from "../selectors/contact"

export const openContact = async (page: Page) => {
  await page.goto(routes.contact)
  await contact.form(page).waitFor()
}

// Picks a topic in the form. The form itself is never sent.
export const chooseTopic = async (page: Page, name: string) => {
  await contact.topic(page).click()
  await contact.topicOption(page, name).click()
}

export const collectTopics = async (page: Page) => {
  await contact.topic(page).click()
  const topics = await contact.topicOptions(page).allTextContents()
  await page.keyboard.press("Escape")
  return topics.map((topic) => topic.trim())
}

export const createContactFlows = (page: Page) => ({
  open: () => openContact(page),
  chooseTopic: (name: string) => chooseTopic(page, name),
  collectTopics: () => collectTopics(page)
})
