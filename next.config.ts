import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    remotePatterns: [{ protocol: "https", hostname: "**.supabase.co", pathname: "/storage/v1/object/public/**" }],
  },
  // Put <title>, description and social tags in the initial <head> for every client, not just known bots.
  htmlLimitedBots: /.*/,
  serverExternalPackages: ["@aws-sdk/client-s3", "@aws-sdk/s3-presigned-post", "exceljs"],
  async headers() {
    return [
      {
        // Stay photos and icons rarely change; let browsers and the CDN keep them for a week.
        source: "/:dir(images|icons)/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" }],
      },
    ];
  },
  async redirects() {
    return [
      { source: "/check-in", destination: "/webcheckin", permanent: true },
      // Removed listing: send old links and search results to the closest stay, the other 1BHK.
      { source: "/stay/1-bhk-apartment", destination: "/stay/moviemax-1bhk-majiwada", permanent: true },
    ];
  },
  // Mehmaaan landing page lives in its own Vercel project; show it at aaryastays.com/mehmaaan
  async rewrites() {
    return [
      // Markdown mirrors of public pages (see src/app/md).
      { source: "/index.md", destination: "/md/index" },
      { source: "/sitemap.md", destination: "/md/sitemap" },
      { source: "/homestay-in-thane.md", destination: "/md/homestay-in-thane" },
      { source: "/best-homestays-in-thane.md", destination: "/md/best-homestays-in-thane" },
      { source: "/guides/:slug.md", destination: "/md/guides/:slug" },
      { source: "/stay/:slug.md", destination: "/md/stay/:slug" },
      { source: "/mehmaaan", destination: "https://mehmaaan.vercel.app/mehmaaan" },
      { source: "/mehmaaan/:path*", destination: "https://mehmaaan.vercel.app/mehmaaan/:path*" },
    ];
  },
};

export default nextConfig;
