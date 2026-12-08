import type { Page } from "@playwright/test"
import { routes } from "../routes"
import { home } from "../selectors/home"

export type PromptCount = { used: number; limit: number }

export const openHome = async (page: Page) => {
  await page.goto(routes.home)
  await home.heading(page).waitFor()
}

export const readPromptCount = async (page: Page): Promise<PromptCount> => {
  const [used = "", limit = ""] = ((await home.promptCount(page).textContent()) ?? "").split("/")
  return { used: Number(used.trim()), limit: Number(limit.trim()) }
}

// Types into the hero prompt box. The form is never submitted.
export const typePrompt = async (page: Page, text: string) => {
  await home.promptInput(page).fill(text)
  return readPromptCount(page)
}

export const pickPromptExample = async (page: Page, index: number) => {
  const example = home.promptExamples(page).nth(index)
  const text = ((await example.textContent()) ?? "").trim()
  await example.click()
  return text
}

// Selects a scene in the editor demo and returns the id of the panel it controls.
export const selectScene = async (page: Page, index: number) => {
  const button = home.sceneButtons(page).nth(index)
  await button.click()
  return (await button.getAttribute("aria-controls")) ?? ""
}

export const collectSectionIds = (page: Page) =>
  page.locator("main > section[id]").evaluateAll((sections) => sections.map((s) => s.id))

export const collectGalleryClips = (page: Page) =>
  home.galleryVideos(page).evaluateAll((videos) =>
    videos.map((video) => ({
      title: video.getAttribute("aria-label") ?? "",
      poster: (video as HTMLVideoElement).poster,
      source: (video as HTMLVideoElement).src
    }))
  )

// Opens the player for a gallery clip and returns the clip title.
export const playClip = async (page: Page, index: number) => {
  const button = home.galleryPlayButtons(page).nth(index)
  const label = (await button.getAttribute("aria-label")) ?? ""
  await button.click()
  await home.player(page).waitFor()
  return label.replace(/^Play: /, "")
}

export const closePlayer = async (page: Page) => {
  await home.playerClose(page).click()
  await home.player(page).waitFor({ state: "hidden" })
}

export const createHomeFlows = (page: Page) => ({
  open: () => openHome(page),
  readPromptCount: () => readPromptCount(page),
  typePrompt: (text: string) => typePrompt(page, text),
  pickPromptExample: (index: number) => pickPromptExample(page, index),
  selectScene: (index: number) => selectScene(page, index),
  collectSectionIds: () => collectSectionIds(page),
  collectGalleryClips: () => collectGalleryClips(page),
  playClip: (index: number) => playClip(page, index),
  closePlayer: () => closePlayer(page)
})
