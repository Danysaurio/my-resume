"use client";
import { useRef, useState, type CSSProperties } from "react";
import Image from "next/image";
import { TbArrowsHorizontal } from "react-icons/tb";
import type { Language } from "@/arcade/projects";
type Props = { lang: Language };

export function Inbox({
  lang,
  cases,
  initialCase = 0,
}: Props & { cases: string[][]; initialCase?: number }) {
  const en = lang === "en";
  const [index, setIndex] = useState(initialCase),
    example = cases[index];
  return (
    <section
      className="inbox"
      aria-label={en ? "Classification examples" : "Ejemplos de clasificación"}
    >
      <div className="switch">
        <strong>
          {en ? "Example" : "Ejemplo"} {index + 1} / {cases.length}
        </strong>
        <div>
          {cases.map(([name], i) => (
            <button
              key={name}
              aria-pressed={i === index}
              aria-label={i + 1 + ". " + name}
              onClick={() => setIndex(i)}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>
      <div className="example" aria-live="polite">
        <div className="bubble">{example[1]}</div>
        <div className="record">
          <strong>{example[2]}</strong>
          <dl>
            {(en
              ? ["SKU", "Boxes", "Pickup"]
              : ["Clave", "Cajas", "Recolección"]
            ).map((name, i) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{example[i + 3]}</dd>
              </div>
            ))}
          </dl>
          <p>{example[6]}</p>
        </div>
      </div>
      <small>
        {en
          ? "Simulated messages. Try all five cases."
          : "Simulación con mensajes ficticios. Prueba los cinco casos."}
      </small>
    </section>
  );
}
export function Comparison({ lang, alt }: Props & { alt: string }) {
  const en = lang === "en";
  const [value, setValue] = useState(40);
  const src = "/guides/enfrente-antes-ahora.jpg";
  return (
    <figure className="demo">
      <div
        className="compare"
        style={{ "--part": value + "%" } as CSSProperties}
      >
        <Image
          src={src}
          width={1280}
          height={1440}
          unoptimized
          alt={alt}
          className="now"
        />
        <Image
          src={src}
          width={1280}
          height={1440}
          unoptimized
          alt=""
          className="before"
        />
        <span className="badge old" hidden={value < 17}>
          {en ? "Before" : "Antes"}
        </span>
        <span className="badge new" hidden={value > 83}>
          {en ? "After" : "Ahora"}
        </span>
        <span className="line">
          <span>
            <TbArrowsHorizontal aria-hidden="true" />
          </span>
        </span>
        <input
          type="range"
          min="0"
          max="100"
          value={value}
          onChange={(e) => setValue(e.target.valueAsNumber)}
          aria-label={
            en
              ? "Percentage of the earlier version visible"
              : "Porcentaje visible de la versión anterior"
          }
        />
      </div>
      <figcaption>
        {en ? "Drag to compare" : "Arrastra para comparar"}
        <svg
          viewBox="0 0 72 36"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M68 24Q17 39 6 3M4 17L5 2L19 9" />
        </svg>
      </figcaption>
    </figure>
  );
}
export function Video({ lang }: Props) {
  const en = lang === "en",
    ref = useRef<HTMLVideoElement>(null);
  const labels = en
    ? ["The problem", "The catalog", "The price change", "The closing line"]
    : ["El problema", "El catálogo", "El cambio de precio", "El cierre"];
  function play(second: number) {
    const player = ref.current;
    if (!player) return;
    player.currentTime = second;
    player.scrollIntoView({ block: "nearest" });
    player.play().catch(() => player.focus());
  }
  return (
    <section className="watch">
      <video
        controls
        playsInline
        preload="metadata"
        ref={ref}
        poster="/studio/videos/lupita-catalogo.jpg"
        aria-label={en ? "Lupita ad in Spanish" : "Anuncio de Lupita"}
        src="/studio/videos/lupita-catalogo-web.mp4"
      >
        <track
          kind="captions"
          src="/guides/lupita.vtt"
          srcLang="es"
          label="Español"
        />
        <track
          kind="subtitles"
          src="/guides/lupita-en.vtt"
          srcLang="en"
          label="English"
          default={en}
        />
      </video>
      <div>
        <strong>{en ? "Play a scene" : "Ir a una escena"}</strong>
        {[0, 10, 20, 23].map((time, i) => (
          <button key={time} onClick={() => play(time)}>
            <span>▶ 0:{String(time).padStart(2, "0")}</span> {labels[i]}
          </button>
        ))}
      </div>
    </section>
  );
}
export function Prompt({
  lang,
  text,
  brief,
}: Props & { text: string; brief: boolean }) {
  const en = lang === "en",
    ref = useRef<HTMLPreElement>(null);
  const [status, setStatus] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setStatus(en ? "Copied." : "Texto copiado.");
    } catch {
      if (!ref.current) return;
      const r = document.createRange();
      r.selectNodeContents(ref.current);
      const selection = getSelection();
      selection?.removeAllRanges();
      selection?.addRange(r);
      setStatus(
        en
          ? "Text selected. Use your device’s Copy command."
          : "Texto seleccionado. Usa la opción Copiar de tu dispositivo.",
      );
    }
  }
  return (
    <section className="prompt">
      <div>
        <strong>
          {brief
            ? en
              ? "Vendor template"
              : "Plantilla para tu proveedor"
            : en
              ? "AI prompt"
              : "Instrucción para la IA"}
        </strong>
        <button className="textlink" onClick={copy}>
          {en ? "Copy" : "Copiar"}
        </button>
      </div>
      <pre ref={ref}>{text}</pre>
      <small role="status">{status}</small>
    </section>
  );
}
export function Checklist({ lang }: Props) {
  const en = lang === "en";
  return (
    <section className="check">
      <h3>{en ? "Site visit checklist" : "Lista para la visita"}</h3>
      {(en
        ? [
            "Route sketch with numbered turns",
            "Forward and backward photos at every point",
            "Transition shot between each pair of spaces",
            "Door widths, level changes and reference dimension",
            "Permissions and list of unverified details",
          ]
        : [
            "Dibujo de la ruta con giros numerados",
            "Foto hacia delante y hacia atrás en cada punto",
            "Vista de transición entre cada par de espacios",
            "Ancho de puertas, desniveles y medida de referencia",
            "Permisos de uso y revisión de lo que queda sin verificar",
          ]
      ).map((x) => (
        <label key={x}>
          <input type="checkbox" /> {x}
        </label>
      ))}
      <button className="textlink" onClick={() => window.print()}>
        {en ? "Print checklist" : "Imprimir la lista"} ↗
      </button>
    </section>
  );
}
