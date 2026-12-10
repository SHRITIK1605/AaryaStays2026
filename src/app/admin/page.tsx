import type { Metadata } from "next";
import { AdminDashboard } from "@/components/AdminDashboard";
import { AdminLogin } from "@/components/AdminLogin";
import { loadProperties } from "@/lib/properties";
import { writesConfigured } from "@/lib/properties-admin";
import { isWebcheckinAdmin } from "@/lib/webcheckin/auth";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminPage() {
  if (!(await isWebcheckinAdmin())) return <AdminLogin />;
  const { properties } = await loadProperties();
  return <AdminDashboard initialProperties={properties} writesReady={writesConfigured()} />;
}
