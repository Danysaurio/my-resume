"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  type MotionValue,
} from "framer-motion";
import {
  HiArrowUp,
  HiArrowPath,
  HiHandRaised,
  HiPause,
  HiPlay,
  HiCube,
} from "react-icons/hi2";
import { useTranslation } from "@/context/LanguageContext";
import { clamp, near, smooth } from "./robotPoses";
import type { Gesture, RobotRenderer } from "./robot3D";
import { projectReactions as projects } from "./projectReactions";
import { ProjectItems, ProjectToken } from "./ProjectItems";

type Signal = MotionValue<number>;
interface Props {
  stage: Signal;
  hero: Signal;
  layer: Signal;
  artOpacity: Signal;
  speed: Signal;
  hop: Signal;
  tilt: Signal;
  bump: Signal;
  excitement: Signal;
  squash: Signal;
  glow: Signal;
  flash: string;
  label: string;
  reduced: boolean;
  ready: boolean;
  onReady: (ready: boolean) => void;
}
const poses = {
  jump: 1220,
  spin: 1770,
  wave: 1780,
  scan: 960,
  pulse: 970,
  ticket: 1100,
  party: 1100,
  code: 950,
  power: 800,
};
const moves = ["jump", "spin", "wave"] as const;
const icons = [HiArrowUp, HiArrowPath, HiHandRaised];
export default function RobotModel(props: Props) {
  const { t } = useTranslation();
  const { ready, onReady, reduced, artOpacity } = props;
  const canvas = useRef<HTMLCanvasElement>(null);
  const view = useRef<RobotRenderer | null>(null);
  const opacity = useMotionValue(0);
  const [paused, setPaused] = useState(false);
  const [loose, setLoose] = useState(false);
  const [active, setActive] = useState("");
  const [off, setOff] = useState(false);
  const still = paused || reduced;
  const state = useRef({
    started: 0,
    stage: -1,
    compact: false,
    rot: 0,
    pointerX: 0,
    pointerY: 0,
    lastMove: -Infinity,
    look: [0, 0] as [number, number],
    drag: null as null | { x: number; rot: number },
    moved: false,
    step: 0,
    project: "",
    active: "",
    off: false,
    employer: "",
    velocity: 0,
    manual: null as number | null,
    progress: 0,
    pose: null as Gesture | null,
    from: 0,
    nextWave: 0,
    dirty: true,
    lastDraw: 0,
  });
  function play(pose: Gesture) {
    const s = state.current;
    s.from = performance.now();
    s.pose = pose;
    s.dirty = true;
    s.nextWave = s.from + 4300;
  }
  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    let controller: AbortController;
    const cleanup = () => {
      controller.abort();
      view.current?.dispose();
      view.current = null;
      opacity.set(0);
      artOpacity.set(1);
    };
    const load = async () => {
      controller = new AbortController();
      const { signal } = controller;
      try {
        const { createRobot } = await import("./robot3D");
        if (signal.aborted) return;
        const renderer = await createRobot(el, signal);
        if (signal.aborted) {
          renderer.dispose();
          return;
        }
        view.current = renderer;
        const s = state.current;
        s.started = performance.now();
        s.dirty = true;
        onReady(true);
      } catch (error) {
        if (!signal.aborted)
          console.warn("DZ-01: using the SVG fallback", error);
      }
    };
    const lost = (e: Event) => {
      e.preventDefault();
      cleanup();
      onReady(false);
    };
    void load();
    el.addEventListener("webglcontextlost", lost);
    el.addEventListener("webglcontextrestored", load);
    return () => {
      el.removeEventListener("webglcontextlost", lost);
      el.removeEventListener("webglcontextrestored", load);
      cleanup();
    };
  }, [artOpacity, onReady, opacity]);

  useEffect(() => {
    if (!ready) return;
    const s = state.current;
    const media = window.matchMedia("(max-width: 767px)");
    const resize = () => {
      s.compact = media.matches;

      s.dirty = true;
      view.current?.resize();
    };
    resize();
    const jobs = Array.from(
      document.querySelectorAll<HTMLElement>("[data-robot-job]"),
    );
    const cards = Array.from(
      document.querySelectorAll<HTMLElement>("[data-robot-project]"),
    );
    const nearest = (items: HTMLElement[]) => {
      let closest: HTMLElement | undefined,
        best = Infinity;
      for (const el of items) {
        const rect = el.getBoundingClientRect();
        const distance = Math.abs(
          rect.top + rect.height / 2 - window.innerHeight / 2,
        );
        if (
          rect.top < window.innerHeight &&
          rect.bottom > 0 &&
          distance < best
        ) {
          best = distance;
          closest = el;
        }
      }
      return closest;
    };
    const choose = (host: string) => {
      if (s.project === host) return;
      s.project = host;
      if (projects[host] && s.stage === 2) play(projects[host][0]);
      s.dirty = true;
    };
    // A focused link or a hovered card wins over the geometric midpoint
    // of a two-column row. Release the selection once it leaves the viewport.
    let selected: HTMLElement | null = null;
    let waitingForFocusScroll = false;
    const updateContent = () => {
      const st = props.stage.get();
      if (st > 1 && st < 3) {
        if (selected) {
          const rect = selected.getBoundingClientRect();
          if (rect.bottom >= 56 && rect.top <= innerHeight) {
            waitingForFocusScroll = false;
          } else if (
            !waitingForFocusScroll ||
            !selected.contains(document.activeElement)
          ) {
            selected = null;
          }
        }
        choose((selected ?? nearest(cards))?.dataset.robotProject ?? "");
      }
      if (st > 3) s.employer = nearest(jobs)?.dataset.robotJob ?? "";
      s.dirty = true;
    };
    const scroll = () => {
      s.manual = null;
      updateContent();
    };
    const over = (e: Event) => {
      const card = (e.target as Element)?.closest?.<HTMLElement>(
        "[data-robot-project]",
      );
      if (card) {
        waitingForFocusScroll = e.type === "focusin";
        selected = card;
        choose(card.dataset.robotProject || "");
      }
    };
    const point = (e: globalThis.PointerEvent) => {
      if (e.pointerType === "touch") return;
      s.pointerX = e.clientX;
      s.pointerY = e.clientY;
      s.lastMove = performance.now();
    };
    scroll();
    // Springs continue to settle after the final scroll event.
    let chapter = Math.round(props.stage.get());
    const unsubscribe = props.stage.on("change", (value) => {
      if (Math.round(value) !== chapter) {
        chapter = Math.round(value);
        updateContent();
      }
    });
    window.addEventListener("resize", resize);
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("pointermove", point, { passive: true });
    document.addEventListener("pointerover", over);
    document.addEventListener("focusin", over);
    return () => {
      unsubscribe();
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("pointermove", point);
      document.removeEventListener("pointerover", over);
      document.removeEventListener("focusin", over);
    };
  }, [ready, props.stage]);
  useEffect(() => {
    state.current.dirty = true;
  }, [props.label, props.flash, still]);
  useAnimationFrame((_, dt) => {
    const renderer = view.current,
      s = state.current;
    if (!renderer || !ready || document.hidden) return;
    const hidden =
      props.layer.get() < 0.2 || (s.compact && props.hero.get() > 0.08);
    if (hidden !== s.off) {
      s.off = hidden;
      setOff(hidden);
    }
    if (props.layer.get() <= 0) return;
    const now = performance.now();
    const hp = props.hero.get(),
      stage = props.stage.get(),
      section = hp < 0.62 ? -1 : Math.round(stage);
    if (section !== s.stage) {
      s.stage = section;
      s.pose = null;
      s.dirty = true;
      s.manual = null;
      if (section === 2) play(projects[s.project]?.[0] ?? "power");
      if (section === 3) play("power");
      if (section === 4 || section === 5) play("wave");
    }
    const host = section === 2 ? s.project : "";
    if (s.active !== host) {
      s.active = host;
      setActive(host);
    }
    if (!still && section === 4 && now > s.nextWave) play("wave");
    // Keep the blueprint as the About chapter. Return to the mesh before the parts separate.
    const blueprint =
      s.compact || s.manual !== null || s.pose
        ? 0
        : smooth(0.62, 0.95, hp) * (1 - smooth(0.04, 0.46, stage));
    const mix = still
      ? 1
      : Math.min(smooth(0, 270, now - s.started), 1 - blueprint);
    opacity.set(mix);
    artOpacity.set(1 - mix);
    if (!mix || (!s.dirty && still)) return;
    // Never allocate a full-size buffer for the mobile navigation badge.
    if (s.dirty && (hp === 0 || hp === 1)) renderer.resize();
    if (!still && now - s.lastDraw < (s.compact && hp > 0.85 ? 40 : 14)) return;
    const elapsed = Math.min(90, now - s.lastDraw || dt);
    s.lastDraw = now;
    s.dirty = false;
    const target =
      s.manual ?? 1 - smooth(0.2, 1, stage) * (1 - smooth(1, 1.95, stage));
    const assembling = hp < 0.3 && now - s.started < 1150 && s.manual === null;
    s.progress = still
      ? 1
      : assembling
        ? smooth(0, 1150, now - s.started)
        : s.progress +
          (target - s.progress) *
            (1 - Math.exp(-elapsed / (s.manual === null ? 82 : 260)));
    const split = s.progress < 0.5;
    if (split !== loose) setLoose(split);
    s.velocity +=
      (clamp(props.speed.get() / 2300, -1, 1) - s.velocity) *
      (1 - Math.exp(-elapsed / 100));
    const point = now - s.lastMove < 2600;
    let x = Math.sin(now * 0.0012) * 3,
      y = Math.cos(now * 0.001) * 1.4;
    if (point && canvas.current) {
      const r = canvas.current.getBoundingClientRect();
      const dx = s.pointerX - r.left - r.width / 2,
        dy = s.pointerY - r.top - r.height * 0.35,
        d = Math.max(160, Math.hypot(dx, dy));
      x = (dx * 8) / d;
      y = (dy * 7) / d;
    }
    const follow = 1 - Math.exp(-elapsed / 70);
    s.look[0] += (x - s.look[0]) * follow;
    s.look[1] += (y - s.look[1]) * follow;
    const phase = s.pose ? clamp((now - s.from) / poses[s.pose], 0, 1) : 1;
    if (phase === 1 || still) s.pose = null;
    const project = section === 2 ? projects[s.project] : undefined;
    const lcd =
      props.flash ||
      (section === 3 && props.label) ||
      project?.[1] ||
      (section === 4 ? s.employer : section === 5 ? t("robot.hello") : "");
    const blinkTime = (now - s.started) % 3400;
    const blink = blinkTime < 165 ? Math.sin((Math.PI * blinkTime) / 165) : 0;
    renderer.draw({
      time: now,
      paused: still,
      stage,
      progress: s.progress,
      phase,
      pose: s.pose,
      rotation: s.rot,
      speed: still ? 0 : s.velocity,
      look: still ? [0, 0] : s.look,
      blink: still ? 0 : blink,
      color: project?.[2] ?? "#80ffd3",
      lcd,
      tilt: still ? 0 : (props.tilt.get() + props.bump.get()) * 0.014,
      excitement: still ? 0 : props.excitement.get() * near(stage, 5, 0.65),
      hop: still ? 0 : props.hop.get(),
      squash: still ? 0 : props.squash.get(),
      glow: still ? 0 : props.glow.get(),
    });
  });
  function startDrag(e: PointerEvent<HTMLButtonElement>) {
    if (e.button !== 0) return;
    const s = state.current;
    s.moved = false;
    s.drag = { x: e.clientX, rot: s.rot };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function drag(e: PointerEvent<HTMLButtonElement>) {
    const s = state.current;
    if (!s.drag) return;
    const x = e.clientX - s.drag.x;
    if (Math.abs(x) > 4) s.moved = true;
    if (s.moved) {
      s.rot =
        s.drag.rot +
        (x * 2 * Math.PI) /
          Math.max(160, e.currentTarget.getBoundingClientRect().width);
      s.dirty = true;
    }
  }
  return (
    <>
      <motion.canvas
        aria-hidden="true"
        ref={canvas}
        style={{ opacity }}
        className="absolute pointer-events-none max-w-none w-[194%] aspect-square -left-[47%] top-1/2 -translate-y-1/2"
      />
      {ready && !off && (
        <>
          {active && <ProjectToken host={active} still={still} />}
          <button
            type="button"
            className="absolute inset-0 w-full cursor-grab active:cursor-grabbing touch-pan-y rounded-3xl focus-visible:outline-2 focus-visible:outline-yellow-200"
            aria-label={t("robot.rotate")}
            title={t("robot.rotate")}
            onPointerDown={startDrag}
            onPointerMove={drag}
            onLostPointerCapture={() => {
              state.current.drag = null;
            }}
            onClick={(e) => {
              const s = state.current;
              if (s.moved && e.detail) return;
              if (still) {
                s.rot += Math.PI / 4;
                s.dirty = true;
                return;
              }
              s.manual = 1;
              play(moves[s.step++ % 3]);
            }}
            onKeyDown={(e) => {
              if (!["ArrowLeft", "ArrowRight", "Home"].includes(e.key)) return;
              e.preventDefault();
              const s = state.current;
              s.rot =
                e.key === "Home"
                  ? 0
                  : s.rot + ((e.key === "ArrowRight" ? 1 : -1) * Math.PI) / 6;
              s.dirty = true;
            }}
          />
          {!reduced && (
            <button
              type="button"
              className="absolute right-0 top-0 p-3 text-[#b5d5f5] md:hidden"
              aria-label={t(paused ? "robot.resume" : "robot.pause")}
              onClick={() => setPaused(!paused)}
            >
              {paused ? <HiPlay size={20} /> : <HiPause size={20} />}
            </button>
          )}
          {(!reduced || active) && (
            <div
              className="absolute top-full left-1/2 -translate-x-1/2 mt-1 hidden md:flex items-center text-[#b5d5f5]"
              role="group"
              aria-label={t("robot.controls")}
            >
              <ProjectItems
                active={active}
                still={still}
                onSelect={(host) => {
                  const item = document.querySelector<HTMLElement>(
                    '[data-robot-project="' + host + '"]',
                  );
                  if (!item) return;
                  item.querySelector("a")?.focus({ preventScroll: true });
                  item.scrollIntoView({
                    block: "center",
                    behavior: still ? "instant" : "smooth",
                  });
                }}
              />
              {!paused && !active && (
                <>
                  <button
                    className="p-3 hover:text-[#fff170]"
                    title={t(loose ? "robot.build" : "robot.split")}
                    aria-label={t(loose ? "robot.build" : "robot.split")}
                    onClick={() => {
                      const s = state.current;
                      s.manual = loose ? 1 : 0;
                      s.pose = null;
                      s.dirty = true;
                    }}
                  >
                    <HiCube size={20} />
                  </button>
                  {moves.map((m, i) => {
                    const Icon = icons[i];
                    return (
                      <button
                        key={m}
                        title={t("robot." + m)}
                        aria-label={t("robot." + m)}
                        className="p-3 hover:text-[#fff170]"
                        onClick={() => {
                          state.current.manual = 1;
                          play(m);
                        }}
                      >
                        <Icon size={20} />
                      </button>
                    );
                  })}
                </>
              )}
              {!reduced && (
                <button
                  className="p-3 hover:text-[#fff170]"
                  aria-label={t(paused ? "robot.resume" : "robot.pause")}
                  title={t(paused ? "robot.resume" : "robot.pause")}
                  onClick={() => setPaused(!paused)}
                >
                  {paused ? <HiPlay size={20} /> : <HiPause size={20} />}
                </button>
              )}
            </div>
          )}
        </>
      )}
    </>
  );
}
