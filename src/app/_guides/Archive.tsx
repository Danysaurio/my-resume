"use client";

import { useState, useRef, type ReactNode } from "react";
import { TbArrowDown, TbSearch, TbX } from "react-icons/tb";
import type { Language } from "@/arcade/projects";

type Entry = { id: string; topic: number; keywords: string; card: ReactNode };

export function Archive({
  lang,
  topics,
  items,
  title,
}: {
  lang: Language;
  topics: string[];
  items: Entry[];
  title: ReactNode;
}) {
  const en = lang === "en";
  const search = useRef<HTMLInputElement>(null);
  const [topic, setTopic] = useState(0);
  const [query, setQuery] = useState("");
  const terms = query
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .split(/\s+/);
  const filtered = !!(topic || query.trim());
  const results = items.filter(
    (p) =>
      (!topic || p.topic === topic) &&
      terms.every((x) => p.keywords.includes(x)),
  );
  const label = en ? "Search guides" : "Buscar guías";
  const count = results.length;
  const resultLabel = en
    ? count === 1
      ? "1 result"
      : count + " results"
    : count === 1
      ? "1 resultado"
      : count + " resultados";
  const explore = en
    ? "Explore all " + items.length + " guides"
    : "Explorar las " + items.length + " guías";

  function clearFilters() {
    setQuery("");
    setTopic(0);
    search.current?.focus({ preventScroll: true });
  }

  return (
    <>
      <div className="hero">
        <div className="wrap lead">
          {title}
          <label className="find" data-clarity-mask="true">
            <TbSearch aria-hidden="true" className="icon" />
            <input
              ref={search}
              type="search"
              placeholder={label}
              value={query}
              aria-label={label}
              aria-controls="articulos"
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
        </div>
      </div>
      <section className="wrap archive" aria-label={en ? "Guides" : "Guías"}>
        <div className="tools">
          <div
            className="topics"
            role="group"
            aria-label={en ? "Filter by topic" : "Filtrar por tema"}
          >
            {topics.map((name, i) => (
              <button
                key={name}
                aria-pressed={i === topic}
                aria-controls="articulos"
                onClick={() => setTopic(i)}
              >
                {name}
              </button>
            ))}
          </div>
          <div className="results">
            <span role="status">{filtered ? resultLabel : null}</span>
            {filtered ? (
              <button className="textlink" onClick={clearFilters}>
                {en ? "Clear filters" : "Limpiar filtros"}{" "}
                <TbX className="icon" aria-hidden="true" />
              </button>
            ) : (
              <a href="#articulos" className="textlink">
                {explore} <TbArrowDown className="icon" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
        <div className="cards" id="articulos" tabIndex={-1}>
          {results.map((p) => (
            <article key={p.id}>{p.card}</article>
          ))}
          {!count && (
            <div className="empty">
              <h2>{en ? "No guides found" : "No encontré guías"}</h2>
              <p>
                {en
                  ? "Try another word or clear the filters to see all the guides."
                  : "Prueba otra palabra o limpia los filtros para ver todas las guías."}
              </p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
