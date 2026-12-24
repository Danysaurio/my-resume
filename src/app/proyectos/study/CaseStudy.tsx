"use client";
import Image from "next/image";
import { useState, useRef, useEffect, useMemo } from "react";
import {
  TbArrowDown,
  TbArrowRight,
  TbBrowser,
  TbCode,
  TbDeviceGamepad2,
  TbInfoCircle,
  TbRefresh,
  TbStack2,
  TbCircleCheck,
} from "react-icons/tb";
import { labels, names, projectSlugs, pagePath } from "@/arcade/projects";
import { colors, pixelPaths } from "@/arcade/pixels";
import {
  CaseHeader,
  CaseFooter,
  CaseTitle,
  GalleryCopy,
  Contact,
  RobotStage,
} from "../CaseFrame";
import type { Study, Slug } from "./data";
import { saveDemo, takeDemo } from "@/arcade/session";
import { mission } from "./missions";

const stackIcons = [TbBrowser, TbStack2, TbCode];
export default function CaseStudy({
  slug,
  study,
  english,
}: {
  english: boolean;
  slug: Slug;
  study: Study;
}) {
  const [view, setView] = useState(0);
  const [step, setStep] = useState(0);
  const [choices, setChoices] = useState([0, 0, 0]);
  const move = useRef("");
  const initialized = useRef(false);
  const nextButton = useRef<HTMLButtonElement>(null);
  const index = projectSlugs.indexOf(slug);
  const name = names[index],
    code = labels[index];
  const lang = english ? 1 : 0;
  const screen = study.screens[view];
  const asset = "/work/" + slug + "/";
  const game = useMemo(
    () => mission(slug, english, choices),
    [slug, english, choices],
  );
  const scene = game.stages[step];
  const Stamp = step === 3 ? TbCircleCheck : game.target;
  const completed = step === 3;
  const action = completed
    ? english
      ? "Results"
      : "Ver resultados"
    : english
      ? "Play demo"
      : "Ir a la demo";
  const phase = scene.phase,
    badge = scene.badge;
  useEffect(() => {
    let current = true;
    void import("./runtime.js").then(({ updateScene }) => {
      if (!current) return;
      if (!initialized.current) {
        initialized.current = true;
        const saved = takeDemo();
        if (
          saved &&
          saved.view < study.screens.length &&
          saved.choices.length === 3 &&
          saved.choices.every(
            (n, i) => n < (game.stages[i].options?.length ?? 1),
          )
        ) {
          setStep(saved.step);
          setView(saved.view);
          setChoices(saved.choices);
          return;
        }
      }
      updateScene(
        {
          step,
          demo: phase,
          impact: english ? "Results" : "Resultados",
          action,
          lcd: [code, badge, "OK", code, english ? "Hi!" : "¡Hola!"],
        },
        move.current,
      );
      move.current = "";
    });
    return () => {
      current = false;
    };
  }, [
    english,
    step,
    view,
    phase,
    badge,
    action,
    code,
    choices,
    study,
    game.stages,
  ]);
  function advance(newStep: number) {
    move.current = game.stages[newStep].move;
    if (newStep === 0) setChoices([0, 0, 0]);
    setStep(newStep);
    nextButton.current?.focus({ preventScroll: true });
    document.getElementById("order")?.scrollIntoView({ block: "center" });
  }
  return (
    <div className={"arcade menu-case portfolio-case " + slug}>
      <CaseHeader
        english={english}
        project={slug}
        onSwitch={() =>
          saveDemo(pagePath(english ? "es" : "en", slug), {
            step,
            view,
            choices,
          })
        }
        demo="#demo"
      />
      <main>
        <RobotStage
          english={english}
          project={slug}
          phone={
            <Image
              src={asset + study.hero[0]}
              width={study.hero[1]}
              height={study.hero[2]}
              alt={study.hero[3][lang]}
              sizes={
                slug === "merkurio"
                  ? "(max-width: 780px) 48vw, 360px"
                  : "(max-width: 780px) 28vw, 210px"
              }
              loading="eager"
            />
          }
          pickup={
            <svg
              viewBox="-1 -1 17 17"
              fill={colors[index]}
              shapeRendering="crispEdges"
            >
              <path d={pixelPaths[index]} />
            </svg>
          }
          parcel={
            <>
              <Stamp className="icon" />
              <b>{badge}</b>
            </>
          }
        />
        <article>
          <section id="home">
            <CaseTitle project={slug} english={english} />
            <div className="role">Senior UI Engineer</div>
            <p className="intro">{study.intro[lang]}</p>
            <ul className="stack">
              {study.stack.map(([label, tools], i) => {
                const Icon = stackIcons[i];
                return (
                  <li key={tools}>
                    <Icon className="icon" aria-hidden />
                    <b>{label[lang]}</b> {tools}
                  </li>
                );
              })}
            </ul>
            <div className="actions">
              <a className="button primary" href="#diseno">
                {english ? "See my work" : "Ver mi trabajo"}
                <TbArrowDown className="icon" aria-hidden />
              </a>
              <a className="button" href="#demo">
                <TbDeviceGamepad2 className="icon" aria-hidden />
                {english ? "Try the demo" : "Probar la demo"}
              </a>
            </div>
            <a className="proof" href="#impacto">
              {study.proof[lang]}
              <TbArrowDown className="icon" aria-hidden />
            </a>
          </section>
          <section id="diseno">
            <h2>
              {study.design[lang]}
              <span>.</span>
            </h2>
            <p className="lead">{study.decision[lang]}</p>
            <div
              className="choices"
              role="group"
              aria-label={english ? name + " screens" : "Vistas de " + name}
            >
              {study.screens.map((item, i) => (
                <button
                  key={item.file}
                  aria-controls={"view-" + i}
                  aria-pressed={i === view}
                  onClick={() => {
                    move.current = ["scan", "code", "ticket", "spin"][i];
                    setView(i);
                  }}
                >
                  {item.label[lang]}
                </button>
              ))}
            </div>
            <div
              className={
                "gallery" + (screen.size[0] >= screen.size[1] ? " wide" : "")
              }
            >
              <Image
                id="screen"
                src={asset + screen.file}
                alt={name + " · " + screen.label[lang]}
                width={screen.size[0]}
                height={screen.size[1]}
                sizes={
                  screen.size[0] >= screen.size[1]
                    ? "(max-width: 780px) 89vw, 650px"
                    : "(max-width: 780px) 42vw, 280px"
                }
                loading="lazy"
              />
              <GalleryCopy
                english={english}
                active={view}
                entries={study.screens.map((item) => ({
                  src: asset + item.file,
                  title: item.title[lang],
                  description: item.body[lang],
                }))}
              />
            </div>
            <a className="visit" href="#demo">
              {english ? "Try it with DZ-01" : "Probar con DZ-01"}
              <TbArrowDown className="icon" aria-hidden />
            </a>
          </section>
          <section id="demo">
            <h2>
              {study.demo[lang]}
              {!study.demo[lang].endsWith("?") && <span>.</span>}
            </h2>
            <p className="lead">{study.instructions[lang]}</p>
            <div className={step >= 2 ? "demo sent" : "demo"}>
              <div className="route" aria-hidden>
                <span>
                  <game.source className="icon" />
                  {game.from}
                </span>
                <i />
                <TbArrowRight className="icon" />
                <i />
                <span>
                  <game.target className="icon" />
                  {game.to}
                </span>
              </div>
              <div id="order" className="ticket">
                <div aria-live="polite" aria-atomic="true">
                  <div className="step-label">
                    <span>{scene.phase}</span>
                    <b>0{step + 1} / 04</b>
                  </div>
                  <h3>{scene.title}</h3>
                  <p>{scene.detail}</p>
                </div>
                {scene.options && (
                  <div
                    className="options"
                    role="group"
                    aria-label={scene.title}
                  >
                    {scene.options.map((opt, i) => (
                      <button
                        key={opt}
                        aria-pressed={choices[step] === i}
                        onClick={() => {
                          move.current = ["wave", "jump", "spin", "power"][i];
                          setChoices(
                            choices.map((value, j) => (step === j ? i : value)),
                          );
                        }}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                )}
                {scene.link && (
                  <a
                    className="related"
                    href={pagePath(english ? "en" : "es", scene.link)}
                  >
                    {english ? "Explore " : "Explorar "}
                    {scene.title}
                    <TbArrowRight className="icon" aria-hidden />
                  </a>
                )}
                <button
                  ref={nextButton}
                  className="next"
                  onClick={() => {
                    if (completed) window.location.hash = "impacto";
                    else advance(step + 1);
                  }}
                >
                  {scene.next ?? action}
                  <TbArrowRight className="icon" aria-hidden />
                </button>
                {step > 0 && (
                  <button className="reset" onClick={() => advance(0)}>
                    <TbRefresh className="icon" aria-hidden />
                    {english ? "Start again" : "Volver a empezar"}
                  </button>
                )}
              </div>
              <div className="footnote">
                <TbInfoCircle className="icon" aria-hidden />
                <span>{game.warning}</span>
              </div>
            </div>
          </section>
          <section id="impacto">
            <h2>
              {study.result[lang]}
              <span>.</span>
            </h2>
            <p className="lead">{study.outcome[lang]}</p>
            <dl>
              {study.highlights.map(([key, value, url]) => (
                <div key={key[0]}>
                  <dt>{key[lang]}</dt>
                  <dd>
                    {url ? (
                      <a href={url} target="_blank" rel="noopener noreferrer">
                        {value[lang]}
                      </a>
                    ) : (
                      value[lang]
                    )}
                  </dd>
                </div>
              ))}
            </dl>
            <a className="visit" href="#fin">
              {english ? "Get in touch" : "Contactarme"}
              <TbArrowDown className="icon" aria-hidden />
            </a>
          </section>
          <Contact english={english} project={slug} />
        </article>
      </main>
      <CaseFooter english={english} project={slug} />
    </div>
  );
}
