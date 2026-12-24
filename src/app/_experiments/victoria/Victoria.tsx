import "@/arcade/styles.css";
import RobotBoot from "@/arcade/RobotBoot";
import Image from "next/image";
import type { IconType } from "react-icons";
import type { Language } from "@/arcade/projects";
import Navigation from "../../Navigation";
import ExperimentRuntime from "../ExperimentRuntime";
import { RobotStage, Contact, CaseFooter } from "@/app/proyectos/CaseFrame";
import "@/app/proyectos/case.css";
import "@/app/proyectos/study/study.css";
import "./victoria.css";
import {
  TbArrowDown,
  TbArrowRight,
  TbArrowUp,
  TbBrowser,
  TbStack2,
  TbCode,
  TbDeviceGamepad2,
  TbPlayerPlayFilled,
  TbHandStop,
  TbArrowLeft,
  TbRotate360,
} from "react-icons/tb";
const game = "https://www.danizavala.com/victoria";
const icon = (Icon: IconType) => <Icon className="icon" aria-hidden="true" />;
export default function Victoria({ lang }: { lang: Language }) {
  const english = lang === "en";
  const t = (es: string, en: string) => (english ? en : es);
  const label = t("Ver la evolución", "Watch the evolution");
  const intro = t(
    "Diseñé y desarrollé un videojuego 3D para celular y computadora. El reto fue permitir que Victoria corriera, apuntara y disparara al mismo tiempo con solo dos pulgares.",
    "I designed and built a 3D game for mobile and desktop. The challenge was letting players run, aim and fire at the same time with just two thumbs.",
  );
  const link = (id: string, txt: string) => (
    <a className="visit" href={"#" + id}>
      {txt}
      {icon(TbArrowDown)}
    </a>
  );
  const play = (
    <a className="button" href={game}>
      {icon(TbDeviceGamepad2)}
      {t("Jugar ahora", "Play now")}
    </a>
  );
  return (
    <div className="arcade menu-case portfolio-case victoria">
      <RobotBoot lang={lang} />
      <Navigation lang={lang} page="victoria" />
      <main>
        <RobotStage
          project="victoria"
          english={english}
          phone={
            <div className="sprite">
              <Image
                unoptimized
                preload
                src="/experiments/victoria/poses.webp"
                alt={t(
                  "Victoria corriendo con su disfraz de calabaza",
                  "Victoria running in her pumpkin costume",
                )}
                width="1254"
                height="1254"
              />
            </div>
          }
          pickup={null}
          parcel={null}
        />
        <article>
          <section id="home">
            <h1>
              <a href={game}>Victoria</a>
              <span>.</span>
            </h1>
            <div className="role">Senior UI Engineer</div>
            <p className="intro">{intro}</p>
            <ul className="stack">
              <li>
                {icon(TbBrowser)}
                <b>Web</b>JavaScript · Canvas · Web Audio
              </li>
              <li>
                {icon(TbStack2)}
                <b>3D</b>Three.js · WebGL · Blender
              </li>
              <li>
                {icon(TbCode)}
                <b>{t("IA", "AI")}</b>ChatGPT · Tripo · Codex
              </li>
            </ul>
            <div className="actions">
              <a href="#diseno" className="button primary">
                {t("Ver mi trabajo", "See my work")}
                {icon(TbArrowDown)}
              </a>
              {play}
            </div>
            <a className="proof" href="#impacto">
              {t(
                "Cómo reduje un 97 % el peso del personaje",
                "How I reduced the character file size by 97%",
              )}
              {icon(TbArrowDown)}
            </a>
          </section>
          <section id="diseno">
            <h2>
              {t(
                "Del prototipo 2D al mundo 3D",
                "From a 2D prototype to a 3D world",
              )}
              <span>.</span>
            </h2>
            <p className="lead">
              {t(
                "Con ChatGPT diseñé un personaje inspirado en mi hija. Antes de modelar el escenario, probé el combate en Canvas con cuatro poses, un fondo fijo y tres oleadas de zombis.",
                "I used ChatGPT to design a character inspired by my daughter. Before modeling the environment, I tested combat in Canvas with four poses, a still background and three waves of zombies.",
              )}
            </p>
            <div className="screen">
              <video
                id="movie"
                controls
                playsInline
                preload="none"
                poster="/experiments/victoria/inicio.jpg"
                width="1920"
                height="1080"
                aria-label={t(
                  "Cinco versiones del juego en 15 segundos, con efectos y sin diálogo",
                  "Five game builds in 15 seconds, with sound effects and no dialogue",
                )}
              >
                <source
                  src="/experiments/victoria/evolucion.mp4"
                  type="video/mp4"
                />
              </video>
              <button id="start" className="button primary">
                {icon(TbPlayerPlayFilled)}
                {label} · 15 s
              </button>
            </div>
            <div
              className="choices cuts"
              role="group"
              aria-label={t("Versiones del juego", "Game builds")}
            >
              {[
                "2D",
                t("Ciudad 3D", "3D city"),
                "Victoria",
                t("Horda", "Horde"),
                t("Lluvia", "Rain"),
              ].map((s, i) => (
                <button key={i} data-time={i * 3} aria-pressed={i === 0}>
                  {s}
                </button>
              ))}
            </div>
            <p className="explain" id="cutNote">
              {t(
                "En la primera versión, cambiaba el dibujo de Victoria a cada paso para simular la carrera.",
                "In the first build I changed Victoria’s drawing with each step to make her run.",
              )}
            </p>
            {link("demo", t("Explorar el personaje", "Explore the character"))}
          </section>
          <section id="demo">
            <h2>
              {t("Correr y apuntar a la vez", "Running and aiming at once")}
              <span>.</span>
            </h2>
            <p className="lead">
              {t(
                "Convertí el dibujo en un modelo 3D con Tripo. Con ayuda de Codex programé un esqueleto de ocho huesos en Three.js. Las piernas siguen la dirección del movimiento y los brazos apuntan al zombi visible más cercano.",
                "I turned the drawing into a 3D model with Tripo. With the help of Codex I built an eight-bone skeleton in Three.js. The legs follow the player’s movement while the arms aim at the nearest visible zombie.",
              )}
            </p>
            <div className="viewer" id="viewer" data-mode="model">
              <div id="workbench">
                <Image
                  unoptimized
                  className="reference"
                  src="/experiments/victoria/victoria.webp"
                  alt={t(
                    "Dibujo de referencia para el modelo de Victoria",
                    "Reference drawing for Victoria’s model",
                  )}
                  width="1254"
                  height="1254"
                  loading="lazy"
                />
                <div
                  id="spin"
                  role="slider"
                  tabIndex={0}
                  aria-label={t(
                    "Girar a Victoria con las flechas o arrastrando",
                    "Rotate Victoria by dragging or using arrow keys",
                  )}
                  aria-valuemin={0}
                  aria-valuemax={359}
                  aria-valuenow={0}
                >
                  <canvas id="canvas" aria-hidden="true"></canvas>
                </div>
                <div className="gesture" aria-hidden="true">
                  {icon(TbRotate360)}
                  {t("¡Gírame!", "Spin me!")}
                </div>
              </div>
              <div className="demo-options">
                <div
                  className="choices layers"
                  role="group"
                  aria-label={t("Vistas de Victoria", "Character views")}
                >
                  {[
                    ["art", t("Dibujo", "Drawing")],
                    ["mesh", t("Malla", "Mesh")],
                    ["model", t("Modelo 3D", "3D model")],
                  ].map(([id, label]) => (
                    <button
                      key={id}
                      data-layer={id}
                      aria-pressed={id === "model"}
                      disabled
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <button className="button small" id="wave" disabled>
                  {icon(TbHandStop)}
                  {t("Saludar", "Wave")}
                </button>
              </div>
            </div>
            <p className="source">
              {t(
                "El saludo usa la misma animación del final del juego. Coordiné el salto, los codos y el parpadeo para que el gesto se sintiera natural.",
                "The wave uses the game’s ending animation. I timed the jump, elbow movement and blink to make the gesture feel natural.",
              )}
            </p>
            <div className="chapter">
              <h3>
                {t(
                  "El combate en tres escenarios",
                  "Combat across three locations",
                )}
              </h3>
              <p className="lead">
                {t(
                  "Cada escenario cambia una regla. Usé el color, la postura y el movimiento para indicar cuándo actuar.",
                  "Each location changes one rule. I used color, posture and movement to signal when to act.",
                )}
              </p>
              <div
                className="choices"
                role="group"
                aria-label={t("Escenarios", "Locations")}
              >
                {[
                  t("Calle", "Street"),
                  t("Hospital", "Hospital"),
                  t("Cementerio", "Cemetery"),
                ].map((v, i) => (
                  <button key={v} data-scene={i} aria-pressed={i === 0}>
                    {v}
                  </button>
                ))}
              </div>
              <figure className="location">
                <Image
                  unoptimized
                  id="scene"
                  width="720"
                  height="406"
                  src="/experiments/victoria/coloso.jpg"
                  alt={t(
                    "El Coloso junto a la entrada del hospital",
                    "The Colossus at the hospital entrance",
                  )}
                  loading="lazy"
                />
                <figcaption aria-live="polite">
                  <h3 id="sceneName">{t("El Coloso", "The Colossus")}</h3>
                  <p id="sceneDetail">
                    {t(
                      "El Coloso fija el ataque en tu posición. Un círculo rojo tarda un segundo en llenarse para que puedas anticipar el golpe y esquivar.",
                      "The Colossus locks onto your position. A red circle fills over one second to give you time to anticipate the strike and dodge.",
                    )}
                  </p>
                </figcaption>
              </figure>
            </div>
            <div className="chapter">
              <h3>
                {t("Del teclado a dos pulgares", "From keyboard to two thumbs")}
              </h3>
              <p className="lead">
                {t(
                  "En computadora usé el teclado para moverse y el mouse para girar la cámara. En celular, cada dedo controla una acción independiente. Soltar el disparo no interrumpe la carrera.",
                  "On desktop I mapped movement to the keyboard and camera rotation to the mouse. On mobile I track each finger independently. Releasing the fire button lets you keep running.",
                )}
              </p>
              <figure>
                <Image
                  unoptimized
                  className="touchscreen"
                  src="/experiments/victoria/tactil.png"
                  width="844"
                  height="390"
                  alt={t(
                    "Palanca táctil a la izquierda y botones de combate a la derecha",
                    "Joystick on the left and combat buttons on the right",
                  )}
                  loading="lazy"
                />
              </figure>
              <p className="source">
                {t(
                  "En pantallas táctiles el juego arranca con un límite de 720,000 píxeles, sin reflejos ni sombras dinámicas. La calidad alta se puede activar desde la pausa.",
                  "On touchscreens the game starts with a 720,000-pixel budget and no reflections or dynamic shadows. High quality is available from the pause menu.",
                )}
              </p>
              <div className="actions">
                {play}
                <a href="#impacto" className="button">
                  {t("Ver resultados", "See results")}
                  {icon(TbArrowDown)}
                </a>
              </div>
            </div>
          </section>
          <section id="impacto">
            <h2>
              {t(
                "Un personaje 97 % más ligero",
                "A 97% smaller character file",
              )}
              <span>.</span>
            </h2>
            <p className="lead">
              {t(
                "El modelo original de Tripo ocupaba 49.9 MB. En Blender simplifiqué la geometría y reduje las texturas para que el modelo que descarga el navegador pesara 1.5 MB.",
                "The original Tripo model was 49.9 MB. I simplified the mesh and resized the textures in Blender, reducing the model the browser downloads to 1.5 MB.",
              )}
            </p>
            <figure className="compare">
              <div className="blueprint">
                <Image
                  unoptimized
                  src="/experiments/victoria/victoria.webp"
                  alt={t("Referencia del personaje", "Character reference")}
                  width="1254"
                  height="1254"
                  loading="lazy"
                />
                <canvas
                  id="colorModel"
                  width="900"
                  height="900"
                  hidden
                ></canvas>
                <canvas id="wireModel" width="900" height="900" hidden></canvas>
                <div className="bar" hidden>
                  {icon(TbArrowLeft)}
                  {icon(TbArrowRight)}
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  defaultValue="46"
                  id="split"
                  hidden
                  aria-label={t(
                    "Comparar malla y textura",
                    "Compare mesh and texture",
                  )}
                />
              </div>
              <figcaption id="dragHint">
                {t("Referencia para Tripo", "Tripo reference")}
              </figcaption>
            </figure>
            <dl>
              {[
                [t("Modelo original", "Original model"), "49.9 MB"],
                [t("Modelo optimizado", "Optimized model"), "1.5 MB"],
                [t("Triángulos", "Triangles"), "42,000"],
                [t("Texturas", "Textures"), "1,024 × 1,024 px"],
              ].map(([a, b]) => (
                <div key={a}>
                  <dt>{a}</dt>
                  <dd>{b}</dd>
                </div>
              ))}
            </dl>
            <p className="source">
              {t(
                "Comparé los dos archivos GLB de Victoria. El porcentaje corresponde únicamente al personaje.",
                "I compared the two GLB files for Victoria. The percentage applies to the character alone.",
              )}
            </p>
            {link("fin", t("Contactarme", "Get in touch"))}
          </section>
          <Contact english={english} />
        </article>
      </main>
      <CaseFooter english={english} project="victoria" />
      <ExperimentRuntime page="victoria" />
    </div>
  );
}
