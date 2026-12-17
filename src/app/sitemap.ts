import type { MetadataRoute } from "next";
import { loadProperties } from "@/lib/properties";
import { SITE_URL } from "@/lib/site";
import { BEST, GUIDES, HUB } from "@/lib/guides";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { properties } = await loadProperties();
  const now = new Date();
  return [
    // Markdown versions of these pages: ${SITE_URL}/sitemap.md
    { url: `${SITE_URL}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}${HUB.path}`, lastModified: new Date(HUB.updated), changeFrequency: "monthly", priority: 0.9 },
    { url: `${SITE_URL}${BEST.path}`, lastModified: new Date(BEST.updated), changeFrequency: "monthly", priority: 0.9 },
    { url: `${SITE_URL}/faq`, lastModified: new Date("2026-12-17"), changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/guides`, lastModified: new Date(HUB.updated), changeFrequency: "monthly", priority: 0.6 },
    ...GUIDES.map((g) => ({
      url: `${SITE_URL}${g.path}`,
      lastModified: new Date(g.updated),
      changeFrequency: "monthly" as const,
      priority: 0.7,
      images: g.blocks.flatMap((b) => (b.type === "places" ? b.items.flatMap((p) => (p.image ? [`${SITE_URL}${p.image}`] : [])) : [])),
    })),
    ...properties.map((property) => ({
      url: `${SITE_URL}/stay/${property.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.8,
      images: [...new Set([...(property.cardImages || []), ...(property.gallery || [])])]
        .slice(0, 10)
        .map((src) => (src.startsWith("http") ? src : `${SITE_URL}${src}`)),
    })),
  ];
}
