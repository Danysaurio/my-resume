import Image from "next/image";
import {
  TbArrowDown,
  TbArrowUp,
  TbMail,
  TbMapPin,
  TbSend,
  TbArrowRight,
  TbArrowUpRight,
  TbBrandTiktok,
  TbBrandInstagram,
  TbBrandYoutube,
  TbBrandFacebook,
  TbBrandThreads,
  TbBrandLinkedin,
  TbBrandGithub,
} from "react-icons/tb";
import {
  pagePath,
  photos,
  projectSlugs,
  names,
  type Language,
} from "@/arcade/projects";
import { profiles } from "@/arcade/profiles";
import copy from "@/arcade/content.json";
import MenuToggle from "../MenuToggle";
import { Projects, Showcase } from "./Gallery";
import Videos from "./Videos";
import MotionToggle from "./MotionToggle";
import "./studio.css";
import "./motion.css";
import "./videos.css";

const networks = {
  TikTok: TbBrandTiktok,
  Instagram: TbBrandInstagram,
  YouTube: TbBrandYoutube,
  Facebook: TbBrandFacebook,
  Threads: TbBrandThreads,
  LinkedIn: TbBrandLinkedin,
  GitHub: TbBrandGithub,
};
const channels = Object.keys(networks) as (keyof typeof networks)[];
const cathedral = "/studio/guadalajara.webp";
const heroSizes = "(max-width: 780px) min(83vw, 460px), min(43vw, 600px)";

function SocialLink({ name }: { name: keyof typeof networks }) {
  const Icon = networks[name];
  return (
    <a
      href={profiles[name]}
      target="_blank"
      rel="me noopener"
      title={name}
      aria-label={name}
    >
      <Icon aria-hidden="true" size={22} strokeWidth={1.8} />
    </a>
  );
}
function Brand() {
  return (
    <a className="brand" href="#home">
      <Image
        src="/head.svg"
        width={36}
        height={37}
        alt=""
        unoptimized
        loading="eager"
      />
      Daniel Zavala
    </a>
  );
}
function NextArrow() {
  return <TbArrowRight className="icon" aria-hidden="true" />;
}
function Plane() {
  return <TbSend className="icon" aria-hidden="true" />;
}
function Arrow() {
  return <TbArrowUpRight className="icon" aria-hidden="true" />;
}
function Spark() {
  return (
    <svg
      className="spark"
      viewBox="0 0 28 28"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 0h4v8h4v4h8v4h-8v4h-4v8h-4v-8H8v-4H0v-4h8V8h4Z" />
    </svg>
  );
}
const pixels = [
  ["M2 4h20v16H2zM2 9h20M5 6.5h1m2 0h1", "M12 12h2v2h2v2h2v2h-3v3h-3z"],
  [
    "M12 1 22 6.5v11L12 23 2 17.5v-11ZM2 6.5 12 12l10-5.5M12 12v11",
    "M14 13l6-3.4v6.7L14 19.6z",
  ],
  ["M6 2h12v20H6zM9 5h6m-4 14h2", "M9 8h3v2h3v2h-3v3H9z"],
  [
    "M4 7h16v13H4ZM2 11v5m20-5v5M12 4v3M9 16h6",
    "M10 1h4v3h-4zM7 10h3v3H7zm7 0h3v3h-3z",
  ],
];
function Featured({ lang }: { lang: Language }) {
  const t = copy[lang].studio;
  const examples = [
    {
      name: t.cathedral,
      url: lang === "en" ? "/en/catedral" : "/catedral",
      art: (
        <Image
          src={cathedral}
          alt={t.artAlt}
          width={1402}
          height={1122}
          sizes={heroSizes}
          preload
          fetchPriority="high"
        />
      ),
    },
    {
      name: names[0],
      url: pagePath(lang, "menudigitales"),
      art: (
        <div className="phones">
          <Image
            src="/work/menudigitales/menu-la-lena.jpg"
            width={780}
            height={1520}
            alt={t.menuAlt}
            sizes="(max-width: 780px) min(30vw, 165px), min(16vw, 215px)"
          />
          <Image
            src="/work/menudigitales/pedidos.jpg"
            width={780}
            height={1688}
            alt=""
            sizes="(max-width: 780px) min(27vw, 150px), min(14vw, 195px)"
          />
        </div>
      ),
    },
    {
      name: "Victoria",
      url: pagePath(lang, "victoria"),
      art: (
        <Image
          src="/experiments/victoria/victoria.webp"
          alt={t.gameAlt}
          width={1254}
          height={1254}
          sizes={heroSizes}
        />
      ),
    },
  ];
  const slides = examples.map(({ url, art, name }, i) => (
    <div key={name}>
      <a className={"art art" + i} href={url} target="_blank" rel="noopener">
        {art}
        <span className="scribble">
          <svg
            className="line"
            viewBox="0 0 105 53"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M101 46C64 54 36 10 56 10S42 76 6 6M6 23 5 5 22 10" />
          </svg>
          {t.prompts[i]}
          <Arrow />
        </span>
      </a>
      <div className="caption">
        <span className="index">
          0{i + 1} / 0{examples.length}
        </span>
        <a href={url} target="_blank" rel="noopener">
          {name}
        </a>
      </div>
    </div>
  ));
  return (
    <Showcase slides={slides} label={t.featured} prev={t.prev} next={t.next}>
      <div className="orbit" aria-hidden="true">
        <i />
        <i />
        <i />
        <Spark />
        <Spark />
        <Spark />
        <Spark />
        <Spark />
      </div>
    </Showcase>
  );
}
function Work({ lang }: { lang: Language }) {
  const { studio: t, work, caseLabel } = copy[lang];
  const panels = projectSlugs.map((slug, i) => (
    <div className="project-detail" key={slug}>
      <a
        className="case"
        aria-label={caseLabel.replace("{project}", names[i])}
        href={pagePath(lang, slug)}
        target="_blank"
        rel="noopener"
      >
        <figure>
          <Image
            src={photos[i]}
            alt=""
            width={1400}
            height={875}
            sizes="(max-width: 780px) 90vw, min(57vw, 775px)"
          />
        </figure>
      </a>
      <div className="case-text">
        <div>
          <h3>{names[i]}</h3>
          <p>{t.cases[i]}</p>
        </div>
        <div className="case-actions">
          <a
            className="plain"
            href={pagePath(lang, slug)}
            target="_blank"
            rel="noopener"
          >
            {t.read}
            <Arrow />
          </a>
          <a href="#contact" className="plain similar">
            {t.similar}
            <Plane />
          </a>
        </div>
      </div>
    </div>
  ));
  return (
    <section id="work" className="wrap block">
      <div className="eyebrow">
        <Spark />
        {work}
      </div>
      <h2>
        {t.portfolio} <em>{t.built}</em>
      </h2>
      <div className="station">
        <Image
          src="/experiments/dz.webp"
          alt=""
          width={420}
          height={420}
          unoptimized
        />
      </div>
      <Projects
        panels={panels}
        label={work}
        categories={t.categories}
        tour={
          <a
            className="plain tour-link"
            href={lang === "en" ? "/en/catedral" : "/catedral"}
            target="_blank"
            rel="noopener"
          >
            {t.tour}
            <Arrow />
          </a>
        }
      />
    </section>
  );
}
function Experiments({ lang }: { lang: Language }) {
  const t = copy[lang].studio;
  const experiments = pagePath(lang, "experiments");
  const games = [
    {
      src: cathedral,
      name: t.cathedral,
      url: lang === "en" ? "/en/catedral" : "/catedral",
      width: 1402,
      height: 1122,
    },
    {
      src: "/experiments/victoria/inicio.jpg",
      name: "Victoria",
      url: pagePath(lang, "victoria"),
      width: 720,
      height: 406,
    },
    {
      src: "/experiments/estanque.webp",
      name: "Laguna de estrellas",
      url: experiments + "#laguna",
      width: 1440,
      height: 810,
    },
  ];
  return (
    <section id="experimentos" className="block lab">
      <div className="wrap">
        <div className="eyebrow">
          <Spark />
          {t.experiments}
        </div>
        <div className="pair">
          <h2>
            {t.from} <em>{t.social}</em>
          </h2>
          <a href={experiments} className="plain">
            {t.all}
            <NextArrow />
          </a>
        </div>
        <div className="games">
          {games.map(({ src, name, url, width, height }) => (
            <a
              className="game"
              key={name}
              href={url}
              target="_blank"
              rel="noopener"
            >
              <figure>
                <Image
                  src={src}
                  alt=""
                  width={width}
                  height={height}
                  sizes={
                    src === cathedral
                      ? heroSizes
                      : "(max-width: 780px) 90vw, min(29vw, 400px)"
                  }
                />
              </figure>
              <h3>
                {name}
                <Arrow />
              </h3>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
export default function Studio({ lang }: { lang: Language }) {
  const { studio: t, work, lang: languageLabel } = copy[lang];
  const en = lang === "en";
  const otherLang = en ? "es" : "en";
  const cv = pagePath(lang, "cv");
  const quote = (
    <a href="#contact" className="btn">
      {t.quote}
      <Plane />
    </a>
  );
  const links = (
    <>
      <a href="#servicios">{t.services}</a>
      <a href="#work">{work}</a>
      <a href="#videos">{t.videos.label}</a>
      <a href="#experimentos">{t.experiments}</a>
      <a href="#sobre-mi">{t.about}</a>
    </>
  );
  const cvLink = (
    <a className="cv" href={cv}>
      {t.cv}
      <NextArrow />
    </a>
  );
  return (
    <>
      <div className="sky" id="home">
        <header>
          <nav className="wrap top">
            <Brand />
            <div className="links navlinks" id="nav-items">
              {links}
            </div>
            <div className="tools">
              <MotionToggle labels={t.motion} />
              <a
                className="language"
                href={pagePath(otherLang)}
                hrefLang={otherLang}
                aria-label={languageLabel}
              >
                {otherLang.toUpperCase()}
              </a>
              {cvLink}
              <a href="#contact" className="btn small">
                {t.talk}
                <Plane />
              </a>
              <MenuToggle english={en} />
            </div>
          </nav>
        </header>
        <section className="wrap hero" aria-labelledby="hero-title">
          <div className="lead">
            <a className="hello" href="#sobre-mi">
              <Image
                src="/studio/perfil.jpeg"
                alt="Daniel Zavala"
                width={48}
                height={48}
                loading="eager"
              />
              <span>{t.hello}</span>
              <svg
                viewBox="0 0 32 34"
                stroke="currentColor"
                strokeLinecap="round"
                strokeWidth="3"
                aria-hidden="true"
              >
                <path d="m4 18 2-12m6 14L23 8m-6 20 12-2" />
              </svg>
            </a>
            <h1 id="hero-title">
              {t.headline}
              <br />
              <em>
                {t.accent}
                <svg
                  className="swash"
                  viewBox="0 0 375 23"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3 18Q142 -2 369 13 241 8 118 21"
                    fill="none"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="5"
                  />
                </svg>
              </em>
            </h1>
            <p>{t.intro}</p>
            <div className="actions">
              {quote}
              <a href="#work" className="plain">
                {t.seeWork}
                <TbArrowDown className="icon" aria-hidden="true" />
              </a>
            </div>
            <div className="quick" role="group" aria-label={t.networks}>
              <a
                href={profiles.Instagram}
                target="_blank"
                rel="noopener noreferrer"
              >
                <TbBrandInstagram aria-hidden="true" />
                Instagram
              </a>
              <a
                href={profiles.LinkedIn}
                target="_blank"
                rel="noopener noreferrer"
              >
                <TbBrandLinkedin aria-hidden="true" />
                LinkedIn
              </a>
            </div>
          </div>
          <Featured lang={lang} />
        </section>
      </div>
      <main>
        <section id="servicios" className="services" aria-label={t.services}>
          <div className="wrap offer-grid">
            {t.offers.map((offer, i) => (
              <a href="#contact" key={offer} className="offer">
                <svg className="pixel" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    d={pixels[i][0]}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                  />
                  <path d={pixels[i][1]} fill="var(--yellow)" />
                </svg>
                <span>
                  {offer}
                  <small>
                    {t.ask}
                    <Plane />
                  </small>
                </span>
              </a>
            ))}
            <a className="film-offer" href="#videos">
              <svg className="pixel" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  d="M2 5h20v14H2zM6 5v14M18 5v14M2 9h4m-4 6h4m12-6h4m-4 6h4"
                  stroke="currentColor"
                  fill="none"
                  strokeWidth="1.6"
                />
                <path d="M10 8.5v7l5-3.5z" fill="var(--yellow)" />
              </svg>
              <span>
                {t.videos.label}
                <small>
                  {t.videos.see}
                  <TbArrowDown size={17} aria-hidden="true" />
                </small>
              </span>
            </a>
          </div>
        </section>
        <Work lang={lang} />
        <Videos t={t.videos} />
        <Experiments lang={lang} />
        <section className="wrap block bio" id="sobre-mi">
          <Image
            src="/studio/daniel-retrato.webp"
            width={1254}
            height={1254}
            alt={t.portrait}
            sizes="(max-width: 780px) min(90vw, 600px), min(31vw, 350px)"
          />
          <div>
            <div className="eyebrow">
              <Spark />
              {t.about}
            </div>
            <h2>
              {t.iAm} <em>Daniel Zavala.</em>
            </h2>
            <p>{t.bio}</p>
            <p>{t.posts}</p>
            <a href={cv} className="plain">
              {t.interactive}
              <NextArrow />
            </a>
          </div>
        </section>
        <section
          className="inquire"
          id="contact"
          aria-labelledby="ask"
          tabIndex={-1}
        >
          <div className="wrap contact-stage">
            <div className="contact-copy">
              <h2 id="ask">
                {t.idea}{" "}
                <em>
                  {t.mind}
                  <svg
                    className="swash"
                    viewBox="0 0 320 20"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M3 16Q128 0 315 10Q175 7 79 18"
                      fill="none"
                      stroke="currentColor"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="4"
                    />
                  </svg>
                </em>
              </h2>
              <p>{t.contactIntro}</p>
              <div className="contact-links">
                <a
                  className="btn"
                  href={profiles.Instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <TbBrandInstagram aria-hidden="true" />
                  {t.instagramAction}
                  <Arrow />
                </a>
                <a
                  className="plain"
                  href={profiles.LinkedIn}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <TbBrandLinkedin aria-hidden="true" />
                  LinkedIn
                  <Arrow />
                </a>
              </div>
              <a className="contact-email" href="mailto:danyzavala94@gmail.com">
                <TbMail size={22} aria-hidden="true" />
                danyzavala94@gmail.com
              </a>
            </div>
            <div className="flight">
              <Image
                src="/experiments/dz.webp"
                width={420}
                height={420}
                alt=""
                unoptimized
              />
              <svg
                aria-hidden="true"
                className="trail"
                viewBox="0 0 240 108"
                fill="none"
              >
                <path
                  d="M3 82C74 105 116 40 81 37C35 33 91 157 229 10"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeWidth="2"
                  strokeDasharray="5 7"
                />
              </svg>
              <span className="plane">
                <TbSend aria-hidden="true" size={42} strokeWidth={1.8} />
              </span>
              <Spark />
              <Spark />
              <Spark />
            </div>
          </div>
        </section>
      </main>
      <footer className="base">
        <div className="wrap">
          <div className="footer-top">
            <Brand />
            <nav aria-label={t.footer}>
              {links}
              <a href="#contact">{copy[lang].contact}</a>
              {cvLink}
            </nav>
            <a className="to-top" href="#home" aria-label={t.backTop}>
              <TbArrowUp size={22} strokeWidth={1.8} aria-hidden="true" />
            </a>
          </div>
          <div className="footer-bottom">
            <div className="credits">
              <span>© {new Date().getFullYear()} Daniel Zavala</span>
              <span>
                <TbMapPin size={17} strokeWidth={1.8} aria-hidden="true" />
                {t.location}
              </span>
              <span data-privacy="" />
            </div>
            <div className="network" role="group" aria-label={t.networks}>
              {channels.map((name) => (
                <SocialLink key={name} name={name} />
              ))}
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
