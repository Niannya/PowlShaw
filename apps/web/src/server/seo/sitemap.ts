import type { MetadataRoute } from "next";

const INDEXABLE_PUBLIC_PATHS = ["/", "/home", "/about", "/powlshaw", "/events"] as const;

function resolveSiteOrigin(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL;
  if (raw) {
    try {
      return new URL(raw).origin;
    } catch {
      // Ignore malformed env during local offline builds.
    }
  }
  return "https://powlshaw.com";
}

/**
 * D05 / 09 §4 R4 Sitemap generator.
 * Phase 0 baseline emits the 5 whitelisted public index pages; P3 appends opt-in public works & authors.
 */
export async function getSitemapEntries(): Promise<MetadataRoute.Sitemap> {
  const origin = resolveSiteOrigin();
  return INDEXABLE_PUBLIC_PATHS.map((path) => ({
    url: `${origin}${path === "/" ? "" : path}`,
    changeFrequency: path === "/home" ? "daily" : "weekly",
    priority: path === "/" || path === "/home" ? 1 : 0.8,
  }));
}
