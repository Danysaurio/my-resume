import Image from "next/image";
import { notFound } from "next/navigation";
import { pagePath, type Language } from "@/arcade/projects";
import { siteOrigin } from "@/arcade/site.mjs";
import SiteHeader from "../_navigation/SiteHeader";
import JsonLd from "../JsonLd";
import { guideLanguages, guideImage, personId } from "../seo";
import { Blog } from "./Blog";
import { Block, Paragraph } from "./Blocks";
import { Label, Action, Related } from "./Shared";
import { Comparison, Inbox, Video } from "./Demos";
import examples from "./content/examples.json";
import {
  articles,
  guideCopy,
  guidePath,
  isPost,
  postIds,
  posts,
  quotePath,
  reviewedOn,
  serviceFor,
  serviceIds,
  services,
  topicNames,
  type GuideId,
  type ServiceId,
  type PostId,
} from "./catalog";
import "./guides.css";

export type GuideProps = { params: Promise<{ slug: string }> };
type Kind = "post" | "service";
function entries(lang: Language, kind: Kind) {
  return kind === "post"
    ? postIds.map((id) => ({ id, slug: posts[id].slug[lang] }))
    : serviceIds.map((id) => ({ id, slug: services[id].slug[lang] }));
}
export function guideParams(lang: Language, kind: Kind) {
  return entries(lang, kind).map(({ slug }) => ({ slug }));
}
export async function resolveGuide(
  lang: Language,
  kind: Kind,
  params: GuideProps["params"],
) {
  const { slug } = await params;
  const match = entries(lang, kind).find((p) => p.slug === slug);
  if (!match) notFound();
  return match.id;
}

function ServicePage({ lang, id }: { lang: Language; id: ServiceId }) {
  const en = lang === "en",
    s = services[id][lang],
    cathedral = en ? "/en/catedral" : "/catedral";
  const cta = (
    <Action styleName="btn" href={quotePath(lang, id)}>
      {s.cta}
    </Action>
  );
  return (
    <article className="reading wrap">
      <Action href={guidePath(lang, "blog")}>
        {en ? "Read the blog" : "Ver el blog"}
      </Action>
      <div className="title">
        <Label>Daniel Zavala</Label>
        <h1>{s.title}</h1>
        <Paragraph text={s.deck} />
        {cta}
      </div>
      <div className="copy">
        <h2 id="ejemplo">{s.heading}</h2>
        {id === "ia" ? (
          <Inbox lang={lang} cases={examples[lang].cases} initialCase={1} />
        ) : id === "videos" ? (
          <Video lang={lang} />
        ) : (
          <a href={cathedral}>
            <Image
              width={1440}
              height={810}
              sizes="(max-width: 730px) 90vw, 655px"
              src="/experiments/catedral.webp"
              className="wide"
              alt={
                en
                  ? "Guadalajara cathedral model"
                  : "Modelo de la Catedral de Guadalajara"
              }
            />
          </a>
        )}
        <Paragraph text={s.example} />
        <Paragraph text={s.proof} />
        {id === "videos" ? (
          <Action href={pagePath(lang) + "#videos"}>
            {en ? "See all ads" : "Ver todos los anuncios"}
          </Action>
        ) : id === "3d" ? (
          <Action href={cathedral}>
            {en ? "Explore the tour" : "Abrir el recorrido"}
          </Action>
        ) : (
          <Action href={guidePath(lang, "pedidos-con-ia")}>
            {en ? "Try the full exercise" : "Probar el ejercicio completo"}
          </Action>
        )}
        <h2>{en ? "What I can deliver" : "Qué puedo preparar para ti"}</h2>
        <p>{s.scope}</p>
        <p>{s.ask}</p>
        {cta}
        <Related ids={services[id].related} lang={lang} />
      </div>
    </article>
  );
}

function AboutAuthor({ lang, id }: { lang: Language; id: PostId }) {
  const en = lang === "en";
  const service = serviceFor(id);
  const example =
    service === "3d"
      ? {
          href: en ? "/en/catedral" : "/catedral",
          name: en ? "Guadalajara Cathedral" : "la Catedral de Guadalajara",
          before: en
            ? "I built a browser tour of "
            : "Desarrollé un recorrido web de ",
        }
      : service === "videos"
        ? {
            href: pagePath(lang) + "#videos",
            name: en ? "video ads for businesses" : "anuncios para negocios",
            before: en ? "I write and produce " : "Escribo y produzco ",
          }
        : id === "elegir"
          ? {
              href: pagePath(lang, "denticita"),
              name: "Denticita",
              before: en
                ? "I designed the scheduling interface for "
                : "Diseñé la agenda de citas de ",
            }
          : {
              href: pagePath(lang, "menudigitales") + "#diseno",
              name: "MenúDigitales",
              before: en
                ? "I designed and built order management screens with the team at "
                : "Diseñé y desarrollé pantallas para gestionar pedidos con el equipo de ",
            };
  return (
    <p className="about">
      {en
        ? "I’m Daniel Zavala, founder of "
        : "Soy Daniel Zavala, fundador de "}
      <a href={pagePath(lang, "ingen")}>INGEN</a>
      {en ? " in Guadalajara, Mexico. " : " en Guadalajara. "}
      {example.before}
      <a href={example.href}>{example.name}</a>.
    </p>
  );
}

function ArticlePage({ lang, id }: { lang: Language; id: PostId }) {
  const en = lang === "en",
    p = articles[id][lang],
    service = serviceFor(id);
  const s = services[service === "apps" ? "ia" : service][lang];
  const headings = p.body.flatMap((text, i) =>
    text.startsWith("##") ? [{ i, title: text.slice(2) }] : [],
  );
  const intro =
    service === "videos"
      ? en
        ? "What would you like to advertise?"
        : "¿Qué anuncio tienes en mente?"
      : en
        ? "Want to review a business process?"
        : "¿Revisamos un proceso de tu empresa?";
  const reviewed = reviewedOn(id);
  const firstEdition = posts[id].publishedOn === reviewed;
  const date = new Date(reviewed + "T12:00:00Z").toLocaleDateString(
    en ? "en-US" : "es-MX",
    { dateStyle: "long", timeZone: "UTC" },
  );
  return (
    <article className="reading wrap">
      <Action styleName="textlink return" href={guidePath(lang, "blog")}>
        {en ? "Back to the blog" : "Volver al blog"}
      </Action>
      <div className="title">
        <Label>{topicNames(lang)[posts[id].topic]}</Label>
        <h1>{p.title}</h1>
        <Paragraph text={p.intro} />
        <div className="signature">
          <a className="by" href={pagePath(lang) + "#sobre-mi"}>
            <Image
              width={36}
              height={36}
              src="/studio/daniel-retrato.webp"
              alt=""
            />
            Daniel Zavala
          </a>
          <time dateTime={reviewed}>
            {firstEdition
              ? en
                ? "Published"
                : "Publicación"
              : en
                ? "Updated"
                : "Actualización"}{" "}
            · {date}
          </time>
        </div>
      </div>
      {service === "3d" && <Comparison lang={lang} alt={p.alt ?? ""} />}
      <div className="copy">
        <details className="contents">
          <summary>{en ? "In this guide" : "En esta guía"}</summary>
          {headings.map(({ title, i }, n) => (
            <a key={i} href={"#paso-" + (n + 1)}>
              {title}
            </a>
          ))}
        </details>
        {p.body.map((text, i) =>
          text.startsWith("##") ? (
            <h2
              key={i}
              id={"paso-" + (headings.findIndex((h) => h.i === i) + 1)}
            >
              {text.slice(2)}
            </h2>
          ) : (
            <Block key={i} text={text} post={p} lang={lang} id={id} />
          ),
        )}
        {service === "3d" && (
          <small>
            {en ? "Map data" : "Datos del mapa"} ©{" "}
            <a href="https://www.openstreetmap.org/copyright">
              {en
                ? "OpenStreetMap contributors"
                : "colaboradores de OpenStreetMap"}
            </a>
          </small>
        )}
        <section className="offer">
          <h2>{p.pitch || intro}</h2>
          <p>{p.offer || s.ask}</p>
          <Action styleName="btn" href={quotePath(lang, service)}>
            {p.action || s.cta}
          </Action>
        </section>
        <AboutAuthor lang={lang} id={id} />
        <Related ids={posts[id].related} lang={lang} />
      </div>
    </article>
  );
}

function schema(lang: Language, id: GuideId) {
  const url = guideLanguages(id)[lang],
    { title, description } = guideCopy(lang, id);
  const base = {
    "@context": "https://schema.org",
    url,
    name: title,
    description,
    image: guideImage(lang, id),
    inLanguage: lang,
  };
  const person = {
    "@type": "Person",
    "@id": personId,
    name: "Daniel Zavala",
    url: siteOrigin + pagePath(lang) + "#sobre-mi",
  };
  if (id === "blog") return { ...base, "@type": "Blog", author: person };
  if (!isPost(id))
    return {
      ...base,
      "@type": "Service",
      serviceType: services[id][lang].title,
      provider: person,
    };
  return {
    ...base,
    "@type": "BlogPosting",
    headline: articles[id][lang].title,
    author: person,
    mainEntityOfPage: url,
    datePublished: posts[id].publishedOn,
    dateModified: reviewedOn(id),
    articleSection: topicNames(lang)[posts[id].topic],
    isPartOf: { "@type": "Blog", url: guideLanguages("blog")[lang] },
  };
}

export function GuidePage({ lang, id }: { lang: Language; id: GuideId }) {
  const en = lang === "en",
    home = pagePath(lang),
    blog = pagePath(lang, "blog");
  const brand = (
    <a className="brand" href={home}>
      <Image unoptimized alt="" width={36} height={37} src="/head.svg" />
      Daniel Zavala
    </a>
  );
  return (
    <>
      <JsonLd data={schema(lang, id)} />
      <SiteHeader lang={lang} guide={id} />
      <main
        data-guide={id}
        data-guide-kind={
          id === "blog" ? "blog" : isPost(id) ? "article" : "service"
        }
      >
        {id === "blog" ? (
          <Blog lang={lang} />
        ) : isPost(id) ? (
          <ArticlePage lang={lang} id={id} />
        ) : (
          <ServicePage lang={lang} id={id} />
        )}
      </main>
      <footer>
        <div className="wrap bar">
          {brand}
          <span data-privacy="" className="privacy" />
          <Action href={blog + "#servicios"}>
            {en ? "My services" : "Mis servicios"}
          </Action>
        </div>
      </footer>
    </>
  );
}
