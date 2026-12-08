import { expectVideoLoaded } from "../../checks/media"
import { expect, test } from "../../fixtures"
import { library } from "../../selectors/library"

test.describe("library page", () => {
  test.beforeEach(async ({ site }) => {
    await site.library.open()
  })

  test("offers every grade and a free sample that loads", { tag: "@smoke" }, async ({
    page,
    site
  }) => {
    const grades = await site.library.collectGradeLinks()
    expect(grades).toEqual([1, 2, 3, 4, 5, 6].map((grade) => `/library/grade-${grade}/`))

    await expect(library.sample(page)).toBeVisible()
    await expect(library.sampleLessonLink(page)).toHaveAttribute(
      "href",
      /^\/library\/grade-\d\/.+\/$/
    )
    await expect(library.sampleVideo(page)).toHaveAttribute("poster", /\S/)
    await expectVideoLoaded(library.sampleVideo(page))
  })

  test("search narrows the topics and says when nothing matches", { tag: "@regression" }, async ({
    page,
    site
  }) => {
    await expect(library.searchResults(page)).toHaveCount(0)

    await site.library.search("fractions")
    await expect(library.searchResults(page).first()).toBeVisible()
    for (const result of await library.searchResults(page).all()) {
      await expect(result).toContainText(/fraction/i)
    }

    await site.library.search("zzqqxx")
    await expect(library.searchResults(page)).toHaveCount(0)
    await expect(library.searchEmpty(page)).toBeVisible()
  })
})
