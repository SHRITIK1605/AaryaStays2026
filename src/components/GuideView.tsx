import Link from "next/link";
import type { Block, Guide } from "@/lib/guides";
import { ALL_GUIDES, featuredSlugs, orderedStays } from "@/lib/guides";
import type { Property } from "@/lib/types";
import { PHOTO_CREDITS } from "@/lib/photo-credits";
import { Footer } from "./Footer";
import { Photo } from "./Photo";
import { GuideNavbar } from "./GuideNavbar";
import { BackToStaysBar, StayListing, StayMiniCards } from "./StayListing";
import { NearStayCard } from "./GuideStayCard";

/** Index of the h2 closest to the middle of a long guide (4+ sections), where the "Where to stay near here" card goes. */
function middleH2(blocks: Block[]) {
  const h2s = blocks.flatMap((b, i) => (b.type === "h2" ? [i] : []));
  if (h2s.length < 4) return -1;
  return h2s[Math.floor(h2s.length / 2)];
}

function Blocks({ blocks, stays, listName, nearStay }: { blocks: Block[]; stays: Property[]; listName: string; nearStay?: Property }) {
  const middle = nearStay ? middleH2(blocks) : -1;
  return (
    <>
      {blocks.map((b, i) => {
        if (i === middle && nearStay)
          return (
            <div key={i}>
              <NearStayCard stay={nearStay} listName={listName} />
              <h2 className="mt-10 font-display text-[26px] leading-tight text-ink md:text-[30px]">{(b as { text: string }).text}</h2>
            </div>
          );
        if (b.type === "staylink") {
          const stay = stays.find((s) => s.slug === b.slug);
          if (!stay) return null;
          return (
            <p key={i} className="mt-4">
              <Link href={`/stay/${stay.slug}`} className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF2EE] px-3.5 py-2 text-[14px] font-medium text-pine hover:bg-[#DCEBE3]">
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden><path d="M2.5 13.5h11M3.4 13.5V6.2L8 3.2l4.6 3v7.3" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" /></svg>
                {b.text} ›
              </Link>
            </p>
          );
        }
        if (b.type === "p") return <p key={i} className="mt-4 text-[16px] leading-[1.75] text-[#3b3b3b]">{b.text}</p>;
        if (b.type === "h2") return <h2 key={i} className="mt-10 font-display text-[26px] leading-tight text-ink md:text-[30px]">{b.text}</h2>;
        if (b.type === "h3") return <h3 key={i} className="mt-6 font-display text-[20px] text-ink">{b.text}</h3>;
        if (b.type === "ul")
          return (
            <ul key={i} className="mt-4 list-disc space-y-2 pl-5 text-[16px] leading-[1.7] text-[#3b3b3b] marker:text-pine">
              {b.items.map((item) => <li key={item}>{item}</li>)}
            </ul>
          );
        if (b.type === "links")
          return (
            <ul key={i} className="mt-4 grid gap-2 sm:grid-cols-2">
              {b.items.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="block rounded-[12px] border border-[#E6DCCB] bg-[#FBF8F2] px-4 py-3 text-[15px] font-medium text-pine hover:bg-[#F4EEE3]">{l.label} →</Link>
                </li>
              ))}
            </ul>
          );
        if (b.type === "places")
          return (
            <div key={i} className="mt-5 grid gap-5 sm:grid-cols-2">
              {b.items.map((pl) => {
                const credit = pl.image ? PHOTO_CREDITS[pl.image] : undefined;
                return (
                  <article key={pl.name} className="overflow-hidden rounded-[18px] border border-[#E6DCCB] bg-white">
                    {pl.image && <figure>
                      <div className="relative h-[200px]">
                        <Photo src={pl.image} alt={pl.name} fill sizes="(min-width: 640px) 440px, 100vw" className="object-cover" />
                      </div>
                      {credit && (
                        <figcaption className="px-4 pt-2 text-[10.5px] leading-tight text-mist">
                          Photo: <a href={credit.source} rel="nofollow noopener" target="_blank" className="underline">{credit.author}</a>, {credit.license}
                        </figcaption>
                      )}
                    </figure>}
                    <div className={pl.image ? "p-4 pt-2" : "p-4"}>
                      {pl.tag && <p className="text-[11px] font-semibold tracking-[0.14em] text-pine">{pl.tag.toUpperCase()}</p>}
                      <h3 className="mt-1 font-display text-[20px] leading-snug text-ink">{pl.name}</h3>
                      <p className="mt-1.5 text-[15px] leading-[1.65] text-[#3b3b3b]">{pl.text}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          );
        if (b.type === "table")
          return (
            <div key={i} className="mt-5 overflow-x-auto rounded-[16px] border border-[#E6DCCB] bg-white">
              <table className="w-full min-w-[640px] border-collapse text-left text-[14px] leading-snug">
                <caption className="px-4 pt-3 text-left text-[12px] text-mist">{b.caption}</caption>
                <thead>
                  <tr className="border-b border-[#E6DCCB]">
                    {b.head.map((h, j) => <th key={j} scope="col" className="px-4 py-3 font-display text-[16px] font-normal text-ink">{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {b.rows.map((r) => (
                    <tr key={r[0]} className="border-b border-[#F0E8DA] last:border-0">
                      <th scope="row" className="whitespace-nowrap bg-[#FBF8F2] px-4 py-2.5 font-semibold text-ink">{r[0]}</th>
                      {r.slice(1).map((c, j) => <td key={j} className="px-4 py-2.5 text-[#3b3b3b]">{c}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        if (b.type === "stays") return <StayMiniCards key={i} listName={listName} stays={b.slugs ? stays.filter((s) => b.slugs!.includes(s.slug)) : stays} />;
        if (b.type === "faq")
          return (
            <section key={i} className="mt-10">
              <h2 className="font-display text-[26px] leading-tight text-ink md:text-[30px]">Frequently asked questions</h2>
              <div className="mt-4 divide-y divide-[#E6DCCB] rounded-[16px] border border-[#E6DCCB] bg-white">
                {b.items.map((f) => (
                  <div key={f.q} className="p-4 md:p-5">
                    <h3 className="text-[16px] font-semibold text-ink">{f.q}</h3>
                    <p className="mt-1.5 text-[15px] leading-[1.7] text-[#4a4a4a]">{f.a}</p>
                  </div>
                ))}
              </div>
            </section>
          );
        return null;
      })}
    </>
  );
}

/** Heading over the stay list, worded for each page's search. */
const LIST_HEADINGS: Record<string, string> = {
  "homestay-in-thane": "Homestays in Thane",
  "best-homestays-in-thane": "Best homestays in Thane",
  "best-areas-to-stay-in-thane": "Stays in Thane's best areas",
  "homestay-vs-hotel-in-thane": "Homestays in Thane instead of a hotel",
  "stay-near-thane-station": "Stays near Thane Station",
  "stay-near-lakeshore-viviana-mall": "Stays near Lakeshore (Viviana) Mall",
  "group-stay-in-thane": "Group stays in Thane",
  "things-to-do-in-thane": "Stays close to things to do in Thane",
  "serviced-apartment-in-thane": "Serviced apartments in Thane",
  "stay-in-thane-for-mumbai-trip": "Stays in Thane for your Mumbai trip",
  "couple-friendly-stay-in-thane": "Couple-friendly stays in Thane",
  "pet-friendly-stay-in-thane": "Pet-friendly stays in Thane",
  "staycation-in-thane": "Staycation homes in Thane",
  "mumbai-sightseeing-from-thane": "Stays in Thane for Mumbai sightseeing",
  "day-trips-from-thane": "Stays in Thane for day trips",
};

function TrustIcon({ d }: { d: string }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden className="shrink-0">
      <path d={d} stroke="#2E6A5F" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function GuideView({ guide, stays }: { guide: Guide; stays: Property[] }) {
  const more = ALL_GUIDES.filter((g) => g.slug !== guide.slug);
  const listName = `guide_${guide.slug}`;
  const ordered = orderedStays(guide, stays);
  const ratings = ordered.map((s) => s.rating);
  const low = ratings.length ? Math.min(...ratings).toFixed(1) : "";
  const high = ratings.length ? Math.max(...ratings).toFixed(1) : "";
  const explore = guide.group === "explore";
  const nearStay = stays.find((s) => s.slug === (guide.nearStay ?? featuredSlugs(guide)[0])) ?? ordered[0];
  const updated = new Date(guide.updated).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
  return (
    <div className="bg-cream text-ink">
      <GuideNavbar hideSearch={guide.group === "explore"} />
      <main className="mx-auto max-w-[1120px] px-4 pb-24 pt-4 md:pb-16 md:pt-6">
        <nav aria-label="Breadcrumb" className="text-[13px] text-mist">
          <Link href="/" className="hover:text-pine">Home</Link>
          {guide.path.startsWith("/guides/") && (
            <>
              <span className="mx-1.5">/</span>
              <Link href="/guides" className="hover:text-pine">Thane guides</Link>
            </>
          )}
          <span className="mx-1.5">/</span>
          <span className="text-ink">{guide.title}</span>
        </nav>

        <header className="mt-3 md:mt-4">
          <h1 className="font-display text-[24px] leading-[1.15] text-ink md:text-[40px]">{guide.title}</h1>
          <p className="mt-1.5 line-clamp-2 max-w-[760px] text-[14px] leading-[1.5] text-mist md:mt-2 md:line-clamp-none md:text-[16px] md:leading-[1.55]">{guide.description}</p>
          {!explore && <ul className="-mx-4 mt-3 flex gap-x-4 overflow-x-auto whitespace-nowrap px-4 text-[12.5px] text-ink [scrollbar-width:none] md:mx-0 md:flex-wrap md:gap-x-5 md:gap-y-1.5 md:px-0 md:text-[13px]">
            <li className="flex shrink-0 items-center gap-1.5"><TrustIcon d="M8 1.8 9.9 5.7l4.3.6-3.1 3 .7 4.3L8 11.6l-3.8 2 .7-4.3-3.1-3 4.3-.6L8 1.8Z" />Rated {low === high ? low : `${low}–${high}`} by Airbnb guests</li>
            <li className="flex shrink-0 items-center gap-1.5"><TrustIcon d="m3 8.3 3 3 7-7" />Free cancellation up to 7 days before</li>
            <li className="flex shrink-0 items-center gap-1.5"><TrustIcon d="M2.5 13.5h11M3.4 13.5V6.2L8 3.2l4.6 3v7.3" />Whole private flats, not rooms</li>
            <li className="flex shrink-0 items-center gap-1.5"><TrustIcon d="M8 4.5V8l2.3 1.5M14 8A6 6 0 1 1 2 8a6 6 0 0 1 12 0Z" />Superhost replies within an hour</li>
          </ul>}
        </header>

        {!explore && (
          <div className="mt-4 md:mt-6">
            <StayListing stays={ordered} featured={featuredSlugs(guide)} heading={LIST_HEADINGS[guide.slug] ?? "Homestays in Thane"} listName={listName} />
          </div>
        )}

        <article className={explore ? "mx-auto mt-4 max-w-[820px] md:mt-6" : "mx-auto mt-12 max-w-[820px] border-t border-[#E6DCCB] pt-8 md:mt-14"}>
          <p className="text-[13px] font-semibold tracking-[0.18em] text-pine">{guide.eyebrow} · GUIDE</p>
          <p className="mt-2 text-[12px] text-mist">Updated <time dateTime={guide.updated}>{updated}</time> by Rohit Arya, host at Aarya Stays</p>
          <Blocks blocks={guide.blocks} stays={stays} listName={listName} nearStay={nearStay} />
          <aside className="mt-12 rounded-[20px] bg-footer px-5 py-6 text-white md:flex md:items-center md:justify-between md:gap-6 md:px-8">
            <div>
              <p className="font-display text-[22px] leading-tight md:text-[26px]">Found the right stay?</p>
              <p className="mt-1 text-[14px] text-white/80">
                {guide.slug === "homestay-in-thane" ? "Check dates and book a whole flat in Thane." : <>Looking for a <Link href="/homestay-in-thane" className="font-semibold text-white underline underline-offset-2">homestay in Thane</Link>? Book a whole flat.</>} Free cancellation up to 7 days before check-in.
              </p>
            </div>
            <a href="#stays" className="mt-4 inline-flex shrink-0 items-center rounded-[12px] bg-white px-5 py-3 text-[15px] font-semibold text-footer md:mt-0">See the stays ›</a>
          </aside>
        </article>

        {explore && (
          <div className="mt-12 border-t border-[#E6DCCB] pt-8 md:mt-14">
            <StayListing stays={ordered} featured={featuredSlugs(guide)} heading={LIST_HEADINGS[guide.slug] ?? "Homestays in Thane"} listName={listName} />
          </div>
        )}

        <section className="mx-auto mt-14 max-w-[820px] border-t border-[#E6DCCB] pt-8">
          <h2 className="font-display text-[22px] text-ink">More about staying in Thane</h2>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {more.map((g) => (
              <li key={g.slug}><Link href={g.path} className="text-[15px] text-pine underline-offset-2 hover:underline">{g.title}</Link></li>
            ))}
          </ul>
        </section>
      </main>
      <BackToStaysBar count={ordered.length} listName={listName} />
      <Footer />
    </div>
  );
}
