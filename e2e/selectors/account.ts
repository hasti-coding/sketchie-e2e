import type { Page } from "@playwright/test"

export const account = {
  heading: (page: Page) => page.getByRole("heading", { level: 1 }),
  nav: (page: Page) => page.getByRole("navigation"),
  navLink: (page: Page, name: string | RegExp) => account.nav(page).getByRole("link", { name }),
  name: (page: Page) => page.getByRole("textbox", { name: "Name" }),
  email: (page: Page) => page.getByRole("textbox", { name: "Email" }),
  password: (page: Page) => page.getByRole("textbox", { name: "Password" }),
  signIn: (page: Page) => page.getByRole("button", { name: "Sign in", exact: true }),
  createAccount: (page: Page) => page.getByRole("button", { name: "Create my account" }),
  google: (page: Page) => page.getByTestId("google-signin"),
  forgotPassword: (page: Page) => page.getByRole("link", { name: "Forgot password?" }),
  mainLink: (page: Page, name: string) => page.getByRole("link", { name, exact: true })
}
