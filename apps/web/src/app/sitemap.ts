import type { MetadataRoute } from "next";
import { getSitemapEntries } from "@/server/seo/sitemap";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return getSitemapEntries();
}
