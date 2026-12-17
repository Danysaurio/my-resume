export interface WorkItem {
  title: string;
  label: string;
  desc: string;
  stats?: { value: string; label: string }[];
  url: string;
  host: string;
  img: string;
  stack: string[];
  featured: boolean;
}

export const workAssets = [
  {
    url: "https://menudigitales.com.mx",
    host: "menudigitales.com.mx",
    img: "/work/menudigitales.jpg",
    stack: ["Next.js 16", "React 19", "Tailwind 4", "SwiftUI", "Jetpack Compose"],
    featured: true,
  },
  {
    url: "https://denticita.com",
    host: "denticita.com",
    img: "/work/denticita.jpg",
    stack: ["Next.js", "AWS Lambda", "Cognito", "Aurora DSQL", "Astro"],
    featured: false,
  },
  {
    url: "https://merkurio.mx",
    host: "merkurio.mx",
    img: "/work/merkurio.jpg",
    stack: ["Next.js", "Mantine", "Stripe", "Playwright", "Tauri 2"],
    featured: false,
  },
  {
    url: "https://vicoria.app",
    host: "vicoria.app",
    img: "/work/vicoria.jpg",
    stack: ["Next.js", "Supabase Realtime", "Framer Motion"],
    featured: false,
  },
  {
    url: "https://www.ingen.mx",
    host: "ingen.mx",
    img: "/work/ingen.jpg",
    stack: ["Next.js 16", "React 19", "Tailwind 4"],
    featured: false,
  },
];

export function getWork(t: (key: string) => any): WorkItem[] {
  const items: {
    label: string;
    title: string;
    desc: string;
    stats?: { value: string; label: string }[];
  }[] = t("work.items");
  return items.map((item, i) => ({
    title: item.title,
    label: item.label,
    desc: item.desc,
    stats: item.stats,
    ...workAssets[i],
  }));
}
