import { orderedStays, type Guide } from "./guides";
import type { Property } from "./types";
import { SITE_NAME, SITE_URL } from "./site";

export function absUrl(src: string) {
  return /^https?:/.test(src) ? src : `${SITE_URL}${src}`;
}

export function guideJsonLd(g: Guide, stays: Property[]) {
  const url = `${SITE_URL}${g.path}`;
  const crumbs = [{ name: "Home", url: `${SITE_URL}/` }];
  if (g.path.startsWith("/guides/")) crumbs.push({ name: "Thane guides", url: `${SITE_URL}/guides` });
  crumbs.push({ name: g.title, url });
  const faq = g.blocks.flatMap((b) => (b.type === "faq" ? b.items : []));
  const places = g.blocks.flatMap((b) => (b.type === "places" ? b.items : []));
  // Every guide page now opens with the full stay list, in this order.
  const uniq = orderedStays(g, stays);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": `${url}#article`,
        headline: g.title,
        description: g.description,
        url,
        mainEntityOfPage: url,
        dateModified: g.updated,
        datePublished: g.updated,
        inLanguage: "en-IN",
        author: { "@type": "Person", name: "Rohit Arya" },
        publisher: { "@id": `${SITE_URL}/#organization` },
        about: { "@type": "City", name: "Thane", containedInPlace: { "@type": "State", name: "Maharashtra" } },
        image: uniq.length ? absUrl(uniq[0].homePhotos?.[0] || uniq[0].cardImages[0] || uniq[0].gallery[0]) : undefined,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: crumbs.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: c.url })),
      },
      ...(uniq.length
        ? [{
            "@type": "ItemList",
            "@id": `${url}#stays`,
            name: `${SITE_NAME} stays in Thane`,
            numberOfItems: uniq.length,
            itemListOrder: "https://schema.org/ItemListUnordered",
            itemListElement: uniq.map((s, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE_URL}/stay/${s.slug}`, name: s.title })),
          }]
        : []),
      ...(places.length
        ? [{
            "@type": "ItemList",
            name: g.title,
            itemListElement: places.map((p, i) => ({
              "@type": "ListItem",
              position: i + 1,
              item: { "@type": "TouristAttraction", name: p.name, description: p.text, image: p.image ? `${SITE_URL}${p.image}` : undefined },
            })),
          }]
        : []),
      ...(faq.length
        ? [{
            "@type": "FAQPage",
            mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
          }]
        : []),
    ],
  };
}
