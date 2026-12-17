import { Suspense } from "react";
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
      {/* Own boundary: if the page ever re-draws in the browser, the structured data above is left alone (no duplicates for Google). */}
      <Suspense>
        <GuideView guide={BEST} stays={properties} />
      </Suspense>
    </>
  );
}
