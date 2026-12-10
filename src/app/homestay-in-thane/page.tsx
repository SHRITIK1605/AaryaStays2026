import type { Metadata } from "next";
import { GuideView } from "@/components/GuideView";
import { HUB } from "@/lib/guides";
import { guideJsonLd } from "@/lib/guide-jsonld";
import { loadProperties } from "@/lib/properties";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: { absolute: HUB.metaTitle },
  description: HUB.description,
  alternates: { canonical: HUB.path },
  openGraph: { type: "article", url: HUB.path, title: HUB.metaTitle, description: HUB.description, images: ["/images/stay-2.webp"] },
};

export default async function Page() {
  const { properties } = await loadProperties();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(guideJsonLd(HUB, properties)) }} />
      <GuideView guide={HUB} stays={properties} />
    </>
  );
}
