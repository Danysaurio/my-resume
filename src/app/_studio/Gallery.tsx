"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { TbArrowLeft, TbArrowRight } from "react-icons/tb";
import { getProjectIndex } from "@/arcade/session";
import { names, projectSlugs } from "@/arcade/projects";

export function Showcase({
  slides,
  label,
  prev,
  next,
  children,
}: {
  slides: ReactNode[];
  label: string;
  prev: string;
  next: string;
  children: ReactNode;
}) {
  const [index, setIndex] = useState(0);
  const featured = useRef<HTMLDivElement>(null);
  const restoreLink = useRef<number>(-1);
  useLayoutEffect(() => {
    if (restoreLink.current < 0) return;
    featured.current
      ?.querySelectorAll("a")
      [restoreLink.current]?.focus({ preventScroll: true });
    restoreLink.current = -1;
  }, [index]);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const shift = (delta: number) =>
    setIndex((i) => (i + delta + slides.length) % slides.length);
  return (
    <div
      className="display"
      role="region"
      aria-label={label}
      onKeyDown={(e) => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
        e.preventDefault();
        restoreLink.current = Array.from(
          featured.current?.querySelectorAll("a") ?? [],
        ).findIndex((a) => a === e.target);
        shift(e.key === "ArrowLeft" ? -1 : 1);
      }}
      onTouchStart={(e) => {
        const point = e.touches[0];
        touch.current =
          e.touches.length === 1
            ? { x: point.clientX, y: point.clientY }
            : null;
      }}
      onTouchCancel={() => {
        touch.current = null;
      }}
      onTouchEnd={(e) => {
        if (!touch.current) return;
        const point = e.changedTouches[0],
          dx = point.clientX - touch.current.x,
          dy = point.clientY - touch.current.y;
        if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.5)
          shift(dx < 0 ? 1 : -1);
        touch.current = null;
      }}
    >
      {children}
      <div
        ref={featured}
        className="featured"
        data-index={index}
        aria-live="polite"
      >
        {slides[index]}
      </div>
      <div className="arrows">
        <button className="round" onClick={() => shift(-1)} aria-label={prev}>
          <TbArrowLeft className="icon" aria-hidden="true" />
        </button>
        <button className="round" onClick={() => shift(1)} aria-label={next}>
          <TbArrowRight className="icon" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export function Projects({
  panels,
  label,
  categories,
  tour,
}: {
  tour: ReactNode;
  categories: string[];
  panels: ReactNode[];
  label: string;
}) {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (location.hash !== "#work") return;
    const previous = getProjectIndex();
    if (previous) queueMicrotask(() => setIndex(previous));
  }, []);
  return (
    <div className="workgrid" data-index={index}>
      <div className="project-list" role="group" aria-label={label}>
        {projectSlugs.map((slug, i) => (
          <button
            key={slug}
            className="switch"
            aria-pressed={index === i}
            aria-controls={slug}
            onClick={() => setIndex(i)}
          >
            <span className="number" aria-hidden="true">
              0{i + 1}
            </span>
            <span>
              {names[i]}
              <small>{categories[i]}</small>
            </span>
            <TbArrowRight className="icon" aria-hidden="true" />
          </button>
        ))}
        {tour}
      </div>
      <div aria-live="polite">
        {panels.map((panel, i) => (
          <div key={projectSlugs[i]} id={projectSlugs[i]} hidden={index !== i}>
            {panel}
          </div>
        ))}
      </div>
    </div>
  );
}
