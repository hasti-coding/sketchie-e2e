export const routes = {
  home: "/",
  pricing: "/pricing/",
  examples: "/examples/",
  library: "/library/",
  blog: "/blog/",
  docs: "/docs/",
  contact: "/contact/",
  privacy: "/privacy/",
  terms: "/terms/",
  login: "/app/login",
  signUp: "/app/signup",
  app: "/app/"
} as const

export type RouteName = keyof typeof routes
