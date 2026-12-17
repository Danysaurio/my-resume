/**
 * Poses of the scroll-driven robot. The page scroll maps to a "stage" float
 * (0..5, one integer per section in STAGE_SECTIONS); targetPose(stage) gives
 * every part's x/y/rotation/scale/opacity for that point of the story.
 */

export const STAGE_SECTIONS = ["about", "services", "work", "skills", "experience", "contact"] as const;

export type Prop = "x" | "y" | "r" | "s" | "sy" | "o";
export type Values = Record<Prop, number>;
export type Pose = Record<Part, Values>;
type Layer = Partial<Record<Part, Partial<Values>>>;

export const PARTS = [
  "robot", "head", "antenna", "neck",
  "arm-left", "forearm-left", "hand-left", "arm-right", "forearm-right", "hand-right",
  "leg-left", "leg-right", "foot-left", "foot-right", "torso",
  "gears", "wires", "bubble", "screen-glow", "status-light", "eyelid", "shadow",
] as const;
export type Part = (typeof PARTS)[number];
export const PROPS: Prop[] = ["x", "y", "r", "s", "sy", "o"];

const D: Values = { x: 0, y: 0, r: 0, s: 1, sy: 1, o: 1 };
const BASE: Layer = {
  gears: { o: 0 }, wires: { o: 0 }, bubble: { o: 0, s: 0.2 }, "screen-glow": { o: 0 },
  "status-light": { o: 0 }, shadow: { o: 0.3 },
  eyelid: { sy: 0.58 }, // asleep = heavy lid, eye still readable
};
const pose = (...layers: Layer[]): Pose =>
  Object.fromEntries(
    PARTS.map((p) => [p, Object.assign({}, D, BASE[p], ...layers.map((l) => l[p] ?? {}))]),
  ) as Pose;

export const OFF = pose({});
const LOOSE = pose({
  head: { x: 62, y: -46, r: 16 }, neck: { x: -10, y: -34, r: -10 }, antenna: { r: -22 },
  "arm-right": { x: 50, y: 30, r: -36 }, "arm-left": { x: -46, y: 20, r: 30 },
  "forearm-left": { r: -20 }, "forearm-right": { r: 18 },
  "leg-right": { x: 54, y: 16, r: 20 }, "leg-left": { x: -32, y: 24, r: -12 },
  "foot-left": { x: -26, y: 10, r: -12 }, "foot-right": { x: 32, y: 6, r: 9 },
  torso: { x: -6, y: -8, r: -4 }, gears: { o: 1 }, wires: { o: 1 }, shadow: { o: 0 },
});
const AWAKE: Layer = { eyelid: { sy: 0 }, "status-light": { o: 1 } };
const ON = pose(AWAKE, { "screen-glow": { o: 0.16 } });
// Wave like r-5A: viewer-left arm, upper arm out, forearm up, round elbow.
const WAVE = pose(AWAKE, {
  "arm-left": { r: 62 }, "forearm-left": { r: 108 }, "hand-left": { r: -8 }, head: { r: -4 }, robot: { r: 1.5 },
});
const TALK = pose(AWAKE, {
  robot: { x: -62, s: 0.8 }, bubble: { o: 1, s: 0.78, x: -8, y: 6 }, head: { r: 4 },
  "arm-right": { r: -28 }, "forearm-right": { r: -52 },
});
// Keyframes on the stage axis: 0→0.5 the blueprint turns solid, 0.5→1 it falls apart.
const KEYS: [number, Pose][] = [[0, OFF], [0.5, OFF], [1, LOOSE], [2, OFF], [3, ON], [4, WAVE], [5, TALK]];

// Stagger: order parts fly into place (reversed when they come apart).
const ORDER: Part[] = ["leg-left", "leg-right", "foot-left", "foot-right", "torso", "neck", "arm-left", "arm-right", "head"];
const OWNER: Partial<Record<Part, Part>> = {
  antenna: "head", eyelid: "head",
  "forearm-left": "arm-left", "hand-left": "arm-left", "forearm-right": "arm-right", "hand-right": "arm-right",
};
const SPREAD = 0.35;
const delayOf = (p: Part) => {
  const k = ORDER.indexOf(OWNER[p] ?? p);
  return k < 0 ? 0 : (k / (ORDER.length - 1)) * SPREAD;
};

export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const near = (st: number, i: number, w = 1) => clamp(1 - Math.abs(st - i) / w, 0, 1);

export function targetPose(st: number): Pose {
  let k = 0;
  while (k < KEYS.length - 2 && st > KEYS[k + 1][0]) k++;
  const [a0, A] = KEYS[k];
  const [a1, B] = KEYS[k + 1];
  const f = clamp((st - a0) / (a1 - a0), 0, 1);
  const assembling = A === LOOSE && B === OFF;
  const exploding = A === OFF && B === LOOSE;
  const out = {} as Pose;
  for (const p of PARTS) {
    let t = f;
    if (assembling || exploding) {
      const d = assembling ? delayOf(p) : SPREAD - delayOf(p);
      t = clamp((f - d) / (1 - SPREAD), 0, 1);
    }
    t = easeInOut(t);
    const v = {} as Values;
    for (const q of PROPS) v[q] = lerp(A[p][q], B[p][q], t);
    out[p] = v;
  }
  return out;
}


/** Spring feel per part: heavier pieces lag a bit more, small ones snap. */
export const MASS: Partial<Record<Part, number>> = {
  head: 1.35, torso: 1.25, robot: 1.2, "leg-left": 1.1, "leg-right": 1.1,
  "hand-left": 0.7, "hand-right": 0.7, antenna: 0.6, eyelid: 0.45, bubble: 0.8,
};
