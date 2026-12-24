import Image from "next/image";
import {
  TbArrowLeft,
  TbDownload,
  TbPlayerPauseFilled,
  TbPlayerPlayFilled,
} from "react-icons/tb";
import {
  type Language,
  type ExperimentPage,
  pagePath,
  pdfs,
} from "@/arcade/projects";
import copy from "@/arcade/content.json";
import MenuToggle from "./MenuToggle";
import "@/arcade/menu.css";

export default function Navigation({
  lang,
  page,
}: {
  lang: Language;
  page?: ExperimentPage;
}) {
  const t = copy[lang];
  const english = lang === "en";
  const alternate = english ? "es" : "en";
  const casePage = page === "victoria";
  const home = page ? pagePath(lang, "cv") : "";
  const experiments = pagePath(lang, "experiments");
  return (
    <header>
      <nav className={casePage ? "site-nav case-nav" : "site-nav"}>
        <a
          className="logo"
          href={casePage ? experiments : pagePath(lang)}
          aria-label={
            casePage
              ? english
                ? "Back to Experiments"
                : "Volver a Experimentación"
              : "Daniel Zavala"
          }
        >
          {casePage && <TbArrowLeft className="icon" aria-hidden="true" />}
          <Image
            src="/head.svg"
            alt=""
            width={35}
            height={36}
            unoptimized
            loading="eager"
          />
          <span>{casePage ? t.experiments : "Daniel Zavala"}</span>
        </a>
        <div className="links" id="nav-items">
          {casePage ? (
            <>
              <a href="#diseno">{english ? "My work" : "Mi trabajo"}</a>
              <a href="#demo">Demo</a>
              <a href="#impacto">{english ? "Results" : "Resultados"}</a>
            </>
          ) : (
            <>
              <a href={home + "#work"}>{t.work}</a>
              <a
                className="exp-link"
                aria-current={page === "experiments" ? "page" : undefined}
                href={experiments}
              >
                {t.experiments}
              </a>
              <a href={home + "#experience"}>{t.experience}</a>
              <a href={home + "#contact"}>{t.contact}</a>
            </>
          )}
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
            href={pagePath(alternate, page ?? "cv")}
            hrefLang={alternate}
          >
            {alternate.toUpperCase()}
          </a>
          <a
            className={casePage ? "button small resume" : "button small pdf"}
            aria-label={t.cv + " (PDF)"}
            download
            href={pdfs[english ? 1 : 0]}
          >
            <span>{t.cv}</span>
            <TbDownload className="icon" aria-hidden="true" />
          </a>
        </div>
        <MenuToggle english={english} />
      </nav>
    </header>
  );
}
