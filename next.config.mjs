import { siteOrigin } from "./src/arcade/site.mjs";

/** @type {import('next').NextConfig} */
const nextConfig = {
  devIndicators: false,
  experimental: { inlineCss: true },
  async headers() {
    return ["/victoria", "/victoria.html", "/catedral", "/en/catedral", "/casa-olivo", "/en/casa-olivo"].map(
      (source) => ({
        source,
        headers: [{ key: "X-Robots-Tag", value: "noindex" }],
      }),
    );
  },
  async rewrites() {
    return [
      { source: "/casa-olivo", destination: "/experiments/casa-olivo/es.html" },
      { source: "/en/casa-olivo", destination: "/experiments/casa-olivo/en.html" },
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
