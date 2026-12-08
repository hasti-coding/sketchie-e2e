import { config } from "dotenv"
import { z } from "zod"

config({ quiet: true })

const productionUrl = "https://sketchie.ai"

// A variable left blank in .env counts as not set.
const blankAsUnset = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? undefined : value

const schema = z
  .object({
    BASE_URL: z.preprocess(blankAsUnset, z.url({ protocol: /^https?$/ }).default(productionUrl)),
    E2E_EMAIL: z.preprocess(blankAsUnset, z.email().optional()),
    E2E_PASSWORD: z.preprocess(blankAsUnset, z.string().optional()),
    BLOCK_THIRD_PARTY: z.preprocess(blankAsUnset, z.stringbool().default(true)),
    CI: z.preprocess(blankAsUnset, z.string().optional())
  })
  .refine((vars) => Boolean(vars.E2E_EMAIL) === Boolean(vars.E2E_PASSWORD), {
    message: "E2E_EMAIL and E2E_PASSWORD must be set together",
    path: ["E2E_EMAIL"]
  })

const parsed = schema.safeParse(process.env)

if (!parsed.success) {
  throw new Error(`Invalid environment variables\n${z.prettifyError(parsed.error)}`)
}

const { BASE_URL, E2E_EMAIL, E2E_PASSWORD, BLOCK_THIRD_PARTY, CI } = parsed.data

export type Credentials = { email: string; password: string }

const credentials: Credentials | undefined =
  E2E_EMAIL && E2E_PASSWORD ? { email: E2E_EMAIL, password: E2E_PASSWORD } : undefined

export const env = {
  baseUrl: BASE_URL.replace(/\/+$/, ""),
  credentials,
  blockThirdParty: BLOCK_THIRD_PARTY,
  isCi: CI !== undefined && CI !== "false" && CI !== "0"
} as const

export const authFile = ".auth/user.json"

export const credentialsMissing = "E2E_EMAIL and E2E_PASSWORD are not set"

export const requireCredentials = (): Credentials => {
  if (!credentials) throw new Error(credentialsMissing)
  return credentials
}
