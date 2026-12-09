import type { Metadata } from "next";
import { AdminDashboard } from "@/components/AdminDashboard";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };
import { loadProperties } from "@/lib/properties";

export default async function AdminPage() {
  const { properties, setupRequired } = await loadProperties();
  return <AdminDashboard initialProperties={properties} setupRequired={setupRequired} />;
}
