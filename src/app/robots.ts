import { siteOrigin } from "@/arcade/site.mjs";
import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: siteOrigin + "/sitemap.xml",
  };
}
