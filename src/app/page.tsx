import { HomePage } from "@/components/HomePage";
import { loadProperties } from "@/lib/properties";

export default async function Page() {
  const { properties, setupRequired } = await loadProperties();
  return <HomePage initialProperties={properties} setupRequired={setupRequired} />;
}
