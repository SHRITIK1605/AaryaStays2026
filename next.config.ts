import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: { unoptimized: true },
  serverExternalPackages: ["@aws-sdk/client-s3", "@aws-sdk/s3-presigned-post", "exceljs"],
  async redirects() {
    return [{ source: "/check-in", destination: "/webcheckin", permanent: true }];
  },
};

export default nextConfig;
