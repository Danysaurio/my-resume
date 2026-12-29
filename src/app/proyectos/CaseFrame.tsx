import {
  TbArrowLeft,
  TbArrowUp,
  TbBolt,
  TbDownload,
  TbMail,
  TbSend,
  TbPlayerPauseFilled,
  TbPlayerPlayFilled,
} from "react-icons/tb";
import Image from "next/image";
import copy from "@/arcade/content.json";
import RobotDial from "@/arcade/RobotDial";
import { roles, playerRole } from "@/arcade/roles";
import {
  projectSlugs,
  productUrl,
  reviewed,
  names,
  pagePath,
  pdfs,
  type ProjectSlug,
  type PortfolioPage,
} from "@/arcade/projects";
type Language = { english?: boolean };

export function CaseTitle({
  project,
  english,
}: Language & { project: ProjectSlug }) {
  const name = names[projectSlugs.indexOf(project)];
  return (
    <h1>
      <a
        href={productUrl(project)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={
          english
            ? "Visit " + name + " (new tab)"
            : "Visitar " + name + " (nueva pestaña)"
        }
      >
        {project === "menudigitales" ? (
          <>
            Menú
            <wbr />
            Digitales
          </>
        ) : (
          name
        )}
      </a>
      <span>.</span>
    </h1>
  );
}

type GalleryEntry = { src: string; title: string; description: string };

export function GalleryCopy({
  entries,
  active,
  english,
}: Language & {
  entries: GalleryEntry[];
  active: number;
}) {
  return (
    <div aria-live="polite">
      {entries.map(({ src, title, description }, i) => (
        <div key={src} id={"view-" + i} data-panel-active={active === i}>
          <h3>
            <a
              href={src}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={
                title +
                (english
                  ? " · Open screenshot in new tab"
                  : " · Abrir captura en otra pestaña")
              }
            >
              {title}
            </a>
          </h3>
          <p>{description}</p>
        </div>
      ))}
    </div>
  );
}

function BackToProjects({
  english,
  className,
  children,
}: Language & {
  className: string;
  children: React.ReactNode;
}) {
  // Each arcade runtime owns page-level input handlers and its own WebGL scene.
  return (
    <a
      href={pagePath(english ? "en" : "es") + "#work"}
      data-cv-return={pagePath(english ? "en" : "es", "cv") + "#work"}
      className={className}
      aria-label={
        className === "logo"
          ? english
            ? "Daniel Zavala · Back to projects"
            : "Daniel Zavala · Volver a proyectos"
          : undefined
      }
    >
      {children}
    </a>
  );
}

export function CaseHeader({
  english,
  demo = "#pedido",
  project,
  onSwitch,
}: Language & { onSwitch?: () => void; demo?: string; project: ProjectSlug }) {
  return (
    <header>
      <nav>
        <BackToProjects english={english} className="logo">
          <TbArrowLeft className="icon" aria-hidden="true" />
          <Image
            src="/head.svg"
            alt=""
            width={35}
            height={36}
            unoptimized
            loading="eager"
          />
          <span>Daniel Zavala</span>
        </BackToProjects>
        <div className="links">
          <a href="#diseno">{english ? "My work" : "Mi trabajo"}</a>
          <a href={demo}>Demo</a>
          <a href="#impacto">{english ? "Results" : "Resultados"}</a>
        </div>
        <div className="controls">
          <button
            className="motion"
            aria-pressed="false"
            aria-label={english ? "Pause motion" : "Pausar animación"}
          >
            <span className="pause">
              <TbPlayerPauseFilled className="icon" aria-hidden="true" />
            </span>
            <span className="play">
              <TbPlayerPlayFilled className="icon" aria-hidden="true" />
            </span>
          </button>
          <a
            className="lang"
            onClick={onSwitch}
            href={pagePath(english ? "es" : "en", project)}
            hrefLang={english ? "es" : "en"}
            aria-label={english ? "Cambiar a español" : "Switch to English"}
          >
            {english ? "ES" : "EN"}
          </a>
          <a
            className="button small resume"
            href={pdfs[english ? 1 : 0]}
            download
          >
            <span>{english ? "Download CV" : "Descargar CV"}</span>
            <TbDownload className="icon" aria-hidden="true" />
          </a>
        </div>
      </nav>
    </header>
  );
}
export function RobotStage({
  phone,
  pickup,
  parcel,
  project,
  english,
}: Language & {
  phone: React.ReactNode;
  pickup: React.ReactNode;
  parcel: React.ReactNode;
  project: ProjectSlug | "victoria";
}) {
  const game = project === "victoria";
  const role = game ? playerRole : roles[project];
  return (
    <aside>
      <div className="stage" data-project={game ? undefined : project}>
        <div className="caption">
          <b>DZ–01</b>
          <span className="phase">{role.title[english ? 1 : 0]}</span>
        </div>
        <div className="field">
          <RobotDial />
          <div className="phone">{phone}</div>
          <div className="stars" aria-hidden="true"></div>
          <Image
            id="robot-master"
            src="/robot/robot-master.svg"
            alt=""
            width={309}
            height={397}
            unoptimized
            preload
            fetchPriority="high"
          />
          <button
            className="robot-btn"
            aria-label={
              english ? "Tap or rotate DZ-01" : "Tocar o girar a DZ-01"
            }
          ></button>
          <span className="tap" aria-hidden="true">
            <span>{english ? "Tap me!" : "¡Tócame!"}</span>
            <svg viewBox="0 0 52 31">
              <path d="M47 1Q43 28 4 24M12 15L3 24L14 30" />
            </svg>
          </span>
          <div className="parcel" aria-hidden="true">
            {parcel}
          </div>
          <div className="pickup" aria-hidden="true">
            {pickup}
          </div>
        </div>
        <button className="readout">
          <span className="meter" aria-hidden="true">
            <i></i>
            <i></i>
            <i></i>
            <i></i>
            <i></i>
            <i></i>
            <i></i>
            <i></i>
            <i></i>
            <i></i>
          </span>
          <span className="action">
            {english ? "See my work" : "Ver mi trabajo"}
          </span>
          <TbBolt className="icon" aria-hidden="true" />
        </button>
        <div className="pad">
          {role.actions.map((label, i) => (
            <button
              key={i}
              data-move={game ? ["jump", "spin", "wave"][i] : "role" + i}
            >
              {label[english ? 1 : 0]}
            </button>
          ))}
        </div>
      </div>
    </aside>
  );
}
export function Contact({
  english,
  project,
}: Language & { project?: ProjectSlug }) {
  const lang = english ? "en" : "es";
  const t = copy[lang].studio;
  return (
    <section id="fin" data-audience={project ? "client" : "cv"}>
      {project && (
        <div className="client-close">
          <h2>{t.caseTitle}</h2>
          <p className="lead">
            {t.casePitch.replace(
              "{project}",
              names[projectSlugs.indexOf(project)],
            )}
          </p>
        </div>
      )}
      <div className="cv-close">
        <h2>
          {english
            ? "Looking for a Senior UI Engineer"
            : "¿Buscas un Senior UI Engineer"}
          <span>?</span>
        </h2>
        <p className="lead">
          {english
            ? "I’m Daniel Zavala. I studied design and have spent 10 years building interfaces. I’m looking for a team where I can take a product from its first prototype to launch."
            : "Soy Daniel Zavala. Estudié diseño y llevo 10 años desarrollando interfaces. Busco un equipo donde pueda acompañar un producto desde el primer prototipo hasta su lanzamiento."}
        </p>
        <div className="tech">
          {english
            ? "Guadalajara, Mexico · B2 English"
            : "Guadalajara, México · Inglés B2"}
        </div>
      </div>
      <div className="actions">
        {project && (
          <a
            className="button primary client-close"
            href={pagePath(lang) + "#contact-" + project}
          >
            <TbSend className="icon" aria-hidden="true" />
            <span>{t.caseAction}</span>
          </a>
        )}
        <a
          className="button primary cv-close"
          href="mailto:danyzavala94@gmail.com"
        >
          <TbMail className="icon" aria-hidden="true" />
          <span>{english ? "Email me" : "Escríbeme"}</span>
        </a>
        <BackToProjects english={english} className="button">
          <TbArrowLeft className="icon" aria-hidden="true" />
          <span>{english ? "More projects" : "Más proyectos"}</span>
        </BackToProjects>
      </div>
    </section>
  );
}
export function CaseFooter({
  english,
  project,
}: Language & { project?: PortfolioPage }) {
  const date = reviewed[project ?? "home"];
  const label = new Intl.DateTimeFormat(english ? "en-US" : "es-MX", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(date));
  return (
    <footer>
      <div
        className="wrap case-index"
        role="navigation"
        aria-label={english ? "Case studies" : "Casos de estudio"}
      >
        <b>{english ? "Case studies" : "Casos de estudio"}</b>
        {projectSlugs.map((slug, i) => (
          <a key={slug} href={pagePath(english ? "en" : "es", slug)}>
            {names[i]}
          </a>
        ))}
      </div>
      <div className="wrap">
        <span>
          © Daniel Zavala ·{" "}
          <time dateTime={date}>
            {english ? "Updated " : "Act. "}
            {label}
          </time>
          <span data-privacy="" />
        </span>
        <a
          href={project === "experiments" ? "#arriba" : "#home"}
          aria-label={english ? "Back to top" : "Volver arriba"}
        >
          <TbArrowUp className="icon" aria-hidden="true" />
        </a>
      </div>
    </footer>
  );
}
