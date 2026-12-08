import type { APIRequestContext, Locator, Page } from "@playwright/test"
import { shared } from "../selectors/shared"

export type PageMeta = {
  title: string
  description: string | null
  canonical: string | null
  robots: string | null
  ogTitle: string | null
  ogDescription: string | null
  ogUrl: string | null
  ogImage: string | null
  twitterCard: string | null
}

export type Sitemap = { declaredAt: string | null; urls: string[] }

const attribute = async (tag: Locator, name: string) =>
  (await tag.count()) > 0 ? tag.first().getAttribute(name) : null

export const collectMeta = async (page: Page): Promise<PageMeta> => ({
  title: await page.title(),
  description: await attribute(shared.metaByName(page, "description"), "content"),
  canonical: await attribute(shared.canonical(page), "href"),
  robots: await attribute(shared.metaByName(page, "robots"), "content"),
  ogTitle: await attribute(shared.metaByProperty(page, "og:title"), "content"),
  ogDescription: await attribute(shared.metaByProperty(page, "og:description"), "content"),
  ogUrl: await attribute(shared.metaByProperty(page, "og:url"), "content"),
  ogImage: await attribute(shared.metaByProperty(page, "og:image"), "content"),
  twitterCard: await attribute(shared.metaByName(page, "twitter:card"), "content")
})

export const collectAlternates = (page: Page) =>
  shared.alternates(page).evaluateAll((links) =>
    links.map((link) => ({
      hreflang: link.getAttribute("hreflang") ?? "",
      href: link.getAttribute("href") ?? ""
    }))
  )

// Top-level schema.org types declared in the page's JSON-LD blocks.
export const collectStructuredDataTypes = async (page: Page) => {
  const blocks = await shared.structuredData(page).allTextContents()
  return blocks.flatMap((block) => {
    const data = JSON.parse(block) as { "@type"?: string | string[] }
    return data["@type"] ?? []
  })
}

const locations = (xml: string) =>
  [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].flatMap((match) => match[1] ?? [])

const fetchText = async (request: APIRequestContext, url: string) => (await request.get(url)).text()

// Follows robots.txt to the sitemap it declares; an index is resolved to its first sitemap.
export const fetchSitemap = async (request: APIRequestContext): Promise<Sitemap> => {
  const robots = await fetchText(request, "/robots.txt")
  const declaredAt = robots.match(/^Sitemap:\s*(\S+)$/im)?.[1] ?? null
  if (!declaredAt) return { declaredAt, urls: [] }

  const xml = await fetchText(request, declaredAt)
  const entries = locations(xml)
  const [firstSitemap] = entries
  if (!xml.includes("<sitemapindex") || !firstSitemap) return { declaredAt, urls: entries }

  return { declaredAt, urls: locations(await fetchText(request, firstSitemap)) }
}

export const createSeoFlows = (page: Page) => ({
  collectMeta: () => collectMeta(page),
  collectAlternates: () => collectAlternates(page),
  collectStructuredDataTypes: () => collectStructuredDataTypes(page),
  fetchSitemap: () => fetchSitemap(page.request)
})
