import type { Metadata } from "next";
import { GuestPortal } from "@/components/builder/GuestPortal";

export const metadata: Metadata = {
  title: "Guest check-in",
  description: "Complete your stay check-in.",
  robots: { index: false, follow: false },
};

export default async function CheckInPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ b?: string; k?: string; resume?: string }>;
}) {
  const { slug } = await params;
  const query = await searchParams;
  return <GuestPortal slug={slug} booking={query.b || ""} accessKey={query.k || ""} resume={query.resume || ""} />;
}
