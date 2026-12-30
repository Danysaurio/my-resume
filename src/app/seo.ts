import {
  guidePath,
  guideCopy,
  isPost,
  posts,
  reviewedOn,
  type GuideId,
} from "./_guides/catalog";
import type { Metadata } from "next";
import {
  names,
  productUrl,
  reviewed,
  ingenArticle,
  projectSlugs,
  pagePath,
  type Language,
  type ProjectSlug,
  type PortfolioPage,
  type ExperimentPage,
} from "@/arcade/projects";
import { siteOrigin } from "@/arcade/site.mjs";

export const personId = siteOrigin + "/#daniel";

const home = {
  es: [
    "Daniel Zavala | Automatización con IA y desarrollo web",
    "Automatizo pedidos y atención al cliente con IA desde Guadalajara. Desarrollo sitios web, apps y recorridos 3D, y produzco anuncios con IA. Cotiza tu proyecto.",
  ],
  en: [
    "Daniel Zavala | AI automation and web development",
    "I automate orders and customer support with AI in Guadalajara, Mexico. Explore my websites, apps, 3D tours and AI video ads, or request a quote.",
  ],
};

const cv = {
  es: [
    "Daniel Zavala · Senior UI y Frontend Engineer con React",
    "Soy Daniel Zavala, Senior UI Engineer en Guadalajara. Llevo 10 años creando interfaces. Trabajo con React y TypeScript desde el prototipo hasta producción.",
  ],
  en: [
    "Daniel Zavala · Senior UI Engineer and React Developer",
    "I’m Daniel Zavala, a Senior UI Engineer in Guadalajara, Mexico. I’ve spent 10 years building interfaces. I work with React and TypeScript from prototype to launch.",
  ],
};

const cases = {
  menudigitales: {
    es: [
      "Pedidos QR y apps nativas",
      "Diseñé y desarrollé interfaces en React, SwiftUI y Kotlin para MenúDigitales. Así gestionó un restaurante 642 pedidos en 30 días.",
    ],
    en: [
      "QR ordering and native apps",
      "I designed and built ordering interfaces with React, SwiftUI and Kotlin for MenúDigitales. See how one restaurant handled 642 orders in 30 days.",
    ],
  },
  denticita: {
    es: [
      "Agenda dental con React y Next.js",
      "Diseñé la agenda de Denticita y desarrollé interfaces con React y Next.js para conectar citas, expedientes y cobros en clínicas dentales.",
    ],
    en: [
      "Dental scheduling with React and Next.js",
      "I designed Denticita’s calendar and built React and Next.js interfaces that connect appointments, patient records and payments in dental clinics.",
    ],
  },
  merkurio: {
    es: [
      "Punto de venta con React y Tauri",
      "Así desarrollé el punto de venta de Merkurio en React y Next.js, desde el cobro en celular hasta la impresión de tickets con Tauri.",
    ],
    en: [
      "Point of sale with React and Tauri",
      "See how I built Merkurio’s point of sale in React and Next.js, from taking a payment on a phone to printing a receipt with Tauri.",
    ],
  },
  vicoria: {
    es: [
      "Invitaciones con Next.js y Supabase",
      "Así diseñé y desarrollé las invitaciones móviles de Vicoria, las confirmaciones en tiempo real y el panel de asistencia con Next.js y Supabase.",
    ],
    en: [
      "Invitations with Next.js and Supabase",
      "How I designed and built Vicoria’s mobile invitations, real-time RSVPs and guest dashboard with Next.js and Supabase.",
    ],
  },
  ingen: {
    es: [
      "Portafolio y sistema editorial en Next.js",
      "Fundé INGEN en Guadalajara. Así diseñé y desarrollé el sitio del estudio, su portafolio y su sistema editorial con Next.js, React y Markdown.",
    ],
    en: [
      "Portfolio and publishing with Next.js",
      "I founded INGEN in Guadalajara. See how I designed and built the studio’s portfolio and publishing workflow with Next.js, React and Markdown.",
    ],
  },
} satisfies Record<ProjectSlug, Record<Language, [string, string]>>;

export function languageUrls(slug?: PortfolioPage) {
  const es = siteOrigin + pagePath("es", slug);
  return { es, en: siteOrigin + pagePath("en", slug), "x-default": es };
}

const experiments = {
  experiments: {
    es: [
      "Experimentación · Daniel Zavala",
      "Prueba Victoria y Laguna de estrellas, recorre la Catedral de Guadalajara y explora cómo diseñé juegos e interacciones 3D con Three.js en el navegador.",
    ],
    en: [
      "Experiments · Daniel Zavala",
      "Play Victoria and Laguna de estrellas, tour Guadalajara’s cathedral and see how I built 3D web experiences with Three.js.",
    ],
  },
  victoria: {
    es: [
      "Victoria · Videojuego 3D para web | Daniel Zavala",
      "Cómo convertí un prototipo 2D en un juego con Three.js, adapté los controles a dos pulgares y reduje el modelo de Victoria de 49.9 MB a 1.5 MB.",
    ],
    en: [
      "Victoria · 3D browser game | Daniel Zavala",
      "How I took a 2D prototype into Three.js, designed two-thumb controls and reduced Victoria’s character model from 49.9 MB to 1.5 MB.",
    ],
  },
} satisfies Record<ExperimentPage, Record<Language, [string, string]>>;

export function pageMetadata(lang: Language, slug?: PortfolioPage): Metadata {
  const languages = languageUrls(slug);
  const url = languages[lang];
  const english = lang === "en";
  const experiment = slug === "experiments" || slug === "victoria";
  const [subject, description] = !slug
    ? home[lang]
    : slug === "cv"
      ? cv[lang]
      : experiment
        ? experiments[slug][lang]
        : cases[slug][lang];
  const name =
    slug && slug !== "cv" && !experiment
      ? names[projectSlugs.indexOf(slug)]
      : undefined;
  const title = name ? name + " · " + subject + " | Daniel Zavala" : subject;
  const image = !slug
    ? {
        url: siteOrigin + "/studio/guadalajara.webp",
        width: 1402,
        height: 1122,
        alt: english
          ? "DZ-01 and Guadalajara Cathedral"
          : "DZ-01 y la Catedral de Guadalajara",
      }
    : slug !== "cv"
      ? {
          url: siteOrigin + "/work/" + slug + "/preview.png",
          width: 1200,
          height: 630,
          alt: experiment
            ? title
            : name +
              (english
                ? ", a project by Daniel Zavala with DZ-01"
                : ", proyecto de Daniel Zavala con el robot DZ-01"),
        }
      : {
          url: siteOrigin + "/og-reference.png",
          width: 1502,
          height: 624,
          alt: english
            ? "Daniel Zavala’s portfolio"
            : "Portafolio de Daniel Zavala",
        };
  return {
    title,
    description,
    alternates: { canonical: url, languages },
    openGraph: {
      ...(slug && slug !== "cv" && slug !== "experiments"
        ? { type: "article" as const, modifiedTime: reviewed[slug] }
        : { type: "website" as const }),
      url,
      title,
      description,
      siteName: "Daniel Zavala",
      locale: english ? "en_US" : "es_MX",
      alternateLocale: [english ? "es_MX" : "en_US"],
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

export function profileSchema(lang: Language) {
  const url = languageUrls("cv")[lang];
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": url + "#profile",
    url,
    name: cv[lang][0],
    description: cv[lang][1],
    inLanguage: lang === "en" ? "en" : "es-MX",
    dateModified: reviewed.cv,
    mainEntity: { "@id": personId },
    hasPart: projectSlugs.map((slug) => ({
      "@id": languageUrls(slug)[lang] + "#case-study",
    })),
  };
}

export function articleSchema(lang: Language, slug: ProjectSlug) {
  const index = projectSlugs.indexOf(slug);
  const url = languageUrls(slug)[lang];
  const [subject, description] = cases[slug][lang];
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": url + "#case-study",
    dateModified: reviewed[slug],
    mainEntityOfPage: url,
    headline: names[index] + " · " + subject,
    description,
    inLanguage: lang === "en" ? "en" : "es-MX",
    image: siteOrigin + "/work/" + slug + "/preview.png",
    author: {
      "@type": "Person",
      "@id": personId,
      name: "Daniel Zavala",
      url: languageUrls()[lang],
    },
    ...(slug === "ingen" && { citation: ingenArticle }),
    about: {
      name: names[index],
      url: productUrl(slug),
      ...(slug === "ingen"
        ? { "@type": "WebSite" }
        : {
            "@type": "SoftwareApplication",
            ...(slug === "merkurio"
              ? {
                  applicationCategory: "BusinessApplication",
                  featureList:
                    lang === "en"
                      ? "Web point of sale connected to a Tauri desktop app for thermal receipt printing."
                      : "Punto de venta web conectado a una aplicación de escritorio en Tauri para imprimir tickets en una impresora térmica.",
                }
              : {
                  operatingSystem:
                    slug === "menudigitales"
                      ? ["Web", "iOS", "Android"]
                      : ["Web"],
                }),
          }),
    },
  };
}

export function guideLanguages(id: GuideId) {
  const es = siteOrigin + guidePath("es", id);
  return { es, en: siteOrigin + guidePath("en", id), "x-default": es };
}

export function guideImage(lang: Language, id: GuideId) {
  return (
    siteOrigin +
    "/guides/social/" +
    (lang === "es" ? "es-MX" : "en") +
    "-" +
    id +
    ".jpg"
  );
}

export function guideMetadata(lang: Language, id: GuideId): Metadata {
  const languages = guideLanguages(id),
    url = languages[lang];
  const { title, description } = guideCopy(lang, id);
  const image = {
    url: guideImage(lang, id),
    width: 1200,
    height: 630,
    alt: title,
  };
  return {
    title,
    description,
    authors: [
      { name: "Daniel Zavala", url: siteOrigin + pagePath(lang) + "#sobre-mi" },
    ],
    alternates: { canonical: url, languages },
    openGraph: {
      ...(isPost(id)
        ? {
            type: "article" as const,
            publishedTime: posts[id].publishedOn,
            modifiedTime: reviewedOn(id),
          }
        : { type: "website" as const }),
      title,
      description,
      url,
      siteName: "Daniel Zavala",
      locale: lang === "es" ? "es_MX" : "en_US",
      alternateLocale: [lang === "es" ? "en_US" : "es_MX"],
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}
