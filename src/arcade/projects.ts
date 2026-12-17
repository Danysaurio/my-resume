export const projectSlugs = [
  "menudigitales",
  "denticita",
  "merkurio",
  "vicoria",
  "ingen",
] as const;
export type ProjectSlug = (typeof projectSlugs)[number];
export type Language = "es" | "en";

// Editorial review dates, independent of builds and customer reporting periods.
export const reviewed = {
  home: "2026-12-17",
  menudigitales: "2026-12-17",
  denticita: "2026-12-17",
  merkurio: "2026-12-17",
  vicoria: "2026-12-17",
  ingen: "2026-12-17",
} satisfies Record<ProjectSlug | "home", string>;

export const ingenArticle =
  "https://www.ingen.mx/blog/sitio-web-exportador-idioma-cliente";

export function pagePath(lang: Language, slug?: ProjectSlug) {
  if (!slug) return lang === "en" ? "/en" : "/";
  return (lang === "en" ? "/en/projects/" : "/proyectos/") + slug;
}

export const photos = [
    "/work/menudigitales.jpg",
    "/work/denticita.jpg",
    "/work/merkurio.jpg",
    "/work/vicoria.jpg",
    "/work/ingen.jpg",
  ],
  pdfs = ["/arcade/Daniel-Zavala-CV-ES.pdf", "/arcade/Daniel-Zavala-CV-EN.pdf"];
export const hosts = [
  "menudigitales.com.mx",
  "denticita.com",
  "merkurio.mx",
  "vicoria.app",
  "www.ingen.mx",
];
export function productUrl(slug: ProjectSlug) {
  return "https://" + hosts[projectSlugs.indexOf(slug)] + "/";
}
export const tech = [
  "Next.js · React · SwiftUI · Kotlin",
  "Next.js · AWS · Cognito",
  "Next.js · Stripe · Tauri",
  "Next.js · Supabase · Framer Motion",
  "Next.js · React · Tailwind CSS",
];
export const labels = ["QR", "DENT", "POS", "RSVP", "INGEN"];
export const names = [
  "MenúDigitales",
  "Denticita",
  "Merkurio",
  "Vicoria",
  "INGEN",
];
