import { Suspense } from "react";
import type { Metadata } from "next";
import { AdminConsole } from "@/components/webcheckin/AdminConsole";
import { isWebcheckinAdmin } from "@/lib/webcheckin/auth";

export const metadata: Metadata = {
  title: { absolute: "Web check-in records · Aarya Stays" },
  description: "Review guest check-in submissions.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function WebcheckinAdminPage() {
  const authed = await isWebcheckinAdmin();
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F7F5F1]" />}>
      <AdminConsole initialAuthed={authed} />
    </Suspense>
  );
}
