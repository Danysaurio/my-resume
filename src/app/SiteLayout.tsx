import { profiles } from "@/arcade/profiles";
import type { Metadata } from "next";
import Script from "next/script";
import FontPreloads from "./FontPreloads";
import JsonLd from "./JsonLd";
import { personId } from "./seo";
import { siteOrigin } from "@/arcade/site.mjs";
import type { Language } from "@/arcade/projects";

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  "@id": personId,
  name: "Daniel Zavala",
  jobTitle: "Senior UI Engineer",
  url: siteOrigin,
  address: {
    "@type": "PostalAddress",
    addressLocality: "Guadalajara",
    addressRegion: "Jalisco",
    addressCountry: "MX",
  },
  knowsLanguage: ["es", "en"],
  knowsAbout: [
    "React",
    "TypeScript",
    "Next.js",
    "Angular",
    "Vue",
    "Design Systems",
    "Web Accessibility",
    "UI Engineering",
  ],
  sameAs: Object.values(profiles),
};

export const sharedMetadata: Metadata = {
  metadataBase: new URL(siteOrigin),
  icons: {
    icon: [
      { url: "/favicon/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon/favicon-16x16.png", sizes: "16x16", type: "image/png" },
    ],
    apple: { url: "/favicon/apple-touch-icon.png", sizes: "180x180" },
  },
  manifest: "/favicon/site.webmanifest",
  other: {
    "theme-color": "#002345",
  },
};

export default function SiteLayout({
  lang,
  children,
}: Readonly<{
  lang: Language;
  children: React.ReactNode;
}>) {
  return (
    <html lang={lang}>
      <body>
        <FontPreloads />
        <JsonLd data={personJsonLd} />
        {children}
        <Script src="/measurement.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
