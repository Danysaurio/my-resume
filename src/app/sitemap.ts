import { experimentPages, projectSlugs, reviewed } from "@/arcade/projects";
import type { MetadataRoute } from "next";
import { languageUrls } from "./seo";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    undefined,
    "cv" as const,
    ...projectSlugs,
    ...experimentPages,
  ].flatMap((slug) => {
    const languages = languageUrls(slug);
    return [languages.es, languages.en].map((url) => ({
      url,
      lastModified: reviewed[slug ?? "home"],
      alternates: { languages },
    }));
  });
}
