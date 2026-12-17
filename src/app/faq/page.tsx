import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { GuideNavbar } from "@/components/GuideNavbar";
import { FAQ } from "@/lib/faq";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "FAQ: Homestays in Thane, Prices, Check-in, Parking & Pets",
  description: "Answers to common questions about Aarya Stays homestays in Thane: price, check-in and check-out times, parking, couples, pets, cancellation and booking.",
  alternates: { canonical: "/faq" },
};

export default function Page() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${SITE_URL}/faq#faq`,
    url: `${SITE_URL}/faq`,
    mainEntity: FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="bg-cream text-ink">
        <GuideNavbar />
        <main className="mx-auto max-w-[820px] px-4 pb-16 pt-6">
          <nav aria-label="Breadcrumb" className="text-[13px] text-mist">
            <Link href="/" className="hover:text-pine">Home</Link>
            <span className="mx-1.5">/</span>
            <span className="text-ink">FAQ</span>
          </nav>
          <h1 className="mt-3 font-display text-[28px] leading-tight md:text-[40px]">Frequently asked questions</h1>
          <p className="mt-2 text-[15px] text-mist">
            Everything guests usually ask before booking a <Link href="/homestay-in-thane" className="text-pine underline underline-offset-2">homestay in Thane</Link> with us.
          </p>
          <div className="mt-6 divide-y divide-[#E6DCCB] rounded-[18px] border border-[#E6DCCB] bg-white">
            {FAQ.map((f) => (
              <section key={f.q} className="p-4 md:p-5">
                <h2 className="text-[16px] font-semibold text-ink">{f.q}</h2>
                <p className="mt-1.5 text-[15px] leading-[1.7] text-[#4a4a4a]">{f.a}</p>
              </section>
            ))}
          </div>
        </main>
        <Footer />
      </div>
    </>
  );
}
