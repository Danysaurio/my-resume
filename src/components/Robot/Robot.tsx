"use client";

import {
  AnimatePresence,
  animate,
  motion,
  motionValue,
  springValue,
  useAnimationFrame,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
  useVelocity,
  type AnimationPlaybackControls,
  type MotionStyle,
  type MotionValue,
} from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "@/context/LanguageContext";
import RobotModel from "./RobotModel";
import RobotArt, { type ArtPart } from "./RobotArt";
import {
  MASS, OFF, PARTS, PROPS, STAGE_SECTIONS,
  clamp, easeInOut, near, smooth, targetPose,
  type Part, type Prop, type Values,
} from "./robotPoses";

const VB_W = 308.63;
const EYE = { x: 152.15, y: 109.85 };
const FEET = { x: 151.6, y: 394.5 };
const Y0 = 40; // scan range in SVG units
const SCAN_H = 365;

type MV = MotionValue<number>;
const mv = (v = 0) => motionValue(v);

/** Shared with the page: the robot's build stage (0..5) and how far the hero has scrolled away (0..1). */
export const buildStage = motionValue(0);
export const heroProgress = motionValue(0);
export const HERO_SLOT_ID = "robot-hero-slot";

/** Make the robot react from anywhere on the page: a little hop and `text` on its screen. */
export function robotReact(text: string) {
  window.dispatchEvent(new CustomEvent<string>("robot:react", { detail: text }));
}
const CLICK_REPLIES = { en: ["hi!", ":)", "<3", "beep"], es: ["¡hola!", ":)", "<3", "bip"] };

/**
 * Every motion value the robot uses, created once and kept for the component's life.
 * Springs are not destroyed on effect cleanup: StrictMode re-runs effects on the same
 * rig, and they are garbage-collected with it anyway.
 */
function createRig() {
  const target = {} as Record<Part, Record<Prop, MV>>;
  const spring = {} as Record<Part, Record<Prop, MV>>;
  const out = {} as Record<Part, Record<Prop, MV>>;
  for (const p of PARTS) {
    target[p] = {} as Record<Prop, MV>;
    spring[p] = {} as Record<Prop, MV>;
    out[p] = {} as Record<Prop, MV>;
    for (const q of PROPS) {
      target[p][q] = mv(OFF[p][q]);
      spring[p][q] = springValue(target[p][q], { stiffness: 120, damping: 17, mass: MASS[p] ?? 1 });
      out[p][q] = mv(OFF[p][q]);
    }
  }
  const stageTarget = mv(0);
  const r = {
    target, spring, out, stageTarget,
    stage: springValue(stageTarget, { stiffness: 90, damping: 22 }),
    artOpacity: mv(1),
    layer: mv(1),
    hud: mv(0),
    draw: mv(0), // blueprint print progress 0..1, runs once on load
    // hero slot → home column: offset and scale of the robot while it travels
    flyX: mv(), flyY: mv(), flyS: mv(1),
    // pupil follows pointer / idle glances; antenna leans with scroll speed
    pupilT: { x: mv(), y: mv() },
    look: { x: mv(), y: mv() },
    antennaT: mv(),
    exciteT: mv(),
    // one-shot / looping animations (driven by animate())
    hop: mv(), // one-shot reaction (robotReact / click)
    clickable: motionValue<"auto" | "none">("none"),
    blink: mv(), glow: mv(), lightPop: mv(), squash: mv(), bump: mv(), wave: mv(), waveLag: mv(),
    gear1: mv(), gear2: mv(), elbowL: mv(), elbowR: mv(), screenOn: mv(),
    bpY: mv(Y0), bpH: mv(0), robotY: mv(Y0), robotH: mv(0), scanY: mv(Y0), scanO: mv(0),
  };
  const pupil = {
    x: springValue(r.pupilT.x, { stiffness: 220, damping: 20 }),
    y: springValue(r.pupilT.y, { stiffness: 220, damping: 20 }),
  };
  const antenna = springValue(r.antennaT, { stiffness: 90, damping: 7 });
  const excite = springValue(r.exciteT, { stiffness: 160, damping: 16 });

  const styles: Partial<Record<ArtPart, MotionStyle>> = {};
  for (const p of PARTS) {
    const o = out[p];
    styles[p] = { x: o.x, y: o.y, rotate: o.r, scale: o.s, scaleY: o.sy, opacity: o.o };
  }
  styles.pupil = { x: pupil.x, y: pupil.y };
  styles["gear-1"] = { rotate: r.gear1 };
  styles["gear-2"] = { rotate: r.gear2 };
  styles["elbow-left"] = { opacity: r.elbowL };
  styles["elbow-right"] = { opacity: r.elbowR };
  styles.blueprint = { opacity: 1 };

  return {
    ...r, pupil, antenna, excite, styles,
    clip: { bpY: r.bpY, bpH: r.bpH, robotY: r.robotY, robotH: r.robotH },
    scan: { y: r.scanY, opacity: r.scanO } as MotionStyle,
  };
}

type Rig = ReturnType<typeof createRig>;

/**
 * The one robot of the page: a fixed layer on the same `container` + 5-col
 * grid as the sections, in their right 2/5 column (each section leaves it
 * empty with <RobotSlot />). Scroll position → stage → poses → springs.
 */
export default function Robot() {
  const [ready, setReady] = useState(false);
  const [rig] = useState<Rig>(createRig);
  const reduced = useReducedMotion() ?? false;
  const hostRef = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState("");
  const [flash, setFlash] = useState(""); // reaction text, beats the hover label for a moment
  const { lang } = useTranslation();
  const { scrollY } = useScroll();
  const scrollVel = useVelocity(scrollY);
  const live = useRef({ pointer: null as null | { x: number; y: number }, lastMove: 0, on: false, assembled: false });
  const homeRef = useRef<HTMLDivElement>(null);
  const updateRef = useRef<() => void>(() => {});

  // ---- scroll → stage target ----
  useEffect(() => {
    const sections = STAGE_SECTIONS.map((id) => document.getElementById(id));
    const update = () => {
      if (sections.some((s) => !s)) return;
      const mid = window.innerHeight / 2;
      const bounds = sections.map((s) => s!.getBoundingClientRect());
      const c = bounds.map((b) => b.top + b.height / 2);
      let st = c.length - 1;
      if (mid <= c[0]) st = 0;
      else for (let i = 0; i < c.length - 1; i++) {
        if (mid < c[i + 1]) {
          // Cross the half-step at the section edge even when one section is much taller.
          const edge = (bounds[i].bottom + bounds[i + 1].top) / 2;
          const f = mid <= edge
            ? 0.5 * (mid - c[i]) / Math.max(1, edge - c[i])
            : 0.5 + 0.5 * (mid - edge) / Math.max(1, c[i + 1] - edge);
          st = i + (reduced ? (f > 0.5 ? 1 : 0) : smooth(0.12, 0.88, f));
          break;
        }
      }
      rig.stageTarget.set(st);
      if (reduced) rig.stage.jump(st);
      buildStage.set(st);

      // the hero holds the big blueprint; scrolling away flies it into the home column
      const hero = document.getElementById("home")?.getBoundingClientRect();
      const slot = document.getElementById(HERO_SLOT_ID)?.getBoundingClientRect();
      const home = homeRef.current?.getBoundingClientRect();
      const hp = hero ? clamp(-hero.top / (hero.height * 0.85), 0, 1) : 1;
      heroProgress.set(hp);
      const wide = window.matchMedia("(min-width: 768px)").matches;
      const badge = !wide && ready ? document.getElementById("robot-badge")?.getBoundingClientRect() : null;
      const t = reduced ? (hp > 0.5 ? 1 : 0) : easeInOut(hp);
      if (badge && slot && home && home.width > 0) {
        const dock = reduced ? Number(hp > 0.15) : smooth(0, 0.52, hp);
        const width = 37;
        const x = badge.left + (badge.width - width) / 2;
        const y = badge.top + (badge.height - width * 396.66 / VB_W) / 2;
        rig.flyX.set(slot.left - home.left + (x - slot.left) * dock);
        rig.flyY.set(slot.top - home.top + (y - slot.top) * dock);
        rig.flyS.set((slot.width + (width - slot.width) * dock) / home.width);
      } else if (slot && home && home.width > 0 && slot.width > 0) {
        rig.flyX.set((slot.left - home.left) * (1 - t));
        rig.flyY.set((slot.top - home.top) * (1 - t));
        rig.flyS.set(slot.width / home.width + (1 - slot.width / home.width) * t);
      } else { rig.flyX.set(0); rig.flyY.set(0); rig.flyS.set(1); }

      // The mobile mesh docks over the existing Home link, which stays clickable.
      const contact = bounds[bounds.length - 1];
      const out = clamp((contact.bottom / window.innerHeight - 0.25) / 0.35, 0, 1);
      rig.layer.set(badge ? 1 : Math.min(out, wide ? 1 : 1 - smooth(0.15, 0.6, hp)));
      rig.hud.set(wide ? Math.min(out, smooth(0.5, 0.95, hp)) : 0);
    };
    updateRef.current = update;
    update();
    window.addEventListener("resize", update);
    const layout = new ResizeObserver(update);
    for (const section of sections) if (section) layout.observe(section);
    if (homeRef.current) layout.observe(homeRef.current);
    const hero = document.getElementById("home");
    if (hero) layout.observe(hero);
    return () => {
      layout.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [rig, reduced, ready]);
  useMotionValueEvent(scrollY, "change", () => updateRef.current());
  // lean the antenna against the scroll direction; it wobbles back when scrolling stops
  useMotionValueEvent(scrollVel, "change", (v) => rig.antennaT.set(reduced ? 0 : clamp(-v / 90, -24, 24)));

  // ---- reactions: hop + screen text. Fired by robotReact(), a click on the robot, or a language switch ----
  useEffect(() => {
    let timer = 0;
    const onReact = (e: Event) => {
      setFlash((e as CustomEvent<string>).detail);
      clearTimeout(timer);
      timer = window.setTimeout(() => setFlash(""), 1600);
      if (reduced) return;
      animate(rig.hop, [0, 1, 0], { duration: 0.55, ease: "easeOut" });
      animate(rig.bump, [0, 14, -7, 0], { duration: 0.8, ease: "easeOut" });
    };
    window.addEventListener("robot:react", onReact);
    return () => { window.removeEventListener("robot:react", onReact); clearTimeout(timer); };
  }, [rig, reduced]);
  const firstLang = useRef(true);
  useEffect(() => {
    if (firstLang.current) { firstLang.current = false; return; }
    robotReact(lang.toUpperCase());
  }, [lang]);
  const replyRef = useRef(0);
  const onRobotClick = () => {
    const list = CLICK_REPLIES[lang === "es" ? "es" : "en"];
    robotReact(list[replyRef.current++ % list.length]);
  };

  // ---- the blueprint prints itself once, on load ----
  useEffect(() => {
    if (reduced) { rig.draw.jump(1); return; }
    const c = animate(rig.draw, 1, { duration: 2.2, delay: 0.35, ease: "easeInOut" });
    return () => c.stop();
  }, [rig, reduced]);

  // ---- pointer, skills hover, CTA hover ----
  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      live.current.pointer = { x: e.clientX, y: e.clientY };
      live.current.lastMove = performance.now();
      rig.look.x.set(0); rig.look.y.set(0);
    };
    const onOver = (e: Event) => {
      const t = e.target as Element | null;
      const skill = t?.closest?.("[data-robot-skill]");
      setLabel(skill ? skill.getAttribute("data-robot-skill") || skill.textContent || "" : "");
      rig.exciteT.set(t?.closest?.("[data-robot-cta]") ? 1 : 0);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver, { passive: true });
    document.addEventListener("focusin", onOver);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("focusin", onOver);
    };
  }, [rig]);

  // ---- looping and scheduled motion: wave cycle, blinks, idle glances ----
  useEffect(() => {
    if (reduced || ready) return;
    const ctl: AnimationPlaybackControls[] = [];
    // "hi!": three swings, a pause, repeat. The hand trails the forearm.
    const wave = { duration: 1.9, ease: "easeInOut" as const, repeat: Infinity, repeatDelay: 1.1 };
    ctl.push(animate(rig.wave, [0, 1, -0.45, 1, -0.45, 1, 0], wave));
    ctl.push(animate(rig.waveLag, [0, 1, -0.45, 1, -0.45, 1, 0], { ...wave, delay: 0.12 }));
    let timer = 0, glance = 0;
    const awake = () => rig.stage.get() > 2.95;
    const blink = () => {
      if (awake()) {
        ctl.push(animate(rig.blink, [0, 1, 0], { duration: 0.19, times: [0, 0.38, 1], ease: "easeInOut" }));
        if (Math.random() < 0.2) setTimeout(() => animate(rig.blink, [0, 1, 0], { duration: 0.17, times: [0, 0.4, 1] }), 260);
      }
      timer = window.setTimeout(blink, 2200 + Math.random() * 3200);
    };
    const look = () => {
      if (awake() && performance.now() - live.current.lastMove > 2500) {
        const s = { type: "spring" as const, stiffness: 300, damping: 24 };
        animate(rig.look.x, (Math.random() * 2 - 1) * 8, s);
        animate(rig.look.y, (Math.random() * 2 - 1) * 4, s);
      }
      glance = window.setTimeout(look, 1400 + Math.random() * 2200);
    };
    timer = window.setTimeout(blink, 2500);
    glance = window.setTimeout(look, 3000);
    return () => { clearTimeout(timer); clearTimeout(glance); ctl.forEach((c) => c.stop()); };
  }, [rig, reduced, ready]);

  // ---- per frame: pose targets, then the layered motion on top ----
  useAnimationFrame((time) => {
    const host = hostRef.current;
    if (!host || host.getClientRects().length === 0 || rig.layer.get() === 0) return; // faded out (mobile past the hero, or after Contact)
    const st = reduced ? rig.stageTarget.get() : rig.stage.get();
    const T = time / 1000;
    const L = live.current;

    // story events, fired once when the scroll crosses a point
    if (!reduced) {
      if (!L.assembled && st > 1.9) {
        L.assembled = true; // last piece lands: the body clanks, the antenna boings
        animate(rig.squash, [0, -0.045, 0.02, 0], { duration: 0.5, ease: "easeOut" });
        animate(rig.bump, [0, 16, -8, 0], { duration: 0.8, ease: "easeOut" });
      } else if (L.assembled && st < 1.7) L.assembled = false;
      if (!L.on && st > 2.55) {
        L.on = true; // power on: screen stutters, light pops, eye looks around
        animate(rig.glow, [0, 0.55, 0.05, 0.45, 0.08, 0.6, 0], { duration: 0.75, ease: "linear" });
        animate(rig.lightPop, [0, 1.5, 1], { duration: 0.45, delay: 0.45, ease: "easeOut" });
        animate(rig.look.x, [0, -8, 8, 0], { duration: 1.3, delay: 0.7, ease: "easeInOut" });
      } else if (L.on && st < 2.4) {
        L.on = false;
        animate(rig.lightPop, 0, { duration: 0.25 });
      }
    } else rig.lightPop.set(st > 2.5 ? 1 : 0);

    if (ready) {
      // Only paint the original scan over the About chapter. Skip the SVG spring rig in 3D.
      rig.clickable.set(rig.layer.get() > 0.5 && (window.innerWidth >= 768 || heroProgress.get() < 0.08) ? "auto" : "none");
      const scan = reduced ? 1 : smooth(0.58, 0.98, heroProgress.get());
      rig.robotH.set(0);
      rig.bpY.set(Y0);
      rig.bpH.set(SCAN_H * scan);
      rig.scanO.set(scan > 0 && scan < 1 ? 1 : 0);
      rig.scanY.set(Y0 + SCAN_H * scan);
      return;
    }

    const tp = targetPose(st);
    const cur = {} as Record<Part, Values>;
    for (const p of PARTS) {
      const v = {} as Values;
      for (const q of PROPS) {
        rig.target[p][q].set(tp[p][q]);
        v[q] = reduced ? tp[p][q] : rig.spring[p][q].get();
      }
      cur[p] = v;
    }

    const alive = reduced ? 0 : 1;
    const awake = smooth(2.35, 2.95, st);
    cur["screen-glow"].o = Math.max(cur["screen-glow"].o, rig.glow.get());
    cur["status-light"].s *= rig.lightPop.get();
    cur["status-light"].o *= alive ? 0.72 + 0.28 * Math.sin(T * 3) : 1;
    // idle: breathing, bob, a slow head sway, assembled stages only
    const idle = alive * smooth(1.6, 2, st);
    cur.robot.y += Math.sin(T * 2) * 1.5 * idle;
    cur.robot.sy *= 1 + rig.squash.get();
    cur.torso.sy *= 1 + Math.sin(T * 2 + 0.6) * 0.006 * idle;
    cur.head.r += Math.sin(T * 1.1) * 1.2 * idle + rig.pupil.x.get() * 0.35 * awake;
    // loose parts drift
    const loose = alive * near(st, 1, 0.6);
    (["head", "arm-right", "arm-left", "leg-right", "leg-left", "foot-left", "foot-right", "torso", "neck"] as Part[]).forEach((p, k) => {
      cur[p].y += Math.sin(T * 1.2 + k * 1.3) * 3.5 * loose;
      cur[p].r += Math.sin(T * 0.9 + k * 1.7) * 2.5 * loose;
    });
    // wave (gated to the Experience stage)
    const w = alive * smooth(3.55, 3.95, st) * (1 - smooth(4.2, 4.6, st));
    cur["arm-left"].r += rig.wave.get() * 3 * w;
    cur["forearm-left"].r += rig.wave.get() * 18 * w;
    cur["hand-left"].r += rig.waveLag.get() * 13 * w;
    // reaction hop: up on its toes, arms out
    const hop = rig.hop.get() * alive;
    cur.robot.y -= hop * 14;
    cur["arm-left"].r += 22 * hop; cur["arm-right"].r -= 22 * hop;
    // CTA hover: excited hops, arms up
    const ex = rig.excite.get() * near(st, 5, 0.5) * alive;
    cur.robot.y -= Math.abs(Math.sin(T * 8)) * 7 * ex;
    cur["arm-left"].r += 35 * ex; cur["arm-right"].r -= 35 * ex;
    cur["forearm-left"].r += 20 * ex; cur["forearm-right"].r -= 20 * ex;
    cur.antenna.r += (rig.antenna.get() + rig.bump.get()) * alive;
    cur.bubble.r += Math.sin(T * 2.2) * 1.5 * near(st, 5, 0.5) * alive;
    cur.eyelid.sy = Math.max(cur.eyelid.sy, rig.blink.get());

    for (const p of PARTS) for (const q of PROPS) rig.out[p][q].set(q === "o" ? clamp(cur[p][q], 0, 1) : cur[p][q]);
    rig.elbowL.set(clamp((Math.abs(cur["forearm-left"].r) - 6) / 20, 0, 1));
    rig.elbowR.set(clamp((Math.abs(cur["forearm-right"].r) - 6) / 20, 0, 1));
    if (alive && cur.gears.o > 0.01) { rig.gear1.set(T * 50); rig.gear2.set(-T * 70); }
    rig.screenOn.set(awake > 0.5 ? 1 : 0);
    rig.clickable.set(awake > 0.5 && rig.layer.get() > 0.5 ? "auto" : "none");

    // pupil target: toward the pointer, or an idle glance
    let tx = rig.look.x.get(), ty = rig.look.y.get();
    if (L.pointer && awake > 0.5 && performance.now() - L.lastMove < 2500) {
      const b = host.getBoundingClientRect(), k = b.width / VB_W;
      const s = cur.robot.s;
      const ex2 = b.left + (FEET.x + (EYE.x - FEET.x) * s + cur.robot.x) * k;
      const ey2 = b.top + (FEET.y + (EYE.y - FEET.y) * s + cur.robot.y) * k;
      const dx = L.pointer.x - ex2, dy = L.pointer.y - ey2, d = Math.hypot(dx, dy) || 1;
      const m = Math.min(1, d / 320) * 10;
      tx = (dx / d) * m; ty = (dy / d) * m;
    }
    rig.pupilT.x.set(awake > 0.5 ? tx : 0);
    rig.pupilT.y.set(awake > 0.5 ? ty : 0);
    if (reduced) { rig.pupil.x.jump(rig.pupilT.x.get()); rig.pupil.y.jump(rig.pupilT.y.get()); }

    // blueprint → robot: the first scan prints the blueprint, a second pass turns it solid
    const draw = rig.draw.get();
    const reveal = reduced ? (st >= 0.5 ? 1 : 0) : easeInOut(smooth(0.05, 0.5, st));
    const drawY = Y0 + SCAN_H * draw, revealY = Y0 + SCAN_H * reveal;
    rig.bpY.set(revealY);
    rig.bpH.set(Math.max(0, drawY - revealY));
    if (reveal >= 1) { rig.robotY.set(-2000); rig.robotH.set(5000); }
    else { rig.robotY.set(Y0); rig.robotH.set(SCAN_H * reveal); }
    const scanning = draw < 1 ? drawY : reveal > 0 && reveal < 1 ? revealY : null;
    rig.scanO.set(scanning === null || reduced ? 0 : 1);
    if (scanning !== null) rig.scanY.set(scanning);
  });

  const shown = flash || label;
  const fit = shown ? Math.min(11, 74 / (shown.length * 0.62)) : 11;
  const screen = (
    <motion.g style={{ opacity: rig.screenOn }}>
      <AnimatePresence mode="popLayout">
        {shown && (
          <motion.text
            key={shown}
            x={152.2}
            y={224}
            textAnchor="middle"
            fontFamily="ui-monospace,monospace"
            fontSize={fit}
            fontWeight={700}
            fill="#7dffa8"
            // on SVG, Motion's `y` is a translate offset (the y attribute above stays put)
            initial={{ opacity: 0, y: 9 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -9 }}
            transition={{ type: "spring", stiffness: 420, damping: 30 }}
          >
            {shown}
          </motion.text>
        )}
      </AnimatePresence>
    </motion.g>
  );

  return (
    <div data-robot-view={ready ? "3d" : "svg"} className={`pointer-events-none fixed inset-x-0 top-14 bottom-0 ${ready ? "z-[51] md:z-10" : "z-10"}`}>
      <div className="container mx-auto h-full grid grid-cols-5 gap-4">
        <div className="col-start-4 col-span-2 flex flex-col items-center justify-center gap-6">
          {/* home box: measured untransformed; the robot flies from the hero slot into it */}
          <div ref={homeRef} className={`w-[min(78%,360px,50vh)] ${ready ? "md:mb-11" : ""}`}>
            <motion.div
              ref={hostRef}
              style={{ opacity: rig.layer, x: rig.flyX, y: rig.flyY, scale: rig.flyS, transformOrigin: "0 0", pointerEvents: rig.clickable }}
              onClick={ready ? undefined : onRobotClick}
              className="relative cursor-pointer"
            >
              <motion.div aria-hidden="true" style={{ opacity: rig.artOpacity }}>
                <RobotArt styles={rig.styles} clip={rig.clip} scan={rig.scan} screen={screen} className="w-full h-auto overflow-visible" />
              </motion.div>
              <RobotModel
                ready={ready} onReady={setReady} reduced={reduced} stage={rig.stage}
                hero={heroProgress} layer={rig.layer} artOpacity={rig.artOpacity}
                speed={scrollVel} hop={rig.hop} tilt={rig.antenna} bump={rig.bump}
                excitement={rig.excite} squash={rig.squash} glow={rig.glow}
                flash={flash} label={label}
              />
            </motion.div>
          </div>
          <BuildProgress opacity={rig.hud} />
        </div>
      </div>
    </div>
  );
}

/** Under the robot: how far it is built, one link per stage section. */
function BuildProgress({ opacity }: { opacity: MV }) {
  const { t } = useTranslation();
  const steps = (t("robot.steps") as string[] | undefined) ?? [];
  const [st, setSt] = useState(0);
  useMotionValueEvent(buildStage, "change", setSt);
  const visible = useTransform(opacity, (o) => (o > 0.05 ? "auto" : "none"));
  const now = Math.round(st);
  const complete = now === STAGE_SECTIONS.length - 1;
  return (
    <motion.nav
      aria-label={t("robot.progress") as string}
      style={{ opacity, pointerEvents: visible }}
      className="hidden md:flex flex-col items-center gap-2 display text-[0.7rem] tracking-[0.16em] uppercase"
    >
      <span className="text-[#7fa6e0]">
        {t("robot.progress") as string} {Math.round((st / (STAGE_SECTIONS.length - 1)) * 100)}% · {String(now + 1).padStart(2, "0")} {steps[now]}
      </span>
      <span className="flex gap-1.5">
        {STAGE_SECTIONS.map((id, i) => (
          <a
            key={id}
            href={`#${id}`}
            aria-label={`${String(i + 1).padStart(2, "0")} ${steps[i] ?? ""}`}
            aria-current={i === now ? "step" : undefined}
            className="py-3"
          >
            {/* at 100% the bars light up once, left to right */}
            <motion.span
              animate={complete ? { scaleY: [1, 2.8, 1] } : { scaleY: 1 }}
              transition={complete ? { duration: 0.5, delay: i * 0.07, ease: "easeOut" } : { duration: 0.2 }}
              className={`block h-1 w-7 rounded-full transition-colors duration-300 ${
                i < now ? "bg-[#7fa6e0]" : i === now ? "bg-[#FFF170]" : "bg-white/15"
              }`}
            />
          </a>
        ))}
      </span>
    </motion.nav>
  );
}

/** Step eyebrow above a stage section's heading: "Step 03 / 06 · Assembly". */
export function StepLabel({ index, className = "" }: { index: number; className?: string }) {
  const { t } = useTranslation();
  const steps = (t("robot.steps") as string[] | undefined) ?? [];
  return (
    <p className={`display flex items-center gap-3 text-xs tracking-[0.18em] uppercase text-[#7fa6e0] mb-3 justify-center md:justify-start ${className}`}>
      <span aria-hidden="true" className="h-px w-7 bg-current" />
      {t("robot.step") as string} {String(index + 1).padStart(2, "0")} / {String(STAGE_SECTIONS.length).padStart(2, "0")} · {steps[index]}
    </p>
  );
}

/** Reserves the right 2/5 column in a section for the fixed robot. */
export function RobotSlot() {
  return <div aria-hidden="true" className="hidden md:block md:col-span-2" />;
}
