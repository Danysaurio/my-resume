import Image from "next/image";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  TbArrowDown,
  TbArrowRight,
  TbArrowUpRight,
  TbBolt,
  TbBrandGithub,
  TbBrandInstagram,
  TbBrandLinkedin,
  TbBrandTiktok,
  TbBrandYoutube,
  TbChevronsUp,
  TbCopy,
  TbDownload,
  TbHandStop,
  TbPlayerPauseFilled,
  TbPlayerPlayFilled,
  TbRotateClockwise,
} from "react-icons/tb";
import RobotDial from "@/arcade/RobotDial";
import ArcadeRuntime from "@/arcade/ArcadeRuntime";
import copy from "@/arcade/content.json";
import { CaseFooter } from "./proyectos/CaseFrame";
import JsonLd from "./JsonLd";
import { profileSchema } from "./seo";
import { profiles } from "@/arcade/profiles";
import {
  type Language,
  pagePath,
  projectSlugs,
  productUrl,
  names,
  pdfs,
  photos,
  tech,
} from "@/arcade/projects";

// Keep the local artwork inline for the animated fallback without WebGL.
const robot = readFileSync(
  join(process.cwd(), "public/robot/robot-master.svg"),
  "utf8",
)
  .replace(/^[\s\S]*?<svg[^>]*>/, "")
  .replace(/<\/svg>\s*$/, "");

const profileIcons = {
  LinkedIn: TbBrandLinkedin,
  GitHub: TbBrandGithub,
  Instagram: TbBrandInstagram,
  YouTube: TbBrandYoutube,
  TikTok: TbBrandTiktok,
};

function ProfileLink({ name }: { name: keyof typeof profiles }) {
  const Icon = profileIcons[name];
  return (
    <a href={profiles[name]} target="_blank" rel="me noopener noreferrer">
      <Icon aria-hidden="true" /> {name}
    </a>
  );
}

function jobRow(job: (typeof copy.es.jobs)[number]) {
  return (
    <div className="job" key={job.title}>
      <time>{job.date}</time>
      <h3>{job.title}</h3>
      <span className="label">{job.position}</span>
      <p>{job.text}</p>
    </div>
  );
}

export default function Home({ lang }: { lang: Language }) {
  const t = copy[lang];
  const english = lang === "en";
  const alternate = english ? "es" : "en";
  return (
    <div className="arcade">
      <JsonLd data={profileSchema(lang)} />
      <header>
        <nav>
          <a className="logo" href="#home" aria-label="Daniel Zavala">
            <Image
              src="/head.svg"
              alt=""
              width={35}
              height={36}
              unoptimized
              loading="eager"
            />
            <span>Daniel Zavala</span>
          </a>
          <div className="links">
            <a href="#work">{t.work}</a>
            <a href="#experience">{t.experience}</a>
            <a href="#contact">{t.contact}</a>
          </div>
          <div className="controls">
            <button
              className="motion"
              aria-label={english ? "Pause motion" : "Pausar animación"}
              aria-pressed="false"
            >
              <TbPlayerPauseFilled className="icon pause" aria-hidden="true" />
              <TbPlayerPlayFilled className="icon play" aria-hidden="true" />
            </button>
            <a
              className="lang"
              aria-label={t.lang}
              href={pagePath(alternate)}
              hrefLang={alternate}
            >
              {alternate.toUpperCase()}
            </a>
            <a
              className="button small pdf"
              download
              href={pdfs[english ? 1 : 0]}
            >
              <span>{t.cv}</span>
              <TbDownload className="icon" aria-hidden="true" />
            </a>
          </div>
        </nav>
      </header>
      <main>
        <aside>
          <div className="stage">
            <div className="caption">
              <b>DZ–01</b>
              <span className="phase"></span>
            </div>
            <div className="field">
              <RobotDial />
              <span className="tap" aria-hidden="true">
                <span>{english ? "Tap me!" : "¡Tócame!"}</span>
                <svg viewBox="0 0 52 31">
                  <path d="M47 1Q43 28 4 24M12 15L3 24L14 30" />
                </svg>
              </span>
              <div className="holo" aria-hidden="true"></div>
              <div className="stars" aria-hidden="true"></div>

              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 308.63 396.66"
                overflow="visible"
                aria-hidden="true"
                id="robot-master"
                dangerouslySetInnerHTML={{ __html: robot }}
              />
              <i className="scanner" aria-hidden="true"></i>
              <button className="robot-btn" aria-label="Robot"></button>
            </div>
            <button className="readout">
              <span className="meter" aria-hidden="true"></span>
              <span className="action"></span>
              <TbBolt className="icon" aria-hidden="true" />
            </button>
            <div className="counter"></div>
            <div className="collect" role="group"></div>
            <div className="pad">
              <button type="button" data-move="jump">
                <TbChevronsUp aria-hidden="true" />
              </button>
              <button type="button" data-move="spin">
                <TbRotateClockwise aria-hidden="true" />
              </button>
              <button type="button" data-move="wave">
                <TbHandStop aria-hidden="true" />
              </button>
              <span aria-live="polite"></span>
            </div>
          </div>
        </aside>
        <article>
          <section
            id="home"
            aria-labelledby="profile-name profile-role"
            aria-describedby="profile-summary profile-location"
          >
            <div className="status">{t.open}</div>
            <h1 id="profile-name">
              Daniel Zavala<span>.</span>
            </h1>
            <div className="role" id="profile-role">
              {t.role}
            </div>
            <p className="intro" id="profile-summary">
              {t.summary}
            </p>
            <p className="location" id="profile-location">
              {t.location}
            </p>
            <div className="actions">
              <a className="button primary" href="#work">
                <span>{t.show}</span>
                <TbArrowRight className="icon" aria-hidden="true" />
              </a>
              <a className="button" href="#experience">
                <span>{t.experience}</span>
              </a>
              <a className="mobile-link" href="#contact">
                {t.contact}
              </a>
            </div>
            <a className="hint" href="#work">
              <TbArrowDown className="icon" aria-hidden="true" />
              <span>
                {english
                  ? "Scroll to explore the robot"
                  : "Baja para explorar el robot"}
              </span>
            </a>
          </section>
          <section id="work">
            <h2>{t.projects}</h2>
            <div className="choices" role="group" aria-label={t.choice}>
              {names.map((name, i) => (
                <button
                  key={name}
                  aria-pressed={i === 0}
                  aria-controls={"project-" + projectSlugs[i]}
                >
                  {name}
                </button>
              ))}
            </div>
            <figure>
              <Image
                id="shot"
                width={1400}
                height={875}
                sizes="(max-width: 780px) 89vw, (max-width: 1400px) 49vw, 670px"
                loading="lazy"
                src={photos[0]}
                alt={
                  names[0] + (english ? " · home page" : " · página principal")
                }
              />
              <figcaption aria-live="polite" aria-atomic="true">
                {projectSlugs.map((slug, i) => (
                  <div
                    key={slug}
                    id={"project-" + slug}
                    data-panel-active={i === 0}
                  >
                    <h3>{names[i]}</h3>
                    <div className="tech">{tech[i]}</div>
                    <p>{t.details[i]}</p>
                    <noscript>
                      <a className="case-link" href={pagePath(lang, slug)}>
                        {t.caseLabel.replace("{project}", names[i])}
                      </a>
                    </noscript>
                  </div>
                ))}
                <div className="project-links">
                  <a
                    className="case-link"
                    href={pagePath(lang, projectSlugs[0])}
                    aria-label={t.caseLabel.replace("{project}", names[0])}
                  >
                    <span>{t.caseStudy}</span>
                    <TbArrowRight className="icon" aria-hidden="true" />
                  </a>
                  <a
                    className="visit"
                    href={productUrl(projectSlugs[0])}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <span>{t.visit}</span>
                    <TbArrowUpRight className="icon" aria-hidden="true" />
                  </a>
                </div>
              </figcaption>
            </figure>
          </section>
          <section id="experience">
            <h2>{t.recent}</h2>
            <div id="jobs">{t.jobs.slice(0, 4).map(jobRow)}</div>
            <details>
              <summary>{t.more}</summary>
              <div id="past">{t.jobs.slice(4).map(jobRow)}</div>
              <div className="specialties">
                <h3>{t.skills}</h3>
                <p>{t.focus}</p>
                <p>{t.accessibility}</p>
              </div>
            </details>
          </section>
          <section id="contact">
            <h2>{t.talk}</h2>
            <p>{t.reach}</p>
            <a className="mail" href="mailto:danyzavala94@gmail.com">
              danyzavala94@gmail.com{" "}
              <TbArrowUpRight className="icon" aria-hidden="true" />
            </a>
            <div className="contact-links">
              <button className="copy" aria-live="polite">
                <TbCopy aria-hidden="true" />
                <span>{t.mail}</span>
              </button>
              <ProfileLink name="LinkedIn" />
              <ProfileLink name="GitHub" />
            </div>
            <p id="videos">{t.videos}</p>
            <div
              className="contact-links"
              role="group"
              aria-labelledby="videos"
            >
              <ProfileLink name="Instagram" />
              <ProfileLink name="YouTube" />
              <ProfileLink name="TikTok" />
            </div>
          </section>
        </article>
      </main>
      <CaseFooter english={english} />
      <div id="paper"></div>
      <ArcadeRuntime />
    </div>
  );
}
