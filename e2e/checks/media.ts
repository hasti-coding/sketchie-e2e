import { expect, type Locator } from "@playwright/test"

type VideoState = { readyState: number; duration: number; errorCode: number | null }

const readVideo = (video: Locator): Promise<VideoState> =>
  video.evaluate((element) => {
    const media = element as HTMLVideoElement
    return {
      readyState: media.readyState,
      duration: media.duration,
      errorCode: media.error?.code ?? null
    }
  })

// HAVE_METADATA or better: the file was fetched and the browser could read it.
export const expectVideoLoaded = async (video: Locator) => {
  await expect
    .poll(async () => (await readVideo(video)).readyState, { timeout: 20_000 })
    .toBeGreaterThanOrEqual(1)

  const state = await readVideo(video)
  expect(state.errorCode, "media error code").toBeNull()
  expect(state.duration, "duration in seconds").toBeGreaterThan(0)
}

export const expectVideoPlaying = async (video: Locator) => {
  await expect
    .poll(() => video.evaluate((element) => (element as HTMLVideoElement).currentTime), {
      timeout: 20_000
    })
    .toBeGreaterThan(0)
}
