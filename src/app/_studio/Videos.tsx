"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { TbPlayerPlayFilled, TbSend, TbX } from "react-icons/tb";
import type copy from "@/arcade/content.json";

type VideoCopy = typeof copy.es.studio.videos;
const samples = [
  { id: "mari-menu", brand: "MenúDigitales", length: "0:25" },
  { id: "victoria-recepcion", brand: "Denticita", length: "0:37" },
  { id: "lupita-catalogo", brand: "MenúDigitales", length: "0:31" },
];

export default function Videos({ t }: { t: VideoCopy }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const player = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState<number | null>(null);
  const [error, setError] = useState(false);
  const film = playing === null ? null : samples[playing];
  const subject = playing === null ? "" : t.categories[playing];
  const detail =
    playing === null ? "" : t.descriptions[playing] + " · " + film?.brand;
  const url = film && "/studio/videos/" + film.id;

  useEffect(() => {
    if (playing === null) return;
    function pauseWhenHidden() {
      if (document.hidden) player.current?.pause();
    }
    document.addEventListener("visibilitychange", pauseWhenHidden);
    return () =>
      document.removeEventListener("visibilitychange", pauseWhenHidden);
  }, [playing]);

  function play(index: number) {
    // Mount the selected file within the user gesture so mobile browsers can start audio.
    flushSync(() => {
      setError(false);
      setPlaying(index);
    });
    dialog.current?.showModal();
    player.current?.play().catch(() => {
      // Keep native play controls if the browser requires a second tap.
    });
  }

  const quote = (
    <a
      className="btn clip-quote"
      data-service={film?.id ?? "videos"}
      href={"#contact-" + (film?.id ?? "videos")}
      onClick={(event) => {
        if (
          !event.metaKey &&
          !event.ctrlKey &&
          !event.shiftKey &&
          !event.altKey
        )
          dialog.current?.close();
      }}
    >
      {t.quote}
      <TbSend size={22} strokeWidth={1.8} aria-hidden="true" />
    </a>
  );

  return (
    <section
      id="videos"
      className="block film-section"
      aria-labelledby="film-title"
    >
      <div className="wrap film-row">
        <h2 id="film-title">
          {t.heading} <em>{t.accent}</em>
        </h2>
        <p className="intro-copy">{t.intro}</p>
        <div className="samples">
          {samples.map(({ id, length }, i) => (
            <button
              key={id}
              type="button"
              className="film"
              onClick={() => play(i)}
              aria-haspopup="dialog"
              aria-describedby={`film-description-${id}`}
            >
              <span className="still">
                <Image
                  alt=""
                  src={"/studio/videos/" + id + ".jpg"}
                  width={648}
                  height={1152}
                  sizes="(max-width: 920px) min(30vw, 214px), min(17vw, 232px)"
                />
                <span className="film-play">
                  <TbPlayerPlayFilled size={21} aria-hidden="true" />
                </span>
                <span className="film-time">{length}</span>
              </span>
              <span className="film-label">{t.categories[i]}</span>
              <span id={`film-description-${id}`} hidden>
                {t.play} · {t.descriptions[i]}
              </span>
            </button>
          ))}
          <p className="credits-film">{t.credit}</p>
        </div>
        {quote}
      </div>
      <dialog
        ref={dialog}
        className="screening"
        aria-labelledby="playing"
        onClose={() => {
          player.current?.pause();
          setPlaying(null);
        }}
        onClick={(e) => {
          if (e.target !== e.currentTarget) return;
          const box = e.currentTarget.getBoundingClientRect();
          if (
            e.clientX < box.left ||
            e.clientX > box.right ||
            e.clientY < box.top ||
            e.clientY > box.bottom
          )
            e.currentTarget.close();
        }}
      >
        {url && (
          <>
            <div className="cinema-head">
              <div>
                <h2 id="playing">{subject}</h2>
                <p id="detail">{detail}</p>
              </div>
              <button
                className="leave"
                type="button"
                onClick={() => dialog.current?.close()}
                aria-label={t.close}
              >
                <TbX size={22} aria-hidden="true" />
              </button>
            </div>
            <div className="screen">
              <video
                data-sample={film?.id}
                controls
                playsInline
                preload="none"
                lang="es"
                ref={player}
                src={url + "-web.mp4"}
                poster={url + ".jpg"}
                aria-labelledby="playing"
                aria-describedby="detail"
                onError={() => setError(true)}
              />
              {error && (
                <p className="play-error" role="alert">
                  {t.error}{" "}
                  <a href={url + "-web.mp4"} target="_blank" rel="noopener">
                    {t.open}
                  </a>
                </p>
              )}
            </div>
            {quote}
          </>
        )}
      </dialog>
    </section>
  );
}
