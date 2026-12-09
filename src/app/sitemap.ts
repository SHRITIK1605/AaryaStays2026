import type { MetadataRoute } from "next";
import { loadProperties } from "@/lib/properties";
import { SITE_URL } from "@/lib/site";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { properties } = await loadProperties();
  const now = new Date();
  return [
    { url: SITE_URL, lastModified: now, changeFrequency: "weekly", priority: 1 },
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
