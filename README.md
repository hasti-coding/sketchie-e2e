# sketchie-e2e

End-to-end tests for the public pages of [sketchie.ai](https://sketchie.ai), written with
Playwright and TypeScript.

The suite exercises what a signed-out visitor can see, read-only: it never signs up, logs in,
sends a form, starts a video or pays for anything.

## what it covers

- home page: hero and calls to action, sections, prompt box, scene editor demo, FAQ
- example gallery: posters, scrolling, and a clip that opens in the player and plays
- header and footer: primary links, every link answers without a 4xx/5xx, theme switch
- languages: the language menu and the redirect for a non-English browser
- pricing: plans, plan selection, the credit rates table
- content pages: examples, library (grades, search, sample video), blog, docs, contact, legal
- log in and sign-up pages: the forms render with the expected fields (nothing is submitted)
- search and sharing tags, robots.txt and the sitemap
- accessibility scans with axe on the key pages
- phone: the menu button, and the main pages at phone width

## quick start

Needs Node 20 or newer.

```sh
npm install
npx playwright install chromium
npm test
```

Useful variations:

```sh
npm run test:smoke         # tests tagged @smoke
npm run test:desktop       # desktop project only
npm run test:phone         # phone project only
npx playwright test e2e/specs/pricing
npx playwright test --ui
npm run report             # open the last HTML report
```

Before pushing:

```sh
npm run lint               # biome: lint and format check
npm run format             # biome: apply fixes
npm run typecheck
```

## configuration

Copy `.env.example` to `.env` if you need to change anything. Every variable is optional and is
validated in `e2e/env.ts`.

| variable            | default               | purpose                                           |
| ------------------- | --------------------- | ------------------------------------------------- |
| `BASE_URL`          | `https://sketchie.ai` | site under test                                   |
| `E2E_EMAIL`         | not set               | account for the signed-in project                 |
| `E2E_PASSWORD`      | not set               | set together with `E2E_EMAIL`                     |
| `BLOCK_THIRD_PARTY` | `true`                | block analytics and the embedded booking calendar |
| `CI`                | set by CI providers   | one retry, and `test.only` fails the run          |

## projects and tags

| project            | runs                                                  |
| ------------------ | ----------------------------------------------------- |
| `desktop-chromium` | everything except `specs/phone` and `specs/signed-in` |
| `phone`            | tests tagged `@phone`, on a Pixel 7 profile           |
| `auth-setup`       | logs in once and saves the session to `.auth/`        |
| `signed-in`        | `specs/signed-in`, reusing that session               |

`auth-setup` and `signed-in` skip themselves unless `E2E_EMAIL` and `E2E_PASSWORD` are set.

Every test carries `@smoke` or `@regression`. Add `@phone` when a test should also run at phone
width; `@auth` marks tests that need a session.

## how it is put together

There are no page objects and no classes. Four kinds of module, each with one job:

```
e2e/
  selectors/   objects of locator factories, one per area      home.heading(page)
  flows/       functions that do what a visitor does and        openPricing(page)
               return data
  checks/      assertion helpers shared by specs                expectLinksHealthy(...)
  specs/       the tests, grouped by area                       *.test.ts
  fixtures.ts  builds the `site` fixture out of the flows
  env.ts       reads and validates environment variables
  routes.ts    paths of the pages under test
```

A flow is a plain function that takes the page. Each flow file also exports a factory that binds
its functions to a page, from `e2e/flows/pricing.ts`:

```ts
export const openPricing = async (page: Page) => {
  await page.goto(routes.pricing)
  await shared.heading(page).waitFor()
}

// The radios sit under the plan cards, so a plan is chosen the way a keyboard user does it.
export const choosePlan = async (page: Page, name: string) => {
  await pricing.planRadio(page, name).press("Space")
}

export const createPricingFlows = (page: Page) => ({
  open: () => openPricing(page),
  collectPlans: () => collectPlans(page),
  choosePlan: (name: string) => choosePlan(page, name),
  collectRates: () => collectRates(page)
})
```

`e2e/fixtures.ts` composes those factories into one `site` fixture, so a spec reads as a list of
visitor actions followed by assertions, from `e2e/specs/pricing/pricing.test.ts`:

```ts
test.describe("pricing page", () => {
  test.beforeEach(async ({ site }) => {
    await site.pricing.open()
  })

  test("choosing a plan selects only that plan", { tag: "@regression" }, async ({ page, site }) => {
    await expect(pricing.planRadios(page).and(page.locator(":checked"))).toHaveCount(0)

    await site.pricing.choosePlan("Plus")
    await expect(pricing.planRadio(page, "Plus")).toBeChecked()

    await site.pricing.choosePlan("Pro")
    await expect(pricing.planRadio(page, "Pro")).toBeChecked()
    await expect(pricing.planRadio(page, "Plus")).not.toBeChecked()
  })
})
```

Two fixtures run for every test without being asked for:

- `pageGuard` fails the test if the page throws an uncaught error, or if a request to the site's
  own origin fails or answers 4xx/5xx. A test that provokes such a failure on purpose lists it
  with `test.use({ allowedFailures: [/pattern/] })`, as the 404 spec does.
- `thirdPartyBlock` aborts requests to analytics and to the booking calendar on the contact page,
  so test runs do not show up in product analytics.

## writing a new test

1. Find the spec folder for the area, or add one under `e2e/specs/`. Name the file `*.test.ts`.
2. Add the locators you need to the area's object in `e2e/selectors/`. Prefer roles, labels and
   landmarks; fall back to an id or test id only when there is nothing better.
3. If the test does something a visitor does (open, choose, search), add a small function to
   `e2e/flows/`, expose it from that file's `create...Flows` factory, and for a new area register
   the factory in `createSite` in `e2e/fixtures.ts`.
4. Put assertions that more than one spec needs in `e2e/checks/`; keep the rest in the spec.
5. Import `test` and `expect` from `e2e/fixtures.ts`, never from `@playwright/test`.
6. Tag the test `@smoke` or `@regression`, plus `@phone` if it should run at phone width.
7. Assert structure and behaviour, not marketing copy that changes from week to week.
8. Keep it read-only: no sign-up, no login, no form submission, nothing that starts a video.
9. Run `npm run lint`, `npm run typecheck` and the test on both projects before pushing.

## being polite to a live site

The default target is production, so the config keeps the load low: three workers, one retry on
CI and none locally. Link checks use `HEAD` requests, one at a time. Please keep new specs to the
pages already listed in `e2e/routes.ts` where possible rather than crawling.

## ci

`.github/workflows/checks.yml` runs the Biome checks, the type check and `playwright test --list`
on every push and pull request. The live suite runs on demand from the Actions tab
(`workflow_dispatch`) on desktop Chromium and uploads the HTML report as an artifact.

## license

MIT, see [LICENSE](LICENSE).
