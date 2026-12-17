import {
  ProjectPage,
  projectParams,
  resolveSlug,
  type ProjectProps,
} from "@/app/proyectos/ProjectPage";
import { pageMetadata } from "@/app/seo";

export const dynamicParams = false;
export const generateStaticParams = projectParams;

export async function generateMetadata({ params }: ProjectProps) {
  return pageMetadata("es", await resolveSlug(params));
}

export default async function Page({ params }: ProjectProps) {
  return <ProjectPage lang="es" slug={await resolveSlug(params)} />;
}
