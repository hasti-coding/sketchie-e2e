import { credentialsMissing, env } from "../../env"
import { expect, test } from "../../fixtures"
import { routes } from "../../routes"
import { account } from "../../selectors/account"

test.skip(!env.credentials, credentialsMissing)

test.describe("signed-in visitor", () => {
  test("opening the app stays in the app", { tag: "@auth" }, async ({ page }) => {
    await page.goto(routes.app)
    // A visitor without a session is sent to sign-up once the app has checked for one.
    // biome-ignore lint/suspicious/noPlaywrightNetworkidle: proving a redirect did not happen needs the app to go quiet first
    await page.waitForLoadState("networkidle")

    await expect(page).not.toHaveURL(/\/app\/(login|signup)/)
    await expect(account.createAccount(page)).toBeHidden()
    await expect(account.signIn(page)).toBeHidden()
  })
})
