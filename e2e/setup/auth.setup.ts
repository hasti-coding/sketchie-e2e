import { mkdir } from "node:fs/promises"
import { dirname } from "node:path"
import { authFile, credentialsMissing, env, requireCredentials } from "../env"
import { test as setup } from "../fixtures"
import { signIn } from "../flows/account"

setup.skip(!env.credentials, credentialsMissing)

setup("sign in and keep the session", { tag: "@auth" }, async ({ page }) => {
  await signIn(page, requireCredentials())

  await mkdir(dirname(authFile), { recursive: true })
  await page.context().storageState({ path: authFile })
})
