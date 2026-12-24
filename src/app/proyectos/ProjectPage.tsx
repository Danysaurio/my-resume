import "@/arcade/styles.css";
import RobotBoot from "@/arcade/RobotBoot";
import { notFound } from "next/navigation";
import {
  projectSlugs,
  type Language,
  type ProjectSlug,
} from "@/arcade/projects";
import { articleSchema } from "../seo";
import JsonLd from "../JsonLd";
import { studies } from "./study/data";
import CaseStudy from "./study/CaseStudy";
import MenuDigitales from "./menudigitales/MenuDigitales";
import "./case.css";
import "./study/study.css";

export type ProjectProps = { params: Promise<{ slug: string }> };
export function projectParams() {
  return projectSlugs.map((slug) => ({ slug }));
}

export async function resolveSlug(params: ProjectProps["params"]) {
  const { slug } = await params;
  const id = projectSlugs.find((id) => id === slug);
  if (!id) notFound();
  return id;
}

export function ProjectPage({
  slug,
  lang,
}: {
  slug: ProjectSlug;
  lang: Language;
}) {
  return (
    <>
      <RobotBoot lang={lang} />
      <JsonLd data={articleSchema(lang, slug)} />
      {slug === "menudigitales" ? (
        <MenuDigitales english={lang === "en"} />
      ) : (
        <CaseStudy slug={slug} study={studies[slug]} english={lang === "en"} />
      )}
    </>
  );
}
