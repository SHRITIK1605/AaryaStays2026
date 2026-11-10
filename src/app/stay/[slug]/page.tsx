import { notFound } from "next/navigation";
import { PropertyView } from "@/components/PropertyView";
import { loadProperties } from "@/lib/properties";

export default async function StayPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ checkin?: string; checkout?: string; guests?: string }>;
}) {
  const { slug } = await params;
  const query = await searchParams;
  const { properties } = await loadProperties();
  const property = properties.find((item) => item.slug === slug);
  if (!property) notFound();
  return (
    <PropertyView
      property={property}
      checkIn={query.checkin}
      checkOut={query.checkout}
      guests={query.guests}
    />
  );
}
