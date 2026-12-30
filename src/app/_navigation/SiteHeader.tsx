import Image from "next/image";
import type { ReactNode } from "react";
import {
  TbArrowRight,
  TbBriefcase,
  TbBrowser,
  TbChevronDown,
  TbCube,
  TbDeviceMobile,
  TbFileCv,
  TbFlask,
  TbMenu2,
  TbMovie,
  TbRobot,
  TbSend,
  TbSparkles,
  TbUser,
  TbVideo,
  TbWorld,
  TbX,
} from "react-icons/tb";
import { pagePath, type Language } from "@/arcade/projects";
import copy from "@/arcade/content.json";
import {
  guidePath,
  isPost,
  quotePath,
  serviceFor,
  type GuideId,
} from "../_guides/catalog";
import MenuBar from "./MenuBar";
import "./navigation.css";

export default function SiteHeader({
  lang,
  guide,
  motion,
}: {
  lang: Language;
  guide?: GuideId;
  motion?: ReactNode;
}) {
  const en = lang === "en",
    other = en ? "es" : "en";
  const home = pagePath(lang),
    alternate = guide ? guidePath(other, guide) : pagePath(other);
  const article = guide && isPost(guide);
  const service =
    !guide || guide === "blog"
      ? undefined
      : isPost(guide)
        ? serviceFor(guide)
        : guide;
  const { studio: t, work, lang: languageLabel } = copy[lang];
  const services = (
    <>
      <a href={guidePath(lang, "ia")}>
        <TbRobot />
        {en ? "AI automation" : "Automatización con IA"}
      </a>
      <a href={guidePath(lang, "videos")}>
        <TbMovie />
        {t.videos.label}
      </a>
      <a href={guidePath(lang, "3d")}>
        <TbCube />
        {en ? "3D tours" : "Recorridos 3D"}
      </a>
      <a href={quotePath(lang, "web")}>
        <TbBrowser />
        {en ? "Get a website quote" : "Cotizar página web"}
      </a>
      <a href={quotePath(lang, "apps")}>
        <TbDeviceMobile />
        {en ? "Get an app quote" : "Cotizar app a medida"}
      </a>
      <a className="all" href={home + "#servicios"}>
        {en ? "View all services" : "Ver todos los servicios"}
        <TbArrowRight />
      </a>
    </>
  );
  return (
    <header className="site-menu">
      <MenuBar label={en ? "Main" : "Principal"}>
        <a
          className="identity"
          href={guide ? home : "#home"}
          aria-label={en ? "Daniel Zavala, home" : "Daniel Zavala, inicio"}
        >
          <Image
            unoptimized
            loading="eager"
            width={36}
            height={37}
            src="/head.svg"
            alt=""
          />
          <span>Daniel Zavala</span>
        </a>
        <div className="primary">
          <button
            type="button"
            className="wide"
            popoverTarget="nav-services"
            aria-current={service && !article ? "location" : undefined}
          >
            {t.services}
            <TbChevronDown />
          </button>
          <div id="nav-services" popover="auto">
            {services}
          </div>
          <a className="wide" href={home + "#work"}>
            {work}
          </a>
          <a
            href={guidePath(lang, "blog")}
            aria-current={
              guide === "blog" ? "page" : article ? "location" : undefined
            }
          >
            {t.blog}
          </a>
          <button type="button" className="wide" popoverTarget="nav-more">
            {en ? "More" : "Más"}
            <TbChevronDown />
          </button>
        </div>
        <div className="utilities">
          <a
            className="wide locale-short"
            href={alternate}
            hrefLang={other}
            lang={other}
            aria-label={languageLabel}
          >
            <TbWorld />
            {other.toUpperCase()}
          </a>
          <a className="talk" href={quotePath(lang, service)}>
            {t.talk}
            <TbSend />
          </a>
          <button
            className="narrow toggle"
            type="button"
            popoverTarget="nav-more"
            aria-label={en ? "Menu" : "Menú"}
          >
            <TbMenu2 />
            <TbX />
          </button>
          <div id="nav-more" popover="auto">
            <div className="narrow">
              <details>
                <summary>
                  <TbSparkles />
                  {t.services}
                  <TbChevronDown />
                </summary>
                <div className="subs">{services}</div>
              </details>
              <a href={home + "#work"}>
                <TbBriefcase />
                {work}
              </a>
            </div>
            <a href={home + "#sobre-mi"}>
              <TbUser />
              {t.about}
            </a>
            <a href={home + "#videos"}>
              <TbVideo />
              {en ? "Video examples" : "Ejemplos de videos"}
            </a>
            <a href={home + "#experimentos"}>
              <TbFlask />
              {t.experiments}
            </a>
            <a href={pagePath(lang, "cv")}>
              <TbFileCv />
              {t.cv}
            </a>
            {motion}
            <a
              href={alternate}
              hrefLang={other}
              lang={other}
              className="narrow locale"
            >
              <TbWorld />
              {en ? "Español" : "English"}
            </a>
          </div>
        </div>
      </MenuBar>
    </header>
  );
}
