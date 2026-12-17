import { Suspense } from "react";
import { HomePage } from "@/components/HomePage";
import { loadProperties } from "@/lib/properties";
import { HOME_FAQ } from "@/lib/home-faq";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";

// Re-render hourly so monthly booking counts and stay data stay fresh.
export const revalidate = 3600;

export default async function Page() {
  const { properties } = await loadProperties();
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": ["Organization", "LodgingBusiness"],
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        logo: `${SITE_URL}/apple-icon.png`,
        image: `${SITE_URL}/images/stay-2.webp`,
        description: SITE_DESCRIPTION,
        telephone: "+917999913023",
        email: "info@aaryastays.com",
        priceRange: "₹₹",
        address: { "@type": "PostalAddress", addressLocality: "Thane", addressRegion: "Maharashtra", addressCountry: "IN" },
        areaServed: { "@type": "City", name: "Thane" },
        checkinTime: "12:00",
        checkoutTime: "10:00",
        sameAs: ["https://www.airbnb.co.in/users/show/539096208"],
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: SITE_NAME,
        url: SITE_URL,
        description: SITE_DESCRIPTION,
        publisher: { "@id": `${SITE_URL}/#organization` },
        inLanguage: "en-IN",
      },
      {
        "@type": "ItemList",
        name: "Stays in Thane",
        itemListElement: properties.map((property, index) => ({
          "@type": "ListItem",
          position: index + 1,
          url: `${SITE_URL}/stay/${property.slug}`,
          name: property.title,
        })),
      },
      {
        "@type": "FAQPage",
        "@id": `${SITE_URL}/#faq`,
        mainEntity: HOME_FAQ.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
      },
    ],
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      {/* Own boundary: if the page ever re-draws in the browser, the structured data above is left alone (no duplicates for Google). */}
      <Suspense>
        <HomePage initialProperties={properties} />
      </Suspense>
    </>
  );
}
