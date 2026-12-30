import { TbArrowUpRight } from "react-icons/tb";
import type { ReactNode } from "react";
import type { Language } from "@/arcade/projects";
import { articles, guidePath, postIds } from "./catalog";

export function Label({ children }: { children: ReactNode }) {
  return (
    <div className="label">
      <svg
        className="spark"
        viewBox="0 0 28 28"
        fill="currentColor"
        aria-hidden="true"
      >
        <path d="M12 0h4v8h4v4h8v4h-8v4h-4v8h-4v-8H8v-4H0v-4h8V8h4Z" />
      </svg>
      {children}
    </div>
  );
}
export function Arrow() {
  return <TbArrowUpRight className="icon" aria-hidden="true" />;
}
export function Action({
  href,
  children,
  styleName = "textlink",
}: {
  href: string;
  children: ReactNode;
  styleName?: string;
}) {
  return (
    <a className={styleName} href={href}>
      {children} <Arrow />
    </a>
  );
}
export function Related({ ids, lang }: { ids: string[]; lang: Language }) {
  return (
    <section className="related">
      <h2>{lang === "en" ? "Read next" : "Sigue leyendo"}</h2>
      {ids.map((id) => {
        const key = postIds.find((slug) => slug === id);
        if (!key) throw new Error("Unknown related article " + id);
        return (
          <Action key={id} href={guidePath(lang, key)}>
            {articles[key][lang].title}
          </Action>
        );
      })}
    </section>
  );
}
