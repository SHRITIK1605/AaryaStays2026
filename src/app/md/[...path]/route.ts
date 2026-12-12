import { loadProperties } from "@/lib/properties";
import { BEST, GUIDES, HUB } from "@/lib/guides";
import { guideMarkdown, homeMarkdown, sitemapMarkdown, stayMarkdown } from "@/lib/site-md";

export const revalidate = 3600;

// Serves the Markdown mirrors. Public URLs (/index.md, /sitemap.md, /stay/x.md,
// /guides/x.md, /homestay-in-thane.md) are rewritten here in next.config.ts.
export async function GET(_req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const key = path.join("/");
  const { properties } = await loadProperties();
  let body: string | null = null;
  if (key === "index") body = homeMarkdown(properties);
  else if (key === "sitemap") body = sitemapMarkdown(properties);
  else if (key === HUB.slug) body = guideMarkdown(HUB, properties);
  else if (key === BEST.slug) body = guideMarkdown(BEST, properties);
  else if (path[0] === "guides" && path.length === 2) {
    const g = GUIDES.find((x) => x.slug === path[1]);
    if (g) body = guideMarkdown(g, properties);
  } else if (path[0] === "stay" && path.length === 2) {
    const p = properties.find((x) => x.slug === path[1]);
    if (p) body = stayMarkdown(p);
  }
  if (!body) return new Response("Not found\n", { status: 404, headers: { "content-type": "text/plain; charset=utf-8" } });
  return new Response(body, {
    headers: {
      "content-type": "text/markdown; charset=utf-8",
      "cache-control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400",
      "x-robots-tag": "noindex",
    },
  });
}
