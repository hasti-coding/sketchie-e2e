import { expect, test } from "../../fixtures"
import { routes } from "../../routes"
import { account } from "../../selectors/account"

// Render checks only. No account is created and no form is sent.
test.describe("sign-up page", () => {
  test("shows the sign-up form with its legal links", { tag: "@smoke" }, async ({ page, site }) => {
    await site.account.openSignUp()

    await expect(account.heading(page)).toBeVisible()
    await expect(account.name(page)).toHaveAttribute("required", "")
    await expect(account.email(page)).toHaveAttribute("type", "email")
    await expect(account.password(page)).toHaveAttribute("type", "password")
    await expect(account.password(page)).toHaveAttribute("minlength", /^\d+$/)
    await expect(account.createAccount(page)).toBeEnabled()
    await expect(account.google(page)).toBeVisible()

    await expect(account.mainLink(page, "Terms of Service")).toHaveAttribute("href", /^\/terms/)
    await expect(account.mainLink(page, "Privacy Policy")).toHaveAttribute("href", /^\/privacy/)
    await expect(account.navLink(page, "Log in")).toHaveAttribute("href", routes.login)
  })

  test("a signed-out visitor opening the app lands on sign-up", { tag: "@regression" }, async ({
    page,
    site
  }) => {
    await site.account.openApp()

    await expect(page).toHaveURL(routes.signUp)
    await expect(account.createAccount(page)).toBeVisible()
  })
})
