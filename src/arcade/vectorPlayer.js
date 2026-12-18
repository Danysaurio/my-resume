import { art } from "./vectorArt";
const field = document.querySelector(".field"),
  fixed = field.closest("[data-project]")?.dataset.project;
const view = document.createElementNS("http://www.w3.org/2000/svg", "svg");
view.id = "dz-view";
view.setAttribute("viewBox", "0 0 960 960");
view.setAttribute("aria-hidden", "true");
view.style.overflow = "visible";

const { sin, cos, PI } = Math;
let latest,
  angle = 0,
  selected,
  entered,
  nodes;
function tr(name, x = 0, y = 0, r = 0, k = 1, l = k) {
  const node = nodes[name];
  if (!node) return;
  node.setAttribute(
    "transform",
    "translate(" +
      x.toFixed(2) +
      " " +
      y.toFixed(2) +
      ") rotate(" +
      r.toFixed(2) +
      ") scale(" +
      k.toFixed(4) +
      " " +
      l.toFixed(4) +
      ")",
  );
}
const clamp = (x) => Math.min(1, Math.max(0, x));
const ease = (x) => {
  x = clamp(x);
  return x * x * (3 - 2 * x);
};
const rad = PI / 180;
const lerp = (a, b, t) => a + (b - a) * t;
let lastPose,
  previous = {},
  targets = {},
  blendStart = -Infinity;
function draw(s) {
  latest = s;
  const id = fixed || s.project || "base",
    base = id === "base",
    chef = id === "menudigitales",
    doc = id === "denticita",
    pos = id === "merkurio",
    host = id === "vicoria",
    dev = id === "ingen";
  if (selected !== id) {
    entered = selected ? s.time : -Infinity;
    selected = id;
    angle = 0;
    view.innerHTML = art(id);
    view.dataset.outfit = id;
    nodes = Object.fromEntries(
      [...view.querySelectorAll("[data-joint]")].map((n) => [
        n.dataset.joint,
        n,
      ]),
    );
  }
  const pose = s.paused ? "" : s.pose || "",
    p = clamp(s.phase || 0),
    t = s.paused ? 0 : s.time / 1000;
  if (lastPose !== pose) {
    previous = { ...targets };
    blendStart = s.time;
    lastPose = pose;
  }
  const blend = s.paused ? 1 : ease((s.time - blendStart) / 146);
  function follow(key, to) {
    const x = lerp(previous[key] ?? to, to, blend);
    targets[key] = x;
    return x;
  }
  const step = (start, end) => ease((p - start) / (end - start));
  const hold = (start, peak, release, rest) =>
    step(start, peak) * (1 - step(release, rest));
  const cue = (name, delay = 0) =>
    pose === name
      ? hold(0.04 + delay, 0.3 + delay, 0.64 + delay, 0.96 + delay)
      : 0;
  const a = cue("role0"),
    b = cue("role1"),
    d = cue("role2"),
    wave = cue("wave"),
    power = cue("power");
  const working = pose.startsWith("role"),
    toss = chef && pose === "role0";
  const pinch = toss ? hold(0.015, 0.14, 0.15, 0.265) : 0,
    flick = toss ? hold(0.145, 0.265, 0.27, 0.42) : 0;
  const catchPan = toss ? hold(0.62, 0.706, 0.715, 0.84) : 0,
    recoil = toss ? hold(0.705, 0.765, 0.78, 0.94) : 0;
  const flight = toss ? clamp((p - 0.265) / 0.441) : 0,
    air = 4 * flight * (1 - flight);
  const lookAhead = working ? hold(0, 0.125, 0.7, 0.92) : 0;
  const dance = host ? b * sin(p * 4 * PI) : 0,
    rock = sin((p - 0.08) * PI * 6);
  const typing = dev ? a * sin(13 * PI * p) : 0;
  const leap = pose === "jump" ? clamp((p - 0.21) / 0.49) : 0,
    jump = 4 * leap * (1 - leap);
  const crouch =
    pose === "jump"
      ? hold(0, 0.145, 0.15, 0.24) +
        0.82 * hold(0.68, 0.76, 0.77, 0.92) -
        0.15 * hold(0.78, 0.89, 0.91, 1)
      : 0;
  const spin = pose === "spin" ? step(0.13, 0.82) : 0;
  const speed = s.paused ? 0 : Math.max(-1, Math.min(1, s.speed)),
    travel = !s.paused && s.mode === 2 ? 0.38 + 0.47 * sin(s.sub * PI) : 0;
  const lift = travel + power * 0.61;
  const progress = s.progress,
    spread = (i) => {
      const f = clamp((progress - i * 0.063) / 0.465);
      return 1 - ease(f) - 0.075 * sin(PI * f) ** 2 * sin(PI * f * 3);
    };
  const v = s.paused ? 1 : clamp((s.time - entered) / 480),
    settle = sin(PI * v * 2) * (1 - v) ** 2;
  const breath = sin(t * 2.42) * 0.8 + sin(t * 3.81) * 0.2,
    sway = sin(t * 1.68) * 0.75 + sin(t * 2.77) * 0.25;
  const weight = follow(
    "shift",
    dance * 28 +
      (chef
        ? 9 * a - 12 * b + 11 * d
        : doc
          ? -10 * a - 7 * b
          : pos
            ? 8 * a - 9 * b
            : host
              ? 12 * a
              : dev
                ? -12 * d + 7 * a
                : 11 * wave) +
      speed * 6,
  );
  const dip = follow(
    "dip",
    crouch * 36 +
      pinch * 22 -
      flick * 15 +
      recoil * 19 +
      6 * doc * b -
      7 * dev * d +
      11 * settle +
      4 * typing -
      10 * Math.abs(dance),
  );
  const bob = dip + 3.5 * breath,
    dx = weight + 3 * sway;
  const lean = follow(
    "lean",
    speed * 5 +
      5 * dance +
      wave * 3 +
      weight * 0.12 +
      2 * pinch -
      3 * flick +
      3 * recoil -
      3 * cue("scan") +
      2 * cue("ticket") -
      5 * doc * a +
      3 * dev * a,
  );
  const zoom = base ? 0.944 : chef ? 0.843 : 0.89;
  const face = sin(angle),
    turn = sin(spin * PI * 2);
  const scale = zoom - 0.17 * (1 - progress);
  tr(
    "root",
    480,
    788 - lift * 64 - 122 * jump,
    0,
    scale * (1 - 0.16 * face * face - 0.71 * turn ** 2),
    scale,
  );
  nodes.root.setAttribute(
    "transform",
    nodes.root.getAttribute("transform") + " translate(-480 -788)",
  );
  // The upper assembly pivots at the hip. Leg lengths compensate for hip travel.
  tr("torso", 480 + dx, 611 + bob, lean);
  nodes.torso.setAttribute(
    "transform",
    nodes.torso.getAttribute("transform") + " translate(-480 -611)",
  );
  for (const k of [-1, 1]) {
    const off = spread(k < 0 ? 0 : 1),
      foot = spread(2);
    const stepUp = Math.max(0, dance * k);
    const stretch = jump * 19 + lift * 9;
    const x = 480 + dx + k * (48 + off * 50),
      y = 611 + bob + 27 * off;
    const endX = 480 + k * (52 + stretch + off * 76 + 18 * stepUp);
    const endY = 756 + foot * 44 - 35 * stepUp - jump * (k < 0 ? 27 : 11);
    const tilt = -Math.atan2(endX - x, endY - y) / rad;
    const length = Math.hypot(endX - x, endY - y) / 145;
    tr("leg" + k, x, y, tilt);
    tr("spring" + k, 0, 0, 0, 1, length);
    tr(
      "shoe" + k,
      0,
      145 * length + foot * 18,
      -tilt + k * (off * 15 + jump * 17 + stepUp * 15),
    );
    tr(
      "jet" + k,
      0,
      52,
      0,
      Math.min(1, (lift + jump) * 3),
      (lift + jump) * (0.85 + 0.09 * sin(t * 42)),
    );
    nodes["jet" + k].setAttribute(
      "transform",
      nodes["jet" + k].getAttribute("transform") + " translate(0 -52)",
    );
  }
  const gazeX = follow(
    "gx",
    lookAhead *
      (chef
        ? pose === "role1"
          ? -10
          : 14
        : doc
          ? -12
          : pos
            ? -8
            : dev
              ? pose === "role0"
                ? 12
                : -12
              : 11) -
      10 * wave,
  );
  const gazeY = follow(
    "gy",
    lookAhead * 10 - 23 * air - 10 * jump - 14 * dev * d,
  );
  const off = spread(7);
  const nod = follow(
    "nod",
    0.7 * lean +
      6 * doc * a -
      4 * wave +
      5 * host * a +
      4 * dance -
      6 * air +
      3 * pinch +
      5 * recoil +
      2 * typing,
  );
  const headAngle = 9 * off + 0.95 * sway + nod + 0.23 * s.look[0] - lean * 0.5;
  const headX = 20 * face + 22 * turn + gazeX * 0.49 + 2 * sway;
  const neckTravel =
    2.8 * sin(t * 2.42 - 0.65) -
    10 * settle +
    gazeY * 0.45 +
    4 * recoil +
    5 * crouch -
    4 * jump;
  // The socket stays on the chest as the spindle follows the chin.
  const neckX = headX - 87 * sin(headAngle * rad);
  tr(
    "neck",
    480,
    449,
    Math.atan2(neckX, 52 - neckTravel) / rad,
    1,
    Math.hypot(neckX, 52 - neckTravel) / 52,
  );
  tr("head", 480 + headX, 316 - 66 * off + neckTravel, headAngle, 0.923);
  const blink = Math.max(
    s.blink,
    toss ? 0.88 * hold(0.7, 0.724, 0.73, 0.766) : 0,
  );
  tr("eye", 12 * face + 11 * turn, 0, 0, 1, 1 - 0.95 * blink);
  const gx = gazeX + s.look[0] * 1.25 + face * 6,
    gy = gazeY + s.look[1] * 1.35;
  const limit = Math.max(1, Math.hypot(gx, gy) / 17);
  tr("pupil", gx / limit, gy / limit);
  tr(
    "antenna",
    0,
    -spread(8) * 20,
    3 * sin(t * 2.42 - 0.9) - 11 * speed + 9 * crouch - 8 * jump + 8 * settle,
  );
  const lcd = s.mode || fixed ? s.lcd || "DZ" : "DZ";
  if (nodes.lcd.textContent !== lcd) {
    nodes.lcd.textContent = lcd;
    nodes.lcd.setAttribute("font-size", Math.min(38, 193 / lcd.length));
  }
  const grips = [],
    angles = [];
  for (const k of [-1, 1]) {
    const left = k < 0,
      arm = spread(left ? 3 : 4),
      fore = spread(left ? 5 : 6);
    const lag = s.paused ? 0 : sin(t * 2.42 - 0.48 + k * 0.25);
    let reach = 177 + lag * 3,
      down = 144 + lag * 4,
      twist = 0;
    if (chef) {
      if (left) {
        reach -= 24 * b + 8 * d;
        down -= 92 * b + 15 * b * rock + 25 * d + 20 * flick;
        twist = 72 * b + 19 * b * sin(6 * PI * p - 0.5) + 9 * a;
      } else {
        reach = 147 + 13 * d + 5 * lag;
        down =
          149 +
          26 * pinch -
          58 * flick -
          39 * catchPan +
          28 * recoil -
          75 * d -
          9 * b +
          lag * 3;
        twist = 6 * pinch - 7 * flick + 6 * recoil - 4 * d;
      }
    } else if (doc) {
      if (left) {
        reach -= 20 * a + 32 * b;
        down -= 77 * a + 96 * b + 55 * d;
        twist = 10 * a + 5 * b * rock;
      } else {
        reach -= 46 * a + 48 * b;
        down -= 43 * a + 22 * b + 7 * b * rock;
        twist = -32 * a - 39 * b + 9 * b * sin(10 * PI * p);
      }
    } else if (pos) {
      if (left) {
        reach -= 32 * a;
        down -= 68 * a + 42 * b + 25 * d;
        twist = 6 * a;
      } else {
        reach -= 20 * a + 15 * d;
        down -= 55 * a + 22 * a * rock + 25 * b + 16 * d;
        twist = -13 * a + 7 * a * rock;
      }
    } else if (host) {
      reach += k * 12 * dance;
      down -= left
        ? 22 * a + 43 * b - 35 * dance + 74 * d
        : 60 * a + 25 * b + 37 * dance + 25 * d;
      twist = left ? 17 * dance - 10 * d : -6 * a + 10 * dance;
    } else if (dev) {
      reach -= left ? 15 * b + 22 * d : 15 * a;
      down -= left ? 20 * a + 37 * b + 86 * d : 32 * a + 6 * typing + 18 * b;
      twist = left ? 9 * b * rock - 6 * d : -6 * a + 2 * typing;
    }
    // Two-link inverse kinematics keeps the wrist attached throughout the stroke.
    let upper, bend;
    if (base) {
      upper =
        23 +
        lag * 1.6 +
        24 * jump +
        24 * power +
        19 * lift +
        31 * cue("party") +
        24 * cue("spin") +
        (left
          ? wave * 58 + cue("scan") * 21 + cue("ticket") * 34
          : cue("pulse") * 45 + cue("code") * 37);
      bend =
        -16 +
        2 * sin(t * 2.42 - 0.9) +
        (left
          ? cue("wave", 0.035) * (89 + 19 * sin(6 * PI * p - 0.8)) +
            cue("scan") * 44 +
            cue("ticket") * 29
          : cue("pulse") * 57 + cue("code") * (64 + 16 * rock));
    } else {
      const distance = Math.min(243, Math.hypot(reach, down));
      bend =
        Math.acos((distance * distance - 94 ** 2 - 150 ** 2) / (2 * 94 * 150)) /
        rad;
      upper =
        (Math.atan2(reach, down) -
          Math.atan2(150 * sin(rad * bend), 94 + 150 * cos(rad * bend))) /
        rad;
    }
    upper = follow("upper" + k, upper) + arm * 18;
    bend = follow("bend" + k, bend) - fore * 29;
    const ax = 480 + k * (105 + 65 * arm),
      ay = 494 - 32 * arm;
    tr("arm" + k, ax, ay, -k * upper);
    tr("fore" + k, 0, 94 + 51 * fore, -k * bend);
    const tilt = follow("twist" + k, twist) - lean;
    tr(
      "tool" + k,
      0,
      150,
      k * (upper + bend) + tilt,
      (chef && !left ? 0.69 : 0.89) * (1 - 0.35 * settle),
    );
    angles.push(tilt * rad);
    grips.push([
      ax + k * (94 * sin(upper * rad) + 150 * sin((upper + bend) * rad)),
      ay + 94 * cos(upper * rad) + 150 * cos((upper + bend) * rad),
    ]);
  }
  // The pizza travels independently of the pan between release and catch.
  const offset =
    flight > 0 && flight < 1
      ? (-58 + 19 * flight + 58 * flick + 39 * catchPan - 28 * recoil) / 0.69
      : 0;
  tr("pizza", 122 - 57 * air, -44 - 235 * air + offset, 360 * ease(flight));
  tr("invite", 0, -76 * cue("role0", 0.035));
  tr(
    "cube",
    0,
    -104 * cue("role2", 0.035) - 5 * breath,
    b * rock * 22 + 6 * sway,
  );
  const sparks = chef
    ? Math.max(b, d)
    : doc || host
      ? d
      : pos
        ? b
        : dev
          ? Math.max(d, b)
          : cue("party");
  for (let i = 0; i < 10; i++) {
    const q = clamp((p - 0.22 - i * 0.023) / 0.49),
      r = sin(q * PI);
    let x = 480 + sin(i * 2.4) * (110 + 240 * q),
      y = 540 + cos(i * 2.4) * 95 - 310 * q + 90 * q * q;
    if (chef && b) {
      x = grips[0][0] + 55 + q * 130;
      y = grips[0][1] - 29 + q * q * 113;
    }
    if (doc) {
      x = grips[0][0] + cos(i * 2.4) * (64 + 42 * q);
      y = grips[0][1] - 50 + sin(i * 2.4) * (70 + 45 * q);
    }
    tr("fx" + i, x, y, i * 43 + q * 90, sparks * r * (chef && b ? 0.32 : 0.92));
  }
  if (pos) {
    // Project the scanner aperture and barcode into the same torso space.
    const tip = (i, x, y) => [
      grips[i][0] + 0.89 * (cos(angles[i]) * x - sin(angles[i]) * y),
      grips[i][1] + 0.89 * (sin(angles[i]) * x + cos(angles[i]) * y),
    ];
    const [x, y] = tip(1, -32, -96),
      [bx, by] = tip(0, 0, -54 + 21 * rock);
    const on = pose === "role0" ? hold(0.26, 0.32, 0.6, 0.68) : 0;
    tr(
      "beam",
      x,
      y,
      Math.atan2(by - y, bx - x) / rad,
      Math.hypot(bx - x, by - y),
      on,
    );
    nodes.beam.style.opacity = on;
  }
  tr(
    "paper",
    0,
    -103,
    -8,
    pos ? Math.min(1, d * 5) : 0,
    pos ? hold(0.19, 0.6, 0.78, 0.99) : 0,
  );
}
export const vectorPlayer = {
  view,
  draw,
  rotate(delta) {
    angle = delta === null ? 0 : angle + delta;
    if (latest) draw(latest);
  },
};
