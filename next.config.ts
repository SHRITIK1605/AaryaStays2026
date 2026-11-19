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
};

export default nextConfig;
