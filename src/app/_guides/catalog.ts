import { pagePath, type Language } from "@/arcade/projects";
import type { Service } from "../_studio/quoteTopics";
import posts from "./content/posts.json";
import services from "./content/services.json";
import cost from "./content/costos.json";
import tasks from "./content/procesos.json";
import videoCost from "./content/precio-video.json";
import hire from "./content/contratar.json";
import choose from "./content/elegir.json";
import orders from "./content/pedidos-con-ia.json";
import video from "./content/video-con-ia.json";
import savings from "./content/642-pedidos.json";
import tour from "./content/guadalajara-en-3d.json";

export type PostId = keyof typeof posts;
export type ServiceId = keyof typeof services;
export type GuideId = PostId | ServiceId | "blog";
export type Article = {
  title: string;
  deck: string;
  intro: string;
  seo: string;
  description: string;
  body: string[];
  prompt?: string;
  brief?: string;
  alt?: string;
  action?: string;
  pitch?: string;
  offer?: string;
};
export const articles: Record<PostId, Record<Language, Article>> = {
  costos: cost,
  procesos: tasks,
  "precio-video": videoCost,
  contratar: hire,
  elegir: choose,
  "pedidos-con-ia": orders,
  "video-con-ia": video,
  "642-pedidos": savings,
  "guadalajara-en-3d": tour,
};
export { posts, services };
export const postIds = Object.keys(posts) as PostId[];
export const serviceIds = Object.keys(services) as ServiceId[];
export const guideIds: GuideId[] = ["blog", ...postIds, ...serviceIds];

export function reviewedOn(id: GuideId) {
  if (id === "blog") return "2026-12-30";
  return isPost(id) ? posts[id].reviewedOn : services[id].reviewedOn;
}

export function isPost(id: GuideId): id is PostId {
  return Object.hasOwn(posts, id);
}
export function guidePath(lang: Language, id: GuideId) {
  const root = pagePath(lang, "blog");
  if (id === "blog") return root;
  if (isPost(id)) return root + "/" + posts[id].slug[lang];
  return (
    (lang === "es" ? "/servicios/" : "/en/services/") + services[id].slug[lang]
  );
}
export function quotePath(lang: Language, service?: Service) {
  return pagePath(lang) + "#contact" + (service ? "-" + service : "");
}
export function serviceFor(id: PostId): ServiceId | "apps" {
  const service = posts[id].service;
  if (
    service === "apps" ||
    service === "3d" ||
    service === "videos" ||
    service === "ia"
  )
    return service;
  throw new Error("Invalid article service for " + id);
}
export function topicNames(lang: Language) {
  return lang === "es"
    ? ["Todos", "IA aplicada", "Negocios", "Experimentos"]
    : ["All", "Applied AI", "Business", "Experiments"];
}
export function guideCopy(lang: Language, id: GuideId) {
  if (id === "blog")
    return lang === "es"
      ? {
          title: "Blog de IA aplicada a negocios | Daniel Zavala",
          description:
            "Guías de Daniel Zavala con ejemplos de automatización, anuncios con IA y recorridos virtuales. Prueba las calculadoras o cotiza un proyecto.",
        }
      : {
          title: "Applied AI for business | Daniel Zavala",
          description:
            "Guides to automation, AI ads and 3D tours by Daniel Zavala. Try the calculators or request a quote.",
        };
  if (isPost(id)) {
    const p = articles[id][lang];
    return { title: p.seo, description: p.description };
  }
  const s = services[id][lang];
  return { title: s.title + " | Daniel Zavala", description: s.description };
}
