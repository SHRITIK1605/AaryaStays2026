import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { BEST, GUIDES, HUB } from "@/lib/guides";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: { absolute: "Thane Travel Guides: Where to Stay, What to Do · Aarya Stays" },
  description: "Local guides to staying in Thane: the best areas, homestay vs hotel, stays near Thane Station and Lakeshore Mall, group stays and things to do.",
  alternates: { canonical: "/guides" },
};

export default function Page() {
  const items = [HUB, BEST, ...GUIDES];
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
        <h1 className="mt-2 font-display text-[34px] leading-[1.1] md:text-[48px]">Where to stay and what to do in Thane</h1>
        <p className="mt-3 text-[17px] leading-[1.6] text-mist">Local advice from the Aarya Stays host team.</p>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2">
          {items.map((g) => (
            <li key={g.slug}>
              <Link href={g.path} className="block h-full rounded-[18px] border border-[#E6DCCB] bg-white p-5 hover:bg-[#FBF8F2]">
                <p className="text-[11px] font-semibold tracking-[0.16em] text-pine">{g.eyebrow}</p>
                <h2 className="mt-1 font-display text-[21px] leading-snug">{g.title}</h2>
                <p className="mt-2 text-[14px] leading-[1.6] text-mist">{g.description}</p>
              </Link>
            </li>
          ))}
        </ul>
      </main>
      <Footer />
    </div>
  );
}
