import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GuideView } from "@/components/GuideView";
import { GUIDES, guideBySlug } from "@/lib/guides";
import { guideJsonLd } from "@/lib/guide-jsonld";
import { loadProperties } from "@/lib/properties";

export const revalidate = 3600;

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const g = guideBySlug(slug);
  if (!g) return {};
  return {
    title: { absolute: `${g.metaTitle} · Aarya Stays` },
    description: g.description,
    alternates: { canonical: g.path },
    openGraph: { type: "article", url: g.path, title: g.metaTitle, description: g.description },
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const g = guideBySlug(slug);
  if (!g) notFound();
  const { properties } = await loadProperties();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(guideJsonLd(g, properties)) }} />
      <GuideView guide={g} stays={properties} />
    </>
  );
}
