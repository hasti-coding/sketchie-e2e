import type { Page } from "@playwright/test"

export const contact = {
  form: (page: Page) => page.getByTestId("contact-form"),
  name: (page: Page) => contact.form(page).getByRole("textbox", { name: "Name", exact: true }),
  email: (page: Page) => contact.form(page).getByRole("textbox", { name: "Email", exact: true }),
  message: (page: Page) => contact.form(page).getByRole("textbox", { name: "Message" }),
  topic: (page: Page) => contact.form(page).getByRole("combobox"),
  topicOptions: (page: Page) => contact.form(page).getByRole("option"),
  topicOption: (page: Page, name: string) =>
    contact.form(page).getByRole("option", { name, exact: true }),
  submit: (page: Page) => contact.form(page).getByRole("button", { name: "Send message" }),
  booking: (page: Page) => page.getByRole("region", { name: /Book a .*demo/ }),
  bookingLink: (page: Page) => contact.booking(page).getByRole("link")
}
