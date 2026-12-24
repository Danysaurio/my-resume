import { mobileStage } from "@/arcade/mobileStage";
import { colors, pixelPaths } from "./pixels";
import copy from "./content.json";
import { profiles } from "./profiles";
import {
  getProjectIndex,
  rememberProject,
  motionPaused,
  rememberPause,
} from "./session";
import { getImageProps } from "next/image";
import { siteOrigin } from "./site.mjs";
import { roles, roleDurations } from "./roles";
import {
  photos,
  pagePath,
  productUrl,
  labels,
  names,
  projectSlugs,
} from "./projects";
const email = "danyzavala94@gmail.com";
const { LinkedIn: linkedin, GitHub: github } = profiles;
const $ = (q) => document.querySelector(q),
  all = (q) => [...document.querySelectorAll(q)];
const lang = document.documentElement.lang;
let selected = getProjectIndex();
function resume() {
  const t = copy[lang],
    jobs = copy[lang].jobs.filter((j) => j.type === "Work"),
    degree = copy[lang].jobs.at(-1);
  $("#paper").innerHTML =
    `<div class="print-name">Daniel Zavala</div><strong>Senior UI Engineer</strong><p>${t.location}</p><p class="line"><a href="mailto:${email}">${email}</a> · <a href="${siteOrigin}${pagePath(lang,"cv")}">danizavala.com${pagePath(lang,"cv")}</a> · <a href="${linkedin}">LinkedIn</a> · <a href="${github}">GitHub</a></p><h2>${t.skills}</h2><p>${t.print}<br>${t.focus}</p><h2>${t.recent}</h2>${jobs.map((j) => `<h3><small>${j.date}</small>${j.title} · ${j.position}</h3><p>${j.text}</p>`).join("")}<h2>${t.edu}</h2><p>${degree.position}<br>${degree.title} · ${degree.date}</p>`;
}

const reduced = matchMedia("(prefers-reduced-motion:reduce)"),
  mobile = matchMedia("(max-width:780px)");
let paused = motionPaused(reduced.matches),
  mode = 0,
  progress = 0,
  pupil = $("#rb-pupil"),
  eye = $("#rb-eye"),
  head = $("#rb-head"),
  arm = $("#rb-arm-left"),
  front = $("#rb-forearm-left");
const svg = $("#robot-master"),
  bp = $("#rb-blueprint"),
  body = $("#rb-robot");
svg.setAttribute("aria-hidden", "true");
$("#rb-screen-content").innerHTML =
  '<text id="lcd" x="152" y="226" font-size="16" font-family="Space" font-weight="700" text-anchor="middle" fill="#fff170"></text>';
$(".meter").innerHTML = "<i></i>".repeat(10);
const cells = all(".meter i");
const parts = [
  ["leg-left", -42, 16, -12],
  ["leg-right", 42, 16, 12],
  ["foot-left", -44, 12, -10],
  ["foot-right", 44, 12, 10],
  ["torso", 0, -7, -5],
  ["arm-left", -62, 6, 30],
  ["arm-right", 62, 6, -30],
  ["neck", 0, -40, 0],
  ["head", 26, -50, 9],
].map(([key, ...vals]) => [$("#rb-" + key), ...vals]);
const clamp = (n) => Math.min(1, Math.max(n, 0)),
  ease = (n) => n * n * (3 - 2 * n);
const ns = "http://www.w3.org/2000/svg",
  rf = (id) => $("#rb-" + id);
const stage = $(".stage"),
  arc = $("#arc"),
  dial = $("#ticks"),
  lamp = rf("status-light"),
  field = $(".field"),
  hint = $(".tap"),
  scanner = $(".scanner"),
  btn = $(".robot-btn"),
  updateMobileStage = mobileStage(stage),
  screen = $("#lcd"),
  glow = rf("screen-glow");
const jet = (id, x) =>
  `<g id="${id}" transform="translate(${x} 393)" opacity="0"><path fill="#00beff" d="M-15 0H15L10 16H6V29H3V41H-3V29H-7V17H-10Z"/><path fill="#bdffff" d="M-9 0H9L4 11H2V22H-2V11H-5Z"/></g>`;
const flight = document.createElementNS(ns, "g");
flight.id = "flight";
body.before(flight);
flight.innerHTML = jet("jetL", 120) + jet("jetR", 183);
flight.append(body);
const jets = [$("#jetL"), $("#jetR")],
  foreR = rf("forearm-right"),
  antenna = rf("antenna"),
  eyelid = rf("eyelid"),
  elbows = [rf("elbow-left"), rf("elbow-right")];
const easeOut = (t) => 1 - Math.pow(1 - clamp(t), 3),
  lerp = (a, b, t) => a + (b - a) * t,
  seg = (v, l, r) => ease(clamp((v - l) / (r - l)));
const txt = (a, b) => (lang === "es" ? a : b);
let target = 0,
  manual = false,
  prevY = scrollY,
  velocity = 0,
  speed = 0,
  previous = performance.now(),
  stamp = previous,
  scrollTime = -500,
  poseTime = -5000,
  pose = "",
  nowJob = -1,
  jobItems = [],
  lastHud = "",
  lastStep = 0,
  lastBurst = -400,
  compact = false,
  sub = 0,
  blinkAt = previous + 1700,
  blink = 0,
  gestureEnd = 0,
  raf = 0,
  pointer = [0, 0],
  look = [0, 0],
  stopped = false;
const controls = all("[data-move]"),
  meter = $(".meter"),
  prompt = $(".pad span"),
  shapes = ["jump", "spin", "wave"];
const seen = new Set();
const collect = $(".collect"),
  holos = $(".holo");
const pixels = pixelPaths.map((d, index) => {
  const svgEl = document.createElementNS(ns, "svg");
  svgEl.setAttribute("viewBox", "-1 -1 17 17");
  svgEl.setAttribute("fill", colors[index]);
  svgEl.setAttribute("shape-rendering", "crispEdges");
  svgEl.innerHTML = '<path d="' + d + '"/>';
  return svgEl;
});
pixels.forEach((icon, i) => {
  const a = document.createElement("button");
  a.type = "button";
  a.ariaLabel = names[i];
  a.title = names[i];
  a.append(icon.cloneNode(true));
  a.onclick = () => {
    project(i);
    if (mobile.matches) $("#work").scrollIntoView();
  };
  collect.append(a);
});
function collectProject() {
  if (mode !== 1) return;
  const fresh = !seen.has(selected);
  seen.add(selected);
  holos.replaceChildren(pixels[selected].cloneNode(true));
  holos.style.color = colors[selected];
  collect.querySelectorAll("button").forEach((b, i) => {
    b.classList.toggle("found", seen.has(i));
    b.setAttribute("aria-pressed", String(selected === i));
  });
  const str =
    txt("Proyectos explorados", "Projects explored") + " · " + seen.size + "/5";
  collect.ariaLabel = str;
  if (compact) $(".caption b").textContent = seen.size + "/5";
  $(".counter").textContent = str;
  if (fresh && seen.size === 5) {
    bonus(txt("¡Colección completa!", "Collection complete!"));
    pips(52, 32, 22, "#fff170", 1.4);
  }
}

const magic = ["scan", "pulse", "ticket", "party", "code"];
const roleMoves = ["role0", "role1", "role2"];
const poses = {
  ...Object.fromEntries(roleMoves.map((move, i) => [move, roleDurations[i]])),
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
const gears = [rf("gear-1"), rf("gear-2")],
  gearSet = rf("gears"),
  wires = rf("wires"),
  shadow = rf("shadow");
const steps = [0.18, 0.36, 0.51, 0.68, 0.82, 0.98];
const moveLabel = (type) =>
  ({
    jump: txt("Saltar", "Jump"),
    spin: txt("Girar", "Spin"),
    wave: txt("Saludar", "Wave"),
  })[type];
function pips(x, y, count = 12, color = "#fff170", spread = 1) {
  if (paused || document.hidden) return;
  const parent = $(".stars");
  for (let i = 0; i < count; i++) {
    const s = document.createElement("span"),
      a = ((i + 0.3) * Math.PI * 2) / count,
      r = (compact ? 12 : 27) + Math.random() * (compact ? 16 : 54) * spread;
    const dx = Math.cos(a) * r,
      dy = Math.sin(a) * r - (compact ? 6 : 14);
    s.className = "star";
    s.style.cssText =
      "--x:" +
      x +
      "%;--y:" +
      y +
      "%;--s:" +
      (compact ? 4 : 5 + Math.random() * 7) +
      "px;--color:" +
      [color, "#f2fbff", "#73efff"][i % 3];
    parent.append(s);
    const anim = s.animate(
      [
        { transform: "translate(0,0) scale(.4)", opacity: 1 },
        {
          transform:
            "translate(" + dx * 0.75 + "px," + dy * 0.9 + "px) scale(1)",
          opacity: 1,
          offset: 0.46,
        },
        {
          transform: "translate(" + dx + "px," + (dy + 18) + "px) scale(.3)",
          opacity: 0,
        },
      ],
      {
        duration: 410 + Math.random() * 240,
        easing: "cubic-bezier(.15,.62,.44,1)",
      },
    );
    anim.onfinish = () => s.remove();
  }
}
function bonus(text) {
  if (paused || compact) return;
  $(".flare")?.remove();
  const s = document.createElement("span");
  s.className = "flare";
  s.textContent = text;
  $(".stars").append(s);
  s.animate(
    [
      { transform: "translate(-50%,12px)", opacity: 0 },
      { transform: "translate(-50%,-10px)", opacity: 1, offset: 0.18 },
      { transform: "translate(-50%,-18px)", opacity: 1, offset: 0.65 },
      { transform: "translate(-50%,-35px)", opacity: 0 },
    ],
    { duration: 940 },
  ).onfinish = () => s.remove();
}
function play(type) {
  if (paused) return;
  pose = type;
  poseTime = performance.now();
  gestureEnd = poseTime + poses[type];
  wake();
  if (type === "party" || type === "wave") {
    pips(28, 33, 12, colors[3]);
    pips(72, 33, 12, colors[3]);
  }
  if (type === "spin") pips(50, 51, 18, colors[4], 1.4);
  if (type === "jump" || type === "power") pips(50, 88, 14, "#fff170", 1.4);
  if (magic.includes(type)) {
    pips(52, 54, 14, colors[selected]);
    bonus(names[selected]);
  }
  if (type === "power") bonus(txt("¡Energía al 100%!", "Fully charged!"));
  if (shapes.includes(type)) prompt.textContent = moveLabel(type) + "!";
}
function introduceProject() {
  if (paused) return;
  if (!window.dzRender) {
    play(magic[selected]);
    return;
  }
  roleTapIndex = 1;
  play(roleMoves[0]);
  pips(52, 54, 14, colors[selected]);
  bonus(names[selected]);
}
function trigger(type) {
  if (paused) {
    build();
    return;
  }
  if (!mode && progress < 0.96) {
    manual = true;
    target = 1;
    afterBuild = type;
    wake();
    return;
  }
  play(type);
}
let afterBuild = "",
  tapIndex = 0,
  roleTapIndex = 0;
btn.onclick = () => {
  if (mode === 1 && window.dzRender) {
    trigger(roleMoves[roleTapIndex++ % roleMoves.length]);
  } else {
    trigger(shapes[tapIndex++ % shapes.length]);
  }
};
controls.forEach((el) => {
  const label = () => {
    if (!paused) prompt.textContent = moveLabel(el.dataset.move);
  };
  el.onmouseenter = el.onfocus = label;
  el.onmouseleave = el.onblur = () =>
    (prompt.textContent = txt("Movimientos", "Moves"));
  el.onclick = () => trigger(el.dataset.move);
});
function build() {
  if (mode === 1) {
    project((selected + 1) % 5);
    if (mobile.matches) $("#work").scrollIntoView();
    return;
  }
  if (mode === 2 || mode === 3 || paused) {
    $(
      mode === 2 ? "#contact" : mode === 3 ? "#home" : "#work",
    ).scrollIntoView();
    return;
  }
  manual = true;
  target = target > 0.97 ? 0 : 1;
  afterBuild = target ? "power" : "";
  pose = "";
  gestureEnd = 0;
  wake();
}
function refresh() {
  const level = mode + 1,
    built = target > 0.97 || paused;
  const lcd =
    mode === 3
      ? txt("¡Hola!", "Hi!")
      : mode === 2
        ? ["INGEN", "React", "NG", "CRM", "JS", "Vue", "WEB", "UI", "BA"][
            nowJob
          ] || "UI"
        : mode === 1
          ? labels[selected]
          : "DZ";
  const phase =
    mode === 3
      ? txt("¡Misión cumplida!", "Mission clear!")
      : mode === 2
        ? jobItems[nowJob]?.querySelector("h3").textContent ||
          txt("Experiencia", "Experience")
        : mode === 1
          ? names[selected]
          : txt("Ensamble ", "Build ") +
            Math.round((paused ? 1 : progress) * 100) +
            "%";
  const label =
    mode === 1
      ? txt("Siguiente proyecto", "Next project")
      : mode === 2
        ? txt("Ir a contacto", "Go to contact")
        : mode === 3
          ? txt("Volver al inicio", "Back to top")
          : paused
            ? txt("Ver proyectos", "View projects")
            : built
              ? txt("Desarmar", "Disassemble")
              : txt("Armar robot", "Build robot");
  const key = [lang, paused, mode, lcd, phase, label, compact, selected].join(
    "|",
  );
  if (key === lastHud) return;
  lastHud = key;
  screen.textContent = lcd;
  $(".phase").textContent = compact && phase.length > 20 ? lcd : phase;
  $(".caption b").textContent =
    mode === 1 && compact
      ? seen.size + "/5"
      : txt("NV. ", "LV. ") + "0" + level;
  $(".action").textContent = label;
  btn.ariaLabel = paused
    ? label
    : txt(
        "Toca el robot para hacer un movimiento",
        "Tap the robot to perform a move",
      );
  $(".motion").setAttribute("aria-pressed", String(paused));
  $(".motion").ariaLabel = $(".motion").title = paused
    ? txt("Activar animación", "Enable motion")
    : txt("Pausar animación", "Pause motion");
  document.documentElement.classList.toggle("paused", paused);
  controls.forEach(
    (el) => (el.ariaLabel = el.title = moveLabel(el.dataset.move)),
  );
  prompt.textContent = txt("Movimientos", "Moves");
  const power =
    mode === 1
      ? colors[selected]
      : mode === 2
        ? "#6de8fc"
        : mode === 3
          ? "#82ffb7"
          : colors[0];
  stage.style.setProperty("--power", power);
  screen.setAttribute("fill", power);
  cells.forEach((cell, i) =>
    cell.classList.toggle("on", i < Math.round((paused ? 1 : progress) * 10)),
  );
  hint.hidden =
    mode !== 0 || (window.dzRender ? scrollY > 10 : progress > 0.06);
  if (field.dataset.renderer === "webgl") {
    btn.ariaLabel = txt(
      "Robot 3D. Arrastra para girar o pulsa para animar. Usa las flechas para rotar y la tecla Inicio para volver.",
      "3D robot. Drag to rotate or tap to animate. Use arrow keys to rotate and Home to reset.",
    );
  }
  scanner.hidden = progress > 0.14 || paused;
}
function measure() {
  jobItems = all(".job").filter((el) => el.offsetHeight > 0);
  track();
}
function track(fromScroll = false) {
  const t = performance.now(),
    y = Math.max(0, scrollY),
    h = innerHeight,
    mid = mobile.matches ? 0.59 : 0.56;
  const work = $("#work").offsetTop,
    exp = $("#experience").offsetTop,
    contact = $("#contact").offsetTop;
  const dy = y - prevY;
  if (fromScroll && Math.abs(dy) > 0) {
    velocity = Math.max(-1, Math.min(1, dy / Math.max(12, t - stamp) / 2.25));
    stamp = t;
    scrollTime = t;
    if (manual && (window.dzRender || !target || progress < 0.98 || dy < 0)) {
      manual = false;
      afterBuild = "";
    }
  }
  prevY = y;
  const mark = y + h * mid;
  const next = mark >= contact ? 3 : mark >= exp ? 2 : mark >= work ? 1 : 0;
  let idx = -1;
  if (next === 2)
    jobItems.forEach((el, i) => {
      if (el.getBoundingClientRect().top <= h * 0.55) idx = i;
    });
  if (next === 2) idx = Math.max(0, idx);
  if (idx !== nowJob) {
    $(".job.active")?.classList.remove("active");
    if (idx >= 0) {
      jobItems[idx]?.classList.add("active");
      if (mode === 2) {
        play("pulse");
        pips(39, 48, 6, "#6de8fc");
      }
    }
    nowJob = idx;
  }
  const changed = mode !== next;
  mode = next;
  sub =
    mode === 1
      ? clamp((mark - work) / (exp - work))
      : mode === 2
        ? clamp((mark - exp) / (contact - exp))
        : mode === 3
          ? clamp((mark - contact) / (0.4 * h))
          : 0;
  if (mode) manual = false;
  if (!manual) {
    const distance = clamp(y / Math.max(150, work - h * mid));
    target = mode
      ? 1
      : window.dzRender
        ? 1 - Math.pow(Math.sin(Math.PI * Math.pow(distance, 0.8)), 2)
        : distance;
  }
  if (!mode && !manual && target < 0.88 && pose) {
    pose = "";
    gestureEnd = 0;
  }
  compact = updateMobileStage(y, mobile.matches, paused);
  stage.classList.toggle("in-work", mode === 1);
  if (changed) {
    $(".lang").hash = ["", "work", "experience", "contact"][mode];
    pose = "";
    afterBuild = "";
    gestureEnd = 0;
    all('.links a[href^="#"]').forEach((el, i) => {
      if (i + 1 === mode) el.setAttribute("aria-current", "location");
      else el.removeAttribute("aria-current");
    });
    if (mode === 3) {
      play("wave");
      bonus(txt("¡Misión cumplida!", "Mission clear!"));
    }
    if (mode === 2) {
      play("jump");
      bonus(txt("¡Nivel 03!", "Level 03!"));
    }
    if (mode === 1) {
      introduceProject();
      collectProject();
    }
  }
  if (paused) {
    progress = 1;
    speed = 0;
    look = [0, 0];
    refresh();
    render(t);
  } else {
    refresh();
    wake();
  }
}
function render(t) {
  if (window.dzRender) {
    const p = paused ? 1 : clamp((t - poseTime) / (poses[pose] || 1));
    window.dzRender({
      time: t,
      paused,
      mode,
      project: mode === 1 ? projectSlugs[selected] : null,
      pose,
      phase: p,
      progress,
      sub,
      speed,
      look,
      blink,
      lcd: screen.textContent,
      color:
        mode === 1
          ? roles[projectSlugs[selected]].color
          : stage.style.getPropertyValue("--power") || "#fff170",
    });
    arc.style.strokeDashoffset =
      100 * (1 - (mode === 0 ? progress : mode === 3 ? 1 : sub));
    dial.style.transform =
      "rotate(" + (progress * 90 + sub * 90 + mode * 90) + "deg)";
    return;
  }
  const u = progress,
    a = paused ? 0 : Math.sin(t * 0.003),
    g = seg(u, 0.84, 0.998),
    loose = seg(u, 0, 0.3),
    running = paused ? 0 : Math.abs(speed) * g;
  const duration = poses[pose] || 1,
    p = paused ? 1 : clamp((t - poseTime) / duration);
  const motion = (type) => (pose === type ? Math.sin(Math.PI * p) : 0);
  const jump =
    pose === "jump" && !paused
      ? seg(p, 0.1, 0.34) * (1 - seg(p, 0.42, 0.76))
      : 0;
  const squash =
    pose === "jump" && !paused
      ? Math.sin(Math.PI * clamp(p / 0.15)) +
        0.6 * Math.sin(Math.PI * clamp((p - 0.74) / 0.22))
      : 0;
  const spin = motion("spin"),
    wave = motion("wave"),
    scan = motion("scan"),
    party = motion("party"),
    ticket = motion("ticket"),
    pulse = motion("pulse"),
    code = motion("code"),
    power = motion("power");
  const flying =
    mode === 2 && !paused ? 0.33 + 0.67 * Math.sin(Math.PI * sub) : 0;
  const thrust = Math.min(
    1,
    (running * 1.2 + flying * 0.58 + jump * 0.86 + power * 0.54) * g,
  );
  const lift = (compact ? 25 : 39) * thrust + 18 * jump;
  const lean =
    speed * 9 +
    wave * 2 +
    scan * -4 +
    ticket * 5 +
    Math.sin(sub * 6) * flying * 4;
  const bounce = paused ? 0 : Math.sin(t * 0.0038) * 2.2 * g;
  const rotate = pose === "spin" ? 360 * ease(p) : 0;
  flight.setAttribute(
    "transform",
    "translate(0 " +
      (bounce - lift + 4 * squash) +
      ") rotate(" +
      lean +
      " 152 290) rotate(" +
      rotate +
      " 152 211)",
  );
  body.style.transform =
    "translateY(" +
    -16 * loose * (1 - u) +
    "px) scale(" +
    (1 - 0.14 * Math.sin(Math.PI * u) + 0.055 * squash - 0.12 * spin) +
    "," +
    (1 - 0.14 * Math.sin(Math.PI * u) - 0.1 * squash - 0.12 * spin) +
    ")";
  jets.forEach((el, i) => {
    el.setAttribute("opacity", thrust);
    el.setAttribute(
      "transform",
      "translate(" +
        (i ? 183 : 120) +
        " 393) scale(1 " +
        (0.35 + thrust * 0.9 + Math.sin(0.052 * t + 2 * i) * 0.16) +
        ")",
    );
  });
  bp.style.opacity = (1 - seg(u, 0.12, 0.33)) * 0.94;
  gearSet.style.opacity = loose * (1 - seg(u, 0.4, 0.75));
  wires.style.opacity = loose * (1 - seg(u, 0.42, 0.72));
  gears[0].style.transform = "rotate(" + -360 * u + "deg)";
  gears[1].style.transform = "rotate(" + 430 * u + "deg)";
  const reach = g * (mode === 1 ? 0.44 + 0.52 * Math.sin(Math.PI * sub) : 0);
  if (mode === 1) {
    const drift = paused ? 0 : a * 5 + sub * 14 - lift * 0.45;
    holos.style.transform =
      "translateY(" +
      drift +
      "px) rotate(" +
      (paused ? 0 : a * 5 + speed * 9) +
      "deg) scale(" +
      (paused ? 1 : 1 + 0.09 * (scan + ticket + code + pulse + party)) +
      ")";
  }
  const spreadArms =
    jump * 26 + party * 49 + running * 16 + power * 35 + spin * 30;
  const swings = [
    -thrust * 7,
    thrust * 7,
    -thrust * 7,
    thrust * 7,
    0,
    spreadArms + reach * 23 + wave * 61 + ticket * 43 + scan * 22,
    -spreadArms - code * 50 - pulse * 41,
    0,
    -lean * 0.85 + a * 1.8 - (wave + scan) * 7 + code * 9 + look[0] * 0.25,
  ];
  parts.forEach(([el, x, y, r], i) => {
    const off =
      seg(u, 0, 0.24) * (1 - seg(u, 0.24 + i * 0.048, 0.55 + i * 0.048));
    const foot = i === 2 || i === 3;
    const float = off * Math.sin(t * 0.004 + i) * 4;
    const x0 = x * off + (foot ? (i === 2 ? -1 : 1) * 15 * thrust : 0);
    el.style.opacity = i === 8 ? 1 : seg(u, 0.08, 0.24);
    el.style.transform =
      "translate(" +
      x0 +
      "px," +
      (y * off + float + (i === 8 ? 2 * a : 0)) +
      "px) rotate(" +
      (r * off + swings[i]) +
      "deg)";
  });
  const left =
    wave * (105 + 24 * Math.sin(p * Math.PI * 6)) +
    reach * 45 +
    scan * 32 +
    ticket * 32 +
    party * 54 +
    power * 20;
  const right =
    -pulse * 64 -
    party * 58 -
    code * (62 + 14 * Math.sin(5 * Math.PI * p)) -
    jump * 20;
  front.style.transform = "rotate(" + left + "deg)";
  foreR.style.transform = "rotate(" + right + "deg)";
  elbows[0].style.opacity = clamp(Math.abs(left) / 45);
  elbows[1].style.opacity = clamp(Math.abs(right) / 45);
  antenna.style.transform =
    "rotate(" + (-speed * 16 + a * 3 + power * 12 + spin * 12) + "deg)";
  pupil.style.transform =
    "translate(" + look[0] + "px," + (look[1] + speed * 3) + "px)";
  eyelid.style.transform =
    "scaleY(" + Math.max(blink, 0.48 * (1 - g) * loose) + ")";
  screen.style.opacity = g;
  screen.style.transform = "translateY(" + (scan + code + ticket) * -4 + "px)";
  glow.style.opacity = g * (0.11 + 0.32 * pulse + 0.21 * power);
  lamp.style.opacity = g;
  shadow.style.opacity = 0.22 * (1 - thrust) * u;
  arc.style.strokeDashoffset =
    100 * (1 - (mode === 0 ? u : mode === 3 ? 1 : sub));
  dial.style.transform = "rotate(" + (u * 90 + sub * 90 + mode * 90) + "deg)";
}
function wake() {
  if (!raf && !paused && !document.hidden) raf = requestAnimationFrame(tick);
}
function tick(t) {
  raf = 0;
  if (paused || document.hidden) return;
  const dt = Math.max(1, Math.min(48, t - previous));
  previous = t;
  if (t - scrollTime > 80) velocity = 0;
  const old = progress;
  const delta = target - progress;
  progress = manual
    ? progress + Math.sign(delta) * Math.min(dt / 1120, Math.abs(delta))
    : lerp(progress, target, 1 - Math.exp(-dt / 60));
  if (Math.abs(target - progress) < 0.001) progress = target;
  speed = lerp(speed, velocity, 1 - Math.exp(-dt / 88));
  if (Math.abs(speed) < 0.001) speed = 0;
  look[0] = lerp(look[0], pointer[0], 1 - Math.exp(-dt / 68));
  look[1] = lerp(look[1], pointer[1], 1 - Math.exp(-dt / 68));
  if (t > blinkAt + 156) {
    blinkAt = t + 2200 + Math.random() * 3200;
    blink = 0;
  } else blink = t > blinkAt ? Math.sin((Math.PI * (t - blinkAt)) / 156) : 0;
  const step = steps.filter((n) => progress >= n).length;
  if (lastStep !== step && t - lastBurst > 95) {
    if (step > 0 && step < 6)
      pips(
        step % 2 ? 43 : 58,
        [0, 75, 66, 57, 42, 30][step],
        6,
        "#fff170",
        0.6,
      );
    lastBurst = t;
  }
  lastStep = step;
  if (old < 1 && progress === 1 && afterBuild) {
    const action = afterBuild;
    afterBuild = "";
    play(action);
  }
  if (t > gestureEnd && pose) {
    pose = "";
    prompt.textContent = txt("Movimientos", "Moves");
  }
  render(t);
  if (old !== progress) refresh();
  wake();
}
function motion(v) {
  paused = v;
  cancelAnimationFrame(raf);
  raf = 0;
  pose = "";
  blink = 0;
  manual = false;
  afterBuild = "";
  velocity = speed = 0;
  pointer = [0, 0];
  look = [0, 0];
  $(".stars").replaceChildren();
  document.getAnimations().forEach((a) => {
    if (a.effect?.target === $("#shot")) a.cancel();
  });
  track();
  progress = paused ? 1 : target;
  refresh();
  render(performance.now());
}
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) wake();
});

function project(i, animate = true) {
  selected = i;
  if (animate) rememberProject(projectSlugs[i]);
  all(".choices button").forEach((b, j) =>
    b.setAttribute("aria-pressed", String(i === j)),
  );
  const shot = $("#shot");
  const { props } = getImageProps({
    src: photos[i],
    width: 1400,
    height: 875,
    sizes: shot.sizes,
    alt: names[i] + txt(" · página principal", " · home page"),
  });
  if (props.srcSet) shot.srcset = props.srcSet;
  shot.src = props.src;
  shot.alt = props.alt;
  all("figcaption [data-panel-active]").forEach((panel, j) => {
    panel.dataset.panelActive = String(j === i);
  });
  const link = $(".case-link");
  link.href = pagePath(lang, projectSlugs[i]);
  link.ariaLabel = copy[lang].caseLabel.replace("{project}", names[i]);
  $(".visit").href = productUrl(projectSlugs[i]);
  refresh();
  // The project tabs can enter the viewport before the section is active.
  if (animate && mode !== 1) {
    $("#work").scrollIntoView({ behavior: paused ? "instant" : "smooth" });
    return;
  }
  if (animate && !paused) {
    introduceProject();
    $("#shot").animate(
      [{ clipPath: "inset(0 0 60% 0)" }, { clipPath: "inset(0)" }],
      { duration: 320, easing: "ease-out" },
    );
  }
  collectProject();
  if (paused) render(performance.now());
}
all(".choices button").forEach((button, i) => {
  button.onclick = () => project(i);
});

$(".readout").onclick = build;

$(".motion").onclick = () => {
  rememberPause(!paused);
  motion(!paused);
};
reduced.onchange = (e) => motion(motionPaused(e.matches));
$(".copy").onclick = async () => {
  const label = $(".copy span");
  try {
    await navigator.clipboard.writeText(email);
    label.textContent = copy[lang].done;
    setTimeout(() => (label.textContent = copy[lang].mail), 1900);
  } catch {
    const sel = getSelection();
    sel.selectAllChildren($(".mail"));
    label.textContent =
      lang === "es" ? "Correo seleccionado" : "Email selected";
  }
};
addEventListener(
  "pointermove",
  (e) => {
    if (paused || e.pointerType !== "mouse") return;
    const r = window.dzRender
        ? field.getBoundingClientRect()
        : eye.getBoundingClientRect(),
      x = e.clientX - r.left - r.width / 2,
      y = e.clientY - r.top - r.height / 2,
      d = Math.max(110, Math.hypot(x, y));
    pointer = [(x * 8) / d, (y * 7) / d];
  },
  { passive: true },
);
let queued = false;
addEventListener(
  "scroll",
  () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        track(true);
      });
    }
  },
  { passive: true },
);
addEventListener("resize", measure);
$("details").addEventListener("toggle", measure);
addEventListener("dzavailability", () => {
  lastHud = "";
  refresh();
  render(performance.now());
});
addEventListener("dzready", () => {
  lastHud = "";
  measure();
  if (!paused && mode === 1 && !roleMoves.includes(pose)) introduceProject();
  if (!paused && !mode && scrollY < 12) {
    progress = target = 1;
    manual = true;
    play("wave");
  }
  render(performance.now());
});
addEventListener("pageshow", (event) => {
  if (event.persisted) {
    motion(motionPaused(reduced.matches));
    project(getProjectIndex(), false);
    measure();
  }
});
document.documentElement.classList.add("arcade-ready");
resume();
if (selected) project(selected, false);
measure();
document.fonts.ready.then(measure);
