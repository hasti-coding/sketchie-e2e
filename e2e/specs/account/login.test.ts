import { expectNoHorizontalScroll } from "../../checks/layout"
import { expect, test } from "../../fixtures"
import { routes } from "../../routes"
import { account } from "../../selectors/account"

// Render checks only. No credentials are typed and no form is sent.
test.describe("log in page", () => {
  test.beforeEach(async ({ site }) => {
    await site.account.openLogin()
  })

  test("shows the email and password form", { tag: ["@smoke", "@phone"] }, async ({ page }) => {
    await expect(account.heading(page)).toBeVisible()

    await expect(account.email(page)).toHaveAttribute("type", "email")
    await expect(account.email(page)).toHaveAttribute("required", "")
    await expect(account.password(page)).toHaveAttribute("type", "password")
    await expect(account.password(page)).toHaveAttribute("required", "")
    await expect(account.signIn(page)).toBeEnabled()
    await expect(account.google(page)).toBeVisible()

    await expectNoHorizontalScroll(page)
  })

  test("links to password reset, sign-up and back to the site", { tag: "@regression" }, async ({
    page
  }) => {
    await expect(account.forgotPassword(page)).toHaveAttribute("href", "/app/forgot-password")
    await expect(account.navLink(page, "Sign up")).toHaveAttribute("href", routes.signUp)
    await expect(account.navLink(page, /Back to home/)).toHaveAttribute("href", routes.home)

    await account.navLink(page, "Sign up").click()
    await expect(page).toHaveURL(routes.signUp)
    await expect(account.createAccount(page)).toBeVisible()
  })
})
