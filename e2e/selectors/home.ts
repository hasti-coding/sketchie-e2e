import type { Page } from "@playwright/test"

export const home = {
  hero: (page: Page) => page.locator("#hero"),
  heading: (page: Page) => home.hero(page).getByRole("heading", { level: 1 }),
  heroLink: (page: Page, name: string) => home.hero(page).getByRole("link", { name, exact: true }),
  section: (page: Page, id: string) => page.locator(`section#${id}`),
  sectionHeading: (page: Page, id: string) =>
    home.section(page, id).getByRole("heading", { level: 2 }),
  signUpLinks: (page: Page) => page.getByRole("link", { name: /^Get started/ }),

  promptInput: (page: Page) => page.getByRole("textbox", { name: "Topic or prompt" }),
  promptCount: (page: Page) => page.getByTestId("hero-prompt-count"),
  promptExamples: (page: Page) =>
    page.getByRole("group", { name: "Try an example prompt" }).getByRole("button"),
  promptSubmit: (page: Page) => page.getByTestId("hero-prompt-submit"),

  sceneButtons: (page: Page) =>
    page.getByRole("group", { name: "Illustrative scene edit" }).getByRole("button"),
  scenePanel: (page: Page, id: string) => page.locator(`#${id}`),
  sceneSummary: (page: Page) => page.locator("#editor-kept"),

  audienceLinks: (page: Page) => home.section(page, "audience").getByRole("link"),

  gallery: (page: Page) => page.getByRole("region", { name: "Examples" }),
  galleryTrack: (page: Page) => page.locator("#home-gallery-track"),
  galleryVideos: (page: Page) => home.gallery(page).locator("video"),
  galleryPlayButtons: (page: Page) => home.gallery(page).getByRole("button", { name: /^Play: / }),
  galleryNext: (page: Page) => home.gallery(page).getByRole("button", { name: "Next example" }),
  galleryPrevious: (page: Page) =>
    home.gallery(page).getByRole("button", { name: "Previous example" }),

  player: (page: Page) => page.getByRole("dialog"),
  playerTitle: (page: Page) => home.player(page).getByRole("heading"),
  // Not scoped through the dialog role, so it still resolves once the player is closed.
  playerVideo: (page: Page) => page.locator("[role='dialog'] video"),
  playerToggle: (page: Page) => home.player(page).getByRole("button", { name: /^(Play|Pause)$/ }),
  playerClose: (page: Page) => home.player(page).getByRole("button", { name: "Close" })
}
