import { expectImageReachable } from "../../checks/links"
import { expectVideoLoaded, expectVideoPlaying } from "../../checks/media"
import { expect, test } from "../../fixtures"
import { home } from "../../selectors/home"

test.describe("home page example gallery", () => {
  test.beforeEach(async ({ site }) => {
    await site.home.open()
  })

  test("lists clips with posters and scrolls with its arrows", { tag: "@regression" }, async ({
    page,
    site
  }) => {
    const clips = await site.home.collectGalleryClips()

    expect(clips.length).toBeGreaterThanOrEqual(3)
    for (const clip of clips) {
      expect(clip.title, "clip title").not.toBe("")
      expect(clip.source, `video file of "${clip.title}"`).toMatch(/\.mp4$/)
      await expectImageReachable(page.request, clip.poster)
    }

    await expect(home.galleryPrevious(page)).toBeHidden()
    await home.galleryNext(page).click()

    await expect(home.galleryPrevious(page)).toBeVisible()
    await expect
      .poll(() => home.galleryTrack(page).evaluate((track) => track.scrollLeft))
      .toBeGreaterThan(0)
  })

  test("playing a clip opens the player and the video starts", {
    tag: ["@smoke", "@phone"]
  }, async ({ page, site }) => {
    const title = await site.home.playClip(0)

    await expect(home.playerTitle(page)).toHaveText(title)
    await expectVideoLoaded(home.playerVideo(page))
    await expectVideoPlaying(home.playerVideo(page))
    await expect(home.playerToggle(page)).toHaveAccessibleName("Pause")

    await site.home.closePlayer()
    await expect(home.player(page)).toBeHidden()
    await expect(home.playerVideo(page)).toHaveJSProperty("paused", true)
  })
})
