import Image from "next/image";
import type { IconType } from "react-icons";
import RobotDial from "@/arcade/RobotDial";
import { pagePath, type Language } from "@/arcade/projects";
import copy from "@/arcade/content.json";
import { CaseFooter } from "../proyectos/CaseFrame";
import Navigation from "../Navigation";
import ExperimentRuntime from "./ExperimentRuntime";
import "./lab.css";
import {
  TbArrowRight,
  TbDeviceGamepad2,
  TbChevronLeft,
  TbChevronRight,
  TbX,
  TbCode,
  TbArrowsShuffle,
} from "react-icons/tb";
const icon = (Icon: IconType) => <Icon className="icon" aria-hidden="true" />;
const game = "https://www.danizavala.com/victoria";
export default function Experiments({ lang }: { lang: Language }) {
  const en = lang === "en";
  const t = (es: string, eng: string) => (en ? eng : es);
  const title = copy[lang].experiments;
  const victor = pagePath(lang, "victoria");
  const text = t(
    "Juegos y prototipos que creé para explorar nuevas formas de interactuar en la web.",
    "Games and prototypes I built to explore how people interact with the web.",
  );
  const experiments = [
    {
      id: "victoria",
      name: "Victoria",
      kind: t("Videojuego 3D", "3D game"),
      category: t("Controles táctiles", "Touch controls"),
      headline: t("Tres acciones, dos pulgares", "Three actions, two thumbs"),
      description: t(
        "Programé la puntería automática para que puedas correr con un pulgar y disparar con el otro.",
        "I built auto-aim so you can run with one thumb and fire with the other.",
      ),
      stack: "Three.js · WebGL · Blender",
      img: "/experiments/victoria/poses.webp",
    },
    {
      id: "laguna",
      name: "Laguna de estrellas",
      kind: t("Minijuego 3D", "3D mini game"),
      category: t("Movimiento y sonido", "Motion and sound"),
      headline: t(
        "Cómo darle peso a un pato de goma",
        "Giving a rubber duck a sense of weight",
      ),
      description: t(
        "Suavicé los giros del pato y animé las ondas que deja al nadar. Cada estrella que recoge suena y la quinta toca una melodía.",
        "The duck turns gradually and leaves ripples as it swims. Picking up a star plays a note, and the last one triggers a short tune.",
      ),
      stack: "Three.js · GLSL · Web Audio",
      img: "/experiments/pato.webp",
    },
    {
      id: "dz-01",
      name: "DZ-01",
      kind: t("Robot interactivo", "Interactive robot"),
      category: t("Animación 3D", "3D animation"),
      headline: t("Un robot, cinco oficios", "One robot, five jobs"),
      description: t(
        "Modelé al guía de mi portafolio en Blender. En cada proyecto le cambio los accesorios y la forma de moverse.",
        "I modeled my portfolio guide in Blender. All five projects share one robot. I switch its accessories and gestures to match each job.",
      ),
      stack: "Blender · Three.js · SVG",
      img: "/experiments/dz.webp",
    },
  ];
  const robot = (
    <div className="lab-robot">
      <div className="field">
        <RobotDial />
        <Image
          unoptimized
          id="robot-master"
          src="/robot/robot-master.svg"
          width="309"
          height="397"
          alt=""
        />
        <button
          className="robot-btn"
          aria-label={t(
            "Arrastra para girar a DZ-01 o pulsa para verlo en acción",
            "Drag to turn DZ-01 or press to see it move",
          )}
        ></button>
        <span className="tap" aria-hidden="true">
          <span>{t("¡Tócame!", "Tap me!")}</span>
          <svg viewBox="0 0 52 31">
            <path d="M47 1Q43 28 4 24M12 15L3 24L14 30" />
          </svg>
        </span>
      </div>
      <div className="outfit">
        <button
          aria-label={t("Oficio anterior", "Previous job")}
          id="prev-role"
        >
          {icon(TbChevronLeft)}
        </button>
        <output></output>
        <button id="next-role" aria-label={t("Siguiente oficio", "Next job")}>
          {icon(TbChevronRight)}
        </button>
      </div>
    </div>
  );
  const front = (
    <main className="lab" id="arriba">
      <div className="lab-title">
        <h1>
          {title}
          <span>.</span>
        </h1>
        <p className="intro">{text}</p>
      </div>
      <div className="picker">
        <div
          className="collection"
          role="tablist"
          aria-label={t("Experimentos", "Experiments")}
        >
          {experiments.map((item, i) => (
            <button
              key={item.id}
              className={"tile tile-" + i}
              id={"select-" + item.id}
              type="button"
              role="tab"
              aria-selected={i === 0}
              tabIndex={i === 0 ? 0 : -1}
              aria-controls={"view-" + item.id}
              data-id={item.id}
            >
              <span className="avatar">
                <Image
                  unoptimized
                  src={item.img}
                  width={110}
                  height={110}
                  loading="eager"
                  alt=""
                />
              </span>
              <span className="tile-title">{item.name}</span>
            </button>
          ))}
        </div>
        <span className="scribble" aria-hidden="true">
          <svg viewBox="0 0 88 38">
            <path d="M83 4C71 32 37 38 6 20M19 14L5 20L13 34" />
          </svg>
          {t("¡Elige uno!", "Pick one!")}
        </span>
      </div>
      {experiments.map((item, i) => (
        <div
          key={item.id}
          className="lab-panel"
          id={"view-" + item.id}
          role="tabpanel"
          aria-labelledby={"select-" + item.id}
          hidden={i !== 0}
        >
          <div className="lab-copy">
            <div className="caption">
              <b>{item.kind}</b>
              <span>{item.category}</span>
            </div>
            <h2>
              {item.headline}
              <span>.</span>
            </h2>
            <p>{item.description}</p>
            <div className="tools">
              {icon(TbCode)}
              {item.stack}
            </div>
            {i === 0 ? (
              <div className="lab-actions">
                <a className="button primary" href={victor}>
                  {t("Ver proceso", "See how I built it")}
                  {icon(TbArrowRight)}
                </a>
                <a className="button" href={game}>
                  {icon(TbDeviceGamepad2)}
                  {t("Jugar", "Play")}
                </a>
              </div>
            ) : i === 1 ? (
              <div className="lab-actions">
                <button
                  type="button"
                  className="button primary"
                  data-start="pond"
                >
                  {icon(TbDeviceGamepad2)}
                  {t("Jugar", "Play")}
                </button>
                <button className="button" data-technical={i}>
                  {t("Cómo lo hice", "How I built it")}
                  {icon(TbArrowRight)}
                </button>
              </div>
            ) : (
              <div className="lab-actions">
                <button className="button primary" id="change-role">
                  {icon(TbArrowsShuffle)}
                  {t("Cambiar oficio", "Change job")}
                </button>
                <button className="button" data-technical={i}>
                  {t("Cómo lo hice", "How I built it")}
                  {icon(TbArrowRight)}
                </button>
              </div>
            )}
          </div>
          {i === 0 ? (
            <a
              className="display-art"
              aria-label={t(
                "Ver el proceso de Victoria",
                "See how I built Victoria",
              )}
              href={victor}
            >
              <Image
                unoptimized
                preload
                width="1672"
                height="941"
                src="/experiments/hospital.webp"
                alt={t(
                  "Arte conceptual de Victoria frente al hospital bajo la lluvia",
                  "Concept art of Victoria outside the hospital in the rain",
                )}
              />
            </a>
          ) : i === 1 ? (
            <button
              className="display-art"
              data-start="pond"
              aria-label={t(
                "Jugar Laguna de estrellas",
                "Play Laguna de estrellas",
              )}
            >
              <Image
                unoptimized
                width="1440"
                height="810"
                src="/experiments/estanque.webp"
                loading="lazy"
                alt={t(
                  "Un pato de goma y cinco estrellas entre nenúfares",
                  "A rubber duck and five stars among lily pads",
                )}
              />
            </button>
          ) : (
            robot
          )}
        </div>
      ))}
    </main>
  );
  const dialogs = (
    <>
      <dialog id="pond" aria-labelledby="pond-title">
        <div className="dialog-top">
          <strong id="pond-title">Laguna de estrellas</strong>
          <button
            className="close"
            aria-label={t("Cerrar juego", "Close game")}
          >
            {icon(TbX)}
          </button>
        </div>
        <div className="water"></div>
      </dialog>
      <dialog id="notes" aria-labelledby="note-title">
        <div className="dialog-top">
          <strong id="note-title">{t("Cómo lo hice", "How I built it")}</strong>
          <button className="close" aria-label={t("Cerrar", "Close")}>
            {icon(TbX)}
          </button>
        </div>
        <div className="notes-copy" data-note="1">
          <h2>
            Laguna de estrellas<span>.</span>
          </h2>
          <h3>{t("El agua", "The water")}</h3>
          <p>
            {t(
              "Usé un plano y un shader en GLSL que mezcla tonos de azul con ondas de distintas frecuencias. Así pude animar los reflejos sin mover la geometría.",
              "I drew the water on a plane. A GLSL shader mixes shades of blue using waves at different frequencies, so the reflections move while the geometry stays still.",
            )}
          </p>
          <h3>{t("La estela", "The wake")}</h3>
          <p>
            {t(
              "Reutilizo doce aros que crecen y se desvanecen. Cuando el pato avanza, aparecen más seguido. Cuando se detiene, apenas se mueve el agua.",
              "I reuse twelve rings that expand and fade. They appear more often as the duck swims and slow down when it stops.",
            )}
          </p>
          <h3>{t("Las cinco estrellas", "The five stars")}</h3>
          <p>
            {t(
              "Calculo la distancia entre el pato y cada estrella. Al recogerla genero el sonido en el navegador con Web Audio. La quinta dispara una secuencia de cuatro notas.",
              "I measure the distance from the duck to each star. Picking one up triggers a sound with Web Audio. The fifth one plays a sequence of four notes.",
            )}
          </p>
          <button className="button primary" data-start="pond">
            {icon(TbDeviceGamepad2)}
            {t("Jugar", "Play")}
          </button>
        </div>
        <div className="notes-copy" data-note="2">
          <h2>
            DZ-01<span>.</span>
          </h2>
          <h3>{t("El modelo", "The model")}</h3>
          <p>
            {t(
              "Separé las piezas del robot en Blender para poder controlar brazos, cabeza y piernas desde el navegador. Así también puedo desarmarlo en la portada.",
              "I separated the parts in Blender to control the arms, head and legs from the browser. That also lets me take the robot apart on the homepage.",
            )}
          </p>
          <h3>{t("Los cinco oficios", "Five jobs")}</h3>
          <p>
            {t(
              "Conservo una sola escena de Three.js. Al cambiar de proyecto, visto al robot con los accesorios del oficio y le doy tres acciones distintas. Prueba el gorro de chef y después cambia a dentista.",
              "I keep one Three.js scene. Switching projects gives the robot a different outfit and three new actions. Try the chef’s hat, then switch to the dentist.",
            )}
          </p>
          <h3>{t("Sin WebGL", "Without WebGL")}</h3>
          <p>
            {t(
              "Preparé una versión en SVG con piezas móviles para que el personaje siga respondiendo cuando el navegador no puede mostrar la escena 3D.",
              "I made an SVG version with movable parts so the character can still respond when the browser can’t display the 3D scene.",
            )}
          </p>
          <button className="button primary close">
            {t("Probar el robot", "Try the robot")}
            {icon(TbArrowRight)}
          </button>
        </div>
      </dialog>
    </>
  );
  return (
    <div className="arcade gallery">
      <Navigation lang={lang} page="experiments" />
      {front}
      <CaseFooter english={en} project="experiments" />
      {dialogs}
      <ExperimentRuntime page="experiments" />
    </div>
  );
}
