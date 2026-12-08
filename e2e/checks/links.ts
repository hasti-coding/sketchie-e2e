import { type APIRequestContext, expect } from "@playwright/test"

// Asks for each URL in turn, one at a time, and fails with the list of those answering 4xx/5xx.
export const expectLinksHealthy = async (request: APIRequestContext, urls: readonly string[]) => {
  const broken: string[] = []

  for (const url of urls) {
    const response = await request.head(url, { failOnStatusCode: false })
    if (response.status() >= 400) broken.push(`${response.status()} ${url}`)
    await response.dispose()
  }

  expect(broken, "links answering with a 4xx or 5xx status").toEqual([])
}

export const expectImageReachable = async (request: APIRequestContext, url: string) => {
  const response = await request.head(url, { failOnStatusCode: false })
  expect(response.status(), `status of ${url}`).toBe(200)
  expect(response.headers()["content-type"], `content type of ${url}`).toMatch(/^image\//)
  await response.dispose()
}
