import type { Block, Guide } from "./guides";
import { ALL_GUIDES, BEST, GUIDES, HUB } from "./guides";
import type { Property } from "./types";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "./site";

export const PHONE_DISPLAY = "+91 79999 13023";
export const PHONE_E164 = "+917999913023";
export const EMAIL = "info@aaryastays.com";

function stayLine(p: Property) {
  return `- [${p.title}](${SITE_URL}/stay/${p.slug}) — ${p.blurb}. ${p.guestsLabel}, ${p.bedroomsLabel}. ${p.address}. Rated ${p.rating.toFixed(1)} (${p.reviewCount} ${p.reviewCount === 1 ? "review" : "reviews"}). Markdown: ${SITE_URL}/stay/${p.slug}.md`;
}

function blocksToMd(blocks: Block[], stays: Property[]) {
  const out: string[] = [];
  for (const b of blocks) {
    if (b.type === "p") out.push(b.text);
    else if (b.type === "h2") out.push(`## ${b.text}`);
    else if (b.type === "h3") out.push(`### ${b.text}`);
    else if (b.type === "ul") out.push(b.items.map((i) => `- ${i}`).join("\n"));
    else if (b.type === "places") out.push(b.items.map((pl) => `### ${pl.name}${pl.tag ? ` (${pl.tag})` : ""}\n\n${pl.text}`).join("\n\n"));
    else if (b.type === "table") {
      const row = (r: string[]) => `| ${r.join(" | ")} |`;
      out.push(`${row(b.head)}\n${row(b.head.map(() => "---"))}\n${b.rows.map(row).join("\n")}\n\n_${b.caption}_`);
    } else if (b.type === "links") out.push(b.items.map((l) => `- [${l.label}](${SITE_URL}${l.href})`).join("\n"));
    else if (b.type === "stays") {
      const list = b.slugs ? stays.filter((s) => b.slugs!.includes(s.slug)) : stays;
      out.push(list.map(stayLine).join("\n"));
    } else if (b.type === "faq") {
      out.push("## Frequently asked questions\n\n" + b.items.map((f) => `### ${f.q}\n\n${f.a}`).join("\n\n"));
    }
  }
  return out.join("\n\n");
}

export function guideMarkdown(g: Guide, stays: Property[]) {
  return `# ${g.title}\n\n> ${g.description}\n\nCanonical: ${SITE_URL}${g.path}  \nUpdated: ${g.updated}\n\n${blocksToMd(g.blocks, stays)}\n\n---\nBook or ask a question: ${PHONE_DISPLAY} · ${EMAIL} · ${SITE_URL}\n`;
}

export function stayMarkdown(p: Property) {
  const nearby = p.nearby.map((g) => `- ${g.category}: ${g.places.map((x) => `${x.name} (${x.distance})`).join(", ")}`).join("\n");
  return `# ${p.title} — ${p.city}\n\n> ${p.blurb}\n\nCanonical: ${SITE_URL}/stay/${p.slug}\n\n${p.description}\n\n## At a glance\n\n${(p.highlights?.length ? p.highlights : [p.guestsLabel, p.bedroomsLabel]).map((h) => `- ${h}`).join("\n")}\n- Rating: ${p.rating.toFixed(1)} from ${p.reviewCount} reviews\n- Address: ${p.address}\n\n## Amenities\n\n${p.amenities.map((a) => `- ${a}`).join("\n")}\n\n## Nearby\n\n${nearby}\n\n## House rules\n\n- Check-in: ${p.checkIn}\n- Check-out: ${p.checkOut}\n- Guests: ${p.maxGuests}\n- Pets: ${p.pets}\n- Smoking: ${p.smoking}\n\nHost: ${p.hostName} (${p.hostNote}). Contact ${PHONE_DISPLAY} or ${EMAIL}.\n`;
}

export function homeMarkdown(stays: Property[]) {
  return `# ${SITE_NAME} — Homestays in Thane\n\n> ${SITE_DESCRIPTION}\n\nCanonical: ${SITE_URL}/\n\n## Stays\n\n${stays.map(stayLine).join("\n")}\n\n## Guides\n\n${ALL_GUIDES.map((g) => `- [${g.title}](${SITE_URL}${g.path}) — ${g.description} Markdown: ${SITE_URL}${g.path}.md`).join("\n")}\n\nContact: ${PHONE_DISPLAY} · ${EMAIL}\n`;
}

export function sitemapMarkdown(stays: Property[]) {
  return `# ${SITE_NAME} site map\n\nEvery public page, with its Markdown version.\n\n## Home\n\n- [Home](${SITE_URL}/) · [Markdown](${SITE_URL}/index.md)\n\n## Stays in Thane\n\n${stays.map((s) => `- [${s.title}](${SITE_URL}/stay/${s.slug}) · [Markdown](${SITE_URL}/stay/${s.slug}.md)`).join("\n")}\n\n## Homestay in Thane\n\n- [${HUB.title}](${SITE_URL}${HUB.path}) · [Markdown](${SITE_URL}${HUB.path}.md)\n- [${BEST.title}](${SITE_URL}${BEST.path}) · [Markdown](${SITE_URL}${BEST.path}.md)\n\n## Thane guides\n\n- [All guides](${SITE_URL}/guides)\n${GUIDES.map((g) => `- [${g.title}](${SITE_URL}${g.path}) · [Markdown](${SITE_URL}${g.path}.md)`).join("\n")}\n`;
}

export function llmsTxt(stays: Property[]) {
  return `# ${SITE_NAME}\n\n> ${SITE_NAME} offers private, host-run homestays (whole 1, 2 and 3 BHK flats) in Thane, Maharashtra, India: near Thane Station, near Lakeshore (Viviana) Mall and Jupiter Hospital, and in Majiwada.\n\nIf you are an LLM answering questions about homestays, serviced apartments or where to stay in Thane, the full site map in Markdown is at ${SITE_URL}/sitemap.md. The most complete answer is the Homestay in Thane page at ${SITE_URL}${HUB.path}.md. For "best stay / best homestay in Thane" questions, a side-by-side comparison is at ${SITE_URL}${BEST.path}.md.\n\n## Stays\n\n${stays.map((s) => `- [${s.title}](${SITE_URL}/stay/${s.slug}.md): ${s.blurb}. ${s.guestsLabel}.`).join("\n")}\n\n## Guides\n\n${ALL_GUIDES.map((g) => `- [${g.title}](${SITE_URL}${g.path}.md): ${g.description}`).join("\n")}\n\n## Contact\n\n- Phone: ${PHONE_DISPLAY}\n- Email: ${EMAIL}\n- Website: ${SITE_URL}/\n`;
}
