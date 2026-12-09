import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    remotePatterns: [{ protocol: "https", hostname: "**.supabase.co", pathname: "/storage/v1/object/public/**" }],
  },
  serverExternalPackages: ["@aws-sdk/client-s3", "@aws-sdk/s3-presigned-post", "exceljs"],
  async redirects() {
    return [{ source: "/check-in", destination: "/webcheckin", permanent: true }];
  },
  // Mehmaaan landing page lives in its own Vercel project; show it at aaryastays.com/mehmaaan
  async rewrites() {
    return [
      { source: "/mehmaaan", destination: "https://mehmaaan.vercel.app/mehmaaan" },
      { source: "/mehmaaan/:path*", destination: "https://mehmaaan.vercel.app/mehmaaan/:path*" },
    ];
  },
};

export default nextConfig;
