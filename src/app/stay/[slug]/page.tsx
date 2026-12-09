import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PropertyView } from "@/components/PropertyView";
import { loadProperties } from "@/lib/properties";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import type { Property } from "@/lib/types";

export const revalidate = 3600;

async function findStay(slug: string): Promise<Property | undefined> {
  const { properties } = await loadProperties();
  return properties.find((item) => item.slug === slug);
}

function absolute(src: string) {
  return src.startsWith("http") ? src : `${SITE_URL}${src}`;
}

function summary(stay: Property) {
  const text = stay.description || stay.blurb;
  return text.length > 158 ? `${text.slice(0, 155).replace(/\s+\S*$/, "")}…` : text;
}

export async function generateStaticParams() {
  const { properties } = await loadProperties();
  return properties.map((property) => ({ slug: property.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const stay = await findStay(slug);
  if (!stay) return { title: "Stay not found", robots: { index: false } };
  const title = `${stay.title} in ${stay.city} · ${stay.bedroomsLabel}, ${stay.maxGuests.replace(/^Up to /i, "up to ")}`;
  const description = summary(stay);
  const images = [...new Set([...(stay.cardImages || []), ...(stay.gallery || [])])].slice(0, 4).map((src) => ({
    url: absolute(src),
    alt: `${stay.title} in ${stay.city}`,
  }));
  return {
    title,
    description,
    alternates: { canonical: `/stay/${stay.slug}` },
    openGraph: {
      type: "website",
      url: `/stay/${stay.slug}`,
      siteName: SITE_NAME,
      title: `${stay.title} · ${SITE_NAME}`,
      description,
      images,
      locale: "en_IN",
    },
    twitter: { card: "summary_large_image", title: `${stay.title} · ${SITE_NAME}`, description, images: images.map((image) => image.url) },
  };
}

export default async function StayPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ checkin?: string; checkout?: string; guests?: string }>;
}) {
  const { slug } = await params;
  const query = await searchParams;
  const property = await findStay(slug);
  if (!property) notFound();
  const photos = [...new Set([...(property.cardImages || []), ...(property.gallery || [])])];
  const guests = Number(property.maxGuests.match(/\d+/)?.[0]) || undefined;
  const bedrooms = Number(property.bedroomsLabel.match(/\d+/)?.[0]) || undefined;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "VacationRental",
        "@id": `${SITE_URL}/stay/${property.slug}#rental`,
        name: property.title,
        description: property.description,
        url: `${SITE_URL}/stay/${property.slug}`,
        image: photos.slice(0, 8).map(absolute),
        address: {
          "@type": "PostalAddress",
          streetAddress: property.address,
          addressLocality: property.city,
          addressRegion: "Maharashtra",
          addressCountry: "IN",
        },
        geo: { "@type": "GeoCoordinates", latitude: property.lat, longitude: property.lng },
        checkinTime: property.checkIn,
        checkoutTime: property.checkOut,
        containsPlace: {
          "@type": "Accommodation",
          additionalType: "EntirePlace",
          ...(guests ? { occupancy: { "@type": "QuantitativeValue", value: guests } } : {}),
          ...(bedrooms ? { numberOfBedrooms: bedrooms } : {}),
          amenityFeature: property.amenities.map((name) => ({ "@type": "LocationFeatureSpecification", name, value: true })),
        },
        brand: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Stays", item: `${SITE_URL}/#stays` },
          { "@type": "ListItem", position: 2, name: property.title, item: `${SITE_URL}/stay/${property.slug}` },
        ],
      },
    ],
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <PropertyView property={property} checkIn={query.checkin} checkOut={query.checkout} guests={query.guests} />
    </>
  );
}
