import type { Page } from "@playwright/test"
import { routes } from "../routes"
import { examples } from "../selectors/examples"
import { shared } from "../selectors/shared"

export type Example = { id: string; title: string; poster: string; source: string }

export const openExamples = async (page: Page) => {
  await page.goto(routes.examples)
  await shared.heading(page).waitFor()
}

export const collectExamples = (page: Page): Promise<Example[]> =>
  examples.cards(page).evaluateAll((cards) =>
    cards.map((card) => {
      const video = card.querySelector("video")
      return {
        id: card.id,
        title: card.querySelector("video + *")?.textContent?.trim() ?? "",
        poster: video?.poster ?? "",
        source: video?.currentSrc || video?.src || ""
      }
    })
  )

export const collectJumpTargets = (page: Page) =>
  examples
    .jumpLinks(page)
    .evaluateAll((links) => links.map((link) => link.getAttribute("href") ?? ""))

export const createExamplesFlows = (page: Page) => ({
  open: () => openExamples(page),
  collect: () => collectExamples(page),
  collectJumpTargets: () => collectJumpTargets(page)
})
