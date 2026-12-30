import { experimentPages, projectSlugs, reviewed } from "@/arcade/projects";
import type { MetadataRoute } from "next";
import { guideIds, reviewedOn } from "./_guides/catalog";
import { guideLanguages, languageUrls } from "./seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const portfolio = [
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
  const guides = guideIds.flatMap((id) => {
    const languages = guideLanguages(id);
    return [languages.es, languages.en].map((url) => ({
      url,
      lastModified: reviewedOn(id),
      alternates: { languages },
    }));
  });
  return [...portfolio, ...guides];
}
