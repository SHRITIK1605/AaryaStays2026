import Link from "next/link";
import type { Block, Guide } from "@/lib/guides";
import { ALL_GUIDES } from "@/lib/guides";
import type { Property } from "@/lib/types";
import { PHOTO_CREDITS } from "@/lib/photo-credits";
import { Footer } from "./Footer";
import { Navbar } from "./Navbar";
import { Photo } from "./Photo";

function StayCards({ stays }: { stays: Property[] }) {
  return (
    <div className="my-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {stays.map((s) => (
        <Link key={s.slug} href={`/stay/${s.slug}`} className="group overflow-hidden rounded-[18px] border border-[#E6DCCB] bg-white">
          <div className="relative h-[170px]">
            <Photo src={s.cardImages[0] || s.gallery[0]} alt={`${s.title}, homestay in ${s.city}`} fill sizes="(min-width: 1024px) 380px, 100vw" className="object-cover" />
          </div>
          <div className="p-4">
            <p className="flex items-center justify-between gap-2 font-display text-[19px] text-ink">
              <span>{s.title}</span>
              <span className="text-[14px] font-sans font-semibold">★ {s.rating.toFixed(1)}</span>
            </p>
            <p className="mt-1 text-[13px] leading-snug text-mist">{s.blurb}</p>
            <p className="mt-2 text-[12px] font-medium text-pine">{s.guestsLabel} · {s.bedroomsLabel}</p>
          </div>
        </Link>
      ))}
    </div>
  );
}

function Blocks({ blocks, stays }: { blocks: Block[]; stays: Property[] }) {
  return (
    <>
      {blocks.map((b, i) => {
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
        if (b.type === "stays") return <StayCards key={i} stays={b.slugs ? stays.filter((s) => b.slugs!.includes(s.slug)) : stays} />;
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

export function GuideView({ guide, stays }: { guide: Guide; stays: Property[] }) {
  const more = ALL_GUIDES.filter((g) => g.slug !== guide.slug);
  return (
    <div className="bg-cream text-ink">
      <Navbar />
      <main className="mx-auto max-w-[920px] px-4 pb-16 pt-6 md:pt-10">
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
        <p className="mt-6 text-[13px] font-semibold tracking-[0.18em] text-pine">{guide.eyebrow}</p>
        <h1 className="mt-2 font-display text-[34px] leading-[1.1] text-ink md:text-[48px]">{guide.title}</h1>
        <p className="mt-3 text-[17px] leading-[1.6] text-mist">{guide.description}</p>
        <p className="mt-2 text-[12px] text-mist">Updated <time dateTime={guide.updated}>{new Date(guide.updated).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</time> by Rohit Arya, host at Aarya Stays</p>
        <Blocks blocks={guide.blocks} stays={stays} />
        <section className="mt-14 border-t border-[#E6DCCB] pt-8">
          <h2 className="font-display text-[22px] text-ink">More about staying in Thane</h2>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {more.map((g) => (
              <li key={g.slug}><Link href={g.path} className="text-[15px] text-pine underline-offset-2 hover:underline">{g.title}</Link></li>
            ))}
          </ul>
        </section>
      </main>
      <Footer />
    </div>
  );
}
