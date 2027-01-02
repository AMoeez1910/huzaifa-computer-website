import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  outputFileTracingIncludes: { "/*": ["migrations/*/migration.sql"] },
  outputFileTracingExcludes: { "/*": ["data/**", "public/photos/**"] },
  poweredByHeader: false,
  agentRules: false,
  images: { unoptimized: true },
  experimental: { serverActions: { bodySizeLimit: "5mb" } },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "(mail\\.)?huzaifacomputer\\.pk" }],
        destination: "https://www.huzaifacomputer.pk/:path*",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
      {
        source: "/:folder(images|svg)/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400" }],
      },
    ];
  },
};

export default nextConfig;
