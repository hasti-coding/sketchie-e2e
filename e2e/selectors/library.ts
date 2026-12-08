import type { Page } from "@playwright/test"

export const library = {
  gradePicker: (page: Page) => page.getByRole("group", { name: /What grade is your child in/ }),
  gradeLinks: (page: Page) => library.gradePicker(page).getByRole("link"),
  sample: (page: Page) => page.getByRole("figure").filter({ hasText: "Free sample" }),
  sampleVideo: (page: Page) => library.sample(page).locator("video"),
  sampleLessonLink: (page: Page) => library.sample(page).getByRole("link", { name: "Open lesson" }),
  search: (page: Page) => page.getByRole("search"),
  searchBox: (page: Page) => page.getByRole("searchbox", { name: "Search topics and videos" }),
  searchResults: (page: Page) => library.search(page).getByRole("button"),
  searchEmpty: (page: Page) => library.search(page).getByText(/^Nothing found/)
}
