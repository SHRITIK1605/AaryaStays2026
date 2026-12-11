import type { Metadata } from "next";
import { GuideView } from "@/components/GuideView";
import { BEST } from "@/lib/guides";
import { guideJsonLd } from "@/lib/guide-jsonld";
import { loadProperties } from "@/lib/properties";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: { absolute: BEST.metaTitle },
  description: BEST.description,
  alternates: { canonical: BEST.path },
  openGraph: { type: "article", url: BEST.path, title: BEST.metaTitle, description: BEST.description, images: ["/images/stay-2.webp"] },
};

export default async function Page() {
  const { properties } = await loadProperties();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(guideJsonLd(BEST, properties)) }} />
      <GuideView guide={BEST} stays={properties} />
    </>
  );
}
