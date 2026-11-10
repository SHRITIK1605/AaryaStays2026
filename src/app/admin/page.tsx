import { AdminDashboard } from "@/components/AdminDashboard";
import { loadProperties } from "@/lib/properties";

export default async function AdminPage() {
  const { properties, setupRequired } = await loadProperties();
  return <AdminDashboard initialProperties={properties} setupRequired={setupRequired} />;
}
