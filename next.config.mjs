import { siteOrigin } from "./src/arcade/site.mjs";

/** @type {import('next').NextConfig} */
const nextConfig = {
  devIndicators: false,
  experimental: { inlineCss: true },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "danizavala\\.com" }],
        destination: siteOrigin + "/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
