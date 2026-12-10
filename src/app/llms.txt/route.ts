import { loadProperties } from "@/lib/properties";
import { llmsTxt } from "@/lib/site-md";

export const revalidate = 3600;

export async function GET() {
  const { properties } = await loadProperties();
  return new Response(llmsTxt(properties), { headers: { "content-type": "text/plain; charset=utf-8" } });
}
