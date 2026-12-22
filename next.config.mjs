import { siteOrigin } from "./src/arcade/site.mjs";

/** @type {import('next').NextConfig} */
const nextConfig = {
  devIndicators: false,
  experimental: { inlineCss: true },
  async headers() {
    return ["/victoria", "/victoria.html", "/catedral", "/en/catedral"].map(
      (source) => ({
        source,
        headers: [{ key: "X-Robots-Tag", value: "noindex" }],
      }),
    );
  },
  async rewrites() {
    return [
      { source: "/victoria", destination: "/victoria.html" },
      { source: "/catedral", destination: "/experiments/catedral/es.html" },
      { source: "/en/catedral", destination: "/experiments/catedral/en.html" },
    ];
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
