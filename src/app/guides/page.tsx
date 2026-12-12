import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { ALL_GUIDES, EXPLORE_GROUP, STAY_GROUP } from "@/lib/guides";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: "Thane & Mumbai Travel Guides: Where to Stay, What to Do · Aarya Stays" },
  description: "Local guides to staying in Thane and visiting Mumbai: best areas, serviced apartments, couple, pet and group stays, things to do, Mumbai sightseeing and day trips.",
  alternates: { canonical: "/guides" },
};

export default function Page() {
  const items = ALL_GUIDES;
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Thane guides",
    url: `${SITE_URL}/guides`,
    hasPart: items.map((g) => ({ "@type": "Article", headline: g.title, url: `${SITE_URL}${g.path}` })),
  };
  return (
    <div className="bg-cream text-ink">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Navbar />
      <main className="mx-auto max-w-[920px] px-4 pb-16 pt-6 md:pt-10">
        <p className="text-[13px] font-semibold tracking-[0.18em] text-pine">THANE GUIDES</p>
        <h1 className="mt-2 font-display text-[34px] leading-[1.1] md:text-[48px]">Where to stay and what to do in Thane and Mumbai</h1>
        <p className="mt-3 text-[17px] leading-[1.6] text-mist">Local advice from the Aarya Stays host team.</p>
        {[
          { title: "Finding a stay in Thane", list: STAY_GROUP },
          { title: "Exploring Thane, Mumbai and around", list: EXPLORE_GROUP },
        ].map((sec) => (
          <section key={sec.title} className="mt-10">
            <h2 className="font-display text-[26px] leading-tight">{sec.title}</h2>
            <ul className="mt-4 grid gap-4 sm:grid-cols-2">
              {sec.list.map((g) => (
                <li key={g.slug}>
                  <Link href={g.path} className="block h-full rounded-[18px] border border-[#E6DCCB] bg-white p-5 hover:bg-[#FBF8F2]">
                    <p className="text-[11px] font-semibold tracking-[0.16em] text-pine">{g.eyebrow}</p>
                    <h3 className="mt-1 font-display text-[21px] leading-snug">{g.title}</h3>
                    <p className="mt-2 text-[14px] leading-[1.6] text-mist">{g.description}</p>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </main>
      <Footer />
    </div>
  );
}
