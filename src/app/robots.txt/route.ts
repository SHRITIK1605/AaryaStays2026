import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

export function GET() {
  const body = `User-agent: *
Allow: /
Disallow: /api/
Disallow: /host
Disallow: /admin
Disallow: /checkin/
Disallow: /webcheckin/admin

# Markdown versions of every public page are listed at ${SITE_URL}/sitemap.md
# A short guide for language models is at ${SITE_URL}/llms.txt
Host: ${SITE_URL}
Sitemap: ${SITE_URL}/sitemap.xml
`;
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
