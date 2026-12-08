import type { Page } from "@playwright/test"
import type { Credentials } from "../env"
import { routes } from "../routes"
import { account } from "../selectors/account"

export const openLogin = async (page: Page) => {
  await page.goto(routes.login)
  await account.signIn(page).waitFor()
}

export const openSignUp = async (page: Page) => {
  await page.goto(routes.signUp)
  await account.createAccount(page).waitFor()
}

// Opens the app root; the client-side router decides which screen a visitor gets.
export const openApp = async (page: Page) => {
  await page.goto(routes.app)
  await account.heading(page).waitFor()
}

// Only the auth setup project calls this, and only when credentials are configured.
export const signIn = async (page: Page, credentials: Credentials) => {
  await openLogin(page)
  await account.email(page).fill(credentials.email)
  await account.password(page).fill(credentials.password)
  await account.signIn(page).click()
  await page.waitForURL((url) => !/^\/app\/(login|signup)/.test(url.pathname))
}

export const createAccountFlows = (page: Page) => ({
  openLogin: () => openLogin(page),
  openSignUp: () => openSignUp(page),
  openApp: () => openApp(page)
})
