import { siteOrigin } from "./src/arcade/site.mjs";

/** @type {import('next').NextConfig} */
const nextConfig = {
  devIndicators: false,
  experimental: { inlineCss: true },
  async headers() {
    return ["/victoria", "/victoria.html"].map((source) => ({
      source,
      headers: [{ key: "X-Robots-Tag", value: "noindex" }],
    }));
  },
  async rewrites() {
    return [{ source: "/victoria", destination: "/victoria.html" }];
  },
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
