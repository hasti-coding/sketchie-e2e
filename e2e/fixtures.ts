import { test as base, expect, type Page } from "@playwright/test"
import { env } from "./env"
import { createAccountFlows } from "./flows/account"
import { createContactFlows } from "./flows/contact"
import { createDocsFlows } from "./flows/docs"
import { createExamplesFlows } from "./flows/examples"
import { createHomeFlows } from "./flows/home"
import { createLibraryFlows } from "./flows/library"
import { createNavFlows } from "./flows/nav"
import { createPageFlows } from "./flows/pages"
import { createPricingFlows } from "./flows/pricing"
import { createSeoFlows } from "./flows/seo"

const createSite = (page: Page) => ({
  home: createHomeFlows(page),
  nav: createNavFlows(page),
  pricing: createPricingFlows(page),
  examples: createExamplesFlows(page),
  library: createLibraryFlows(page),
  docs: createDocsFlows(page),
  contact: createContactFlows(page),
  account: createAccountFlows(page),
  pages: createPageFlows(page),
  seo: createSeoFlows(page)
})

export type Site = ReturnType<typeof createSite>

type Options = {
  // Failures a test provokes on purpose, matched against the guard's messages.
  allowedFailures: readonly RegExp[]
}

type Fixtures = {
  site: Site
  thirdPartyBlock: undefined
  pageGuard: undefined
}

// Analytics and the embedded booking calendar: not under test, and not something
// a test run should leave traces in.
const blockedHosts = ["posthog.com", "neetocal.com"]

const isBlocked = (url: URL) =>
  blockedHosts.some((host) => url.hostname === host || url.hostname.endsWith(`.${host}`))

export const test = base.extend<Options & Fixtures>({
  allowedFailures: [[], { option: true }],

  thirdPartyBlock: [
    async ({ context }, use) => {
      if (env.blockThirdParty) await context.route(isBlocked, (route) => route.abort())
      await use(undefined)
    },
    { auto: true }
  ],

  // Fails the test on uncaught page errors and on same-origin requests that fail or
  // answer 4xx/5xx. Requests the browser cancels itself (navigation, media) are not failures.
  pageGuard: [
    async ({ page, baseURL, allowedFailures }, use, testInfo) => {
      const origin = new URL(baseURL ?? env.baseUrl).origin
      const sameOrigin = (url: string) => new URL(url).origin === origin
      const problems: string[] = []

      page.on("pageerror", (error) => problems.push(`page error: ${error.message}`))
      page.on("requestfailed", (request) => {
        const reason = request.failure()?.errorText ?? "failed"
        if (sameOrigin(request.url()) && reason !== "net::ERR_ABORTED")
          problems.push(`request failed: ${request.method()} ${request.url()} (${reason})`)
      })
      page.on("response", (response) => {
        if (sameOrigin(response.url()) && response.status() >= 400)
          problems.push(`${response.status()}: ${response.request().method()} ${response.url()}`)
      })

      await use(undefined)

      const unexpected = problems.filter(
        (problem) => !allowedFailures.some((allowed) => allowed.test(problem))
      )
      if (unexpected.length > 0)
        await testInfo.attach("page-problems.txt", {
          body: unexpected.join("\n"),
          contentType: "text/plain"
        })
      expect(unexpected, "uncaught page errors or failed same-origin requests").toEqual([])
    },
    { auto: true }
  ],

  site: async ({ page }, use) => {
    await use(createSite(page))
  }
})

export { expect }
