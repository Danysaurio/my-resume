import { motionPaused, rememberPause } from "@/arcade/session";
import { roles, roleDurations } from "@/arcade/roles";
import { projectSlugs, labels } from "@/arcade/projects";
import { loadPlayer } from "@/arcade/loadPlayer";
document.documentElement.classList.add("arcade-ready");
const $ = (s) => document.querySelector(s),
  all = (s) => Array.from(document.querySelectorAll(s));
const en = document.documentElement.lang === "en";
const motion = $(".motion"),
  media = matchMedia("(prefers-reduced-motion: reduce)");
const panels = all(".lab-panel"),
  tabs = all("[role=tab]");
let current = -1,
  paused = false,
  roleIndex = 0,
  gesture = 0,
  started = 0,
  renderId,
  loading = false;
const labRobot = $(".lab-robot");
const names = projectSlugs;
const readSelection = () =>
  Math.max(
    0,
    tabs.findIndex((btn) => btn.dataset.id === location.hash.slice(1)),
  );
function motionSetting(pause) {
  paused = pause;
  motion.setAttribute("aria-pressed", String(paused));
  motion.setAttribute(
    "aria-label",
    en
      ? paused
        ? "Resume motion"
        : "Pause motion"
      : paused
        ? "Reanudar animación"
        : "Pausar animación",
  );
  document.documentElement.classList.toggle("paused", paused);
  if (current === 2) paint();
}
motionSetting(motionPaused(media.matches));
motion.addEventListener("click", () => {
  rememberPause(!paused);
  motionSetting(!paused);
});
media.addEventListener("change", () =>
  motionSetting(motionPaused(media.matches)),
);
addEventListener("pageshow", (e) => {
  if (e.persisted) {
    motionSetting(motionPaused(media.matches));
    select(readSelection(), false);
  }
});
function paint() {
  cancelAnimationFrame(renderId);
  if (current !== 2 || !window.dzRender || document.hidden || $("#notes").open)
    return;
  const t = performance.now(),
    project = names[roleIndex],
    phase = Math.min(1, (t - started) / roleDurations[gesture]);
  window.dzRender({
    time: t,
    paused,
    mode: 1,
    project,
    pose: "role" + gesture,
    phase,
    progress: 1,
    sub: 0.45,
    speed: 0,
    look: [0, 0],
    blink: 0,
    lcd: labels[roleIndex],
    color: roles[project].color,
  });
  if (!paused) renderId = requestAnimationFrame(paint);
}
function outfit(d = 0) {
  roleIndex = (roleIndex + d + names.length) % names.length;
  const role = roles[names[roleIndex]];
  $(".outfit output").textContent = role.title[Number(en)];
  labRobot.style.setProperty("--power", role.color);
  gesture = 0;
  started = performance.now();
  paint();
}
function setupRobot() {
  if (!loading) {
    loading = true;
    loadPlayer();
    addEventListener("dzready", () => outfit());
    addEventListener("dzavailability", paint);
    document.addEventListener("visibilitychange", paint);
  }
  outfit();
}
$("#prev-role").onclick = () => outfit(-1);
$("#change-role").onclick = $("#next-role").onclick = () => outfit(1);
$(".robot-btn").addEventListener("click", () => {
  if (paused) {
    outfit(1);
    return;
  }
  gesture = (gesture + 1) % 3;
  started = performance.now();
  paint();
});
function select(index, update = true) {
  const previous = current;
  current = (index + tabs.length) % tabs.length;
  for (let j = 0; j < tabs.length; j++) {
    const selected = current === j;
    tabs[j].setAttribute("aria-selected", String(selected));
    tabs[j].tabIndex = selected ? 0 : -1;
    panels[j].hidden = !selected;
  }
  const hash = current === 0 ? "" : "#" + tabs[current].dataset.id;
  $(".lang").hash = hash;
  if (update)
    history.replaceState(
      history.state,
      "",
      location.pathname + location.search + hash,
    );
  cancelAnimationFrame(renderId);
  if (current === 2) setupRobot();
  if (previous >= 0 && previous !== current && !paused)
    panels[current].animate(
      [
        { opacity: 0.4, transform: "translateY(5px)" },
        { opacity: 1, transform: "translateY(0)" },
      ],
      { duration: 210, easing: "ease-out" },
    );
}
tabs.forEach((tab, i) => {
  tab.onclick = () => select(i);
  tab.onkeydown = (e) => {
    const arrow = {
      ArrowRight: i + 1,
      ArrowLeft: i - 1,
      Home: 0,
      End: tabs.length - 1,
    }[e.key];
    if (arrow === undefined) return;
    e.preventDefault();
    select(arrow);
    tabs[current].focus({ preventScroll: true });
  };
});
addEventListener("hashchange", () => {
  if (location.hash !== "#arriba") select(readSelection(), false);
});
select(readSelection(), false);
const notes = $("#notes");
const scenes = {
  pond: { box: $("#pond"), title: "Laguna de estrellas", path: "laguna" },
  catedral: {
    box: $("#catedral-3d"),
    title: en ? "Guadalajara Cathedral in 3D" : "Catedral de Guadalajara en 3D",
    path: "catedral",
  },
};
all("[data-technical]").forEach(
  (b) =>
    (b.onclick = () => {
      all("[data-note]").forEach(
        (n) => (n.hidden = n.dataset.note !== b.dataset.technical),
      );
      notes.showModal();
      notes.scrollTop = 0;
    }),
);
notes.onclose = paint;
all(".close").forEach((b) => (b.onclick = () => b.closest("dialog").close()));
all("dialog").forEach((box) =>
  box.addEventListener("click", (e) => {
    const r = box.getBoundingClientRect();
    if (
      e.target === box &&
      (e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom)
    )
      box.close();
  }),
);
all("[data-start]").forEach(
  (b) =>
    (b.onclick = () => {
      if (notes.open) notes.close();
      const { box, title, path } = scenes[b.dataset.start];
      const frame = document.createElement("iframe");
      frame.title = title;
      frame.src =
        `/experiments/${path}/${en ? "en" : "es"}.html` +
        (paused && path === "catedral" ? "?calma" : "");
      box.querySelector(".water").replaceChildren(frame);
      box.showModal();
      frame.onload = () => {
        if (!box.open) return;
        frame.contentWindow.addEventListener("keydown", (e) => {
          if (e.key === "Escape") box.close();
        });
        frame.focus();
      };
    }),
);
Object.values(scenes).forEach(({ box }) => {
  box.onclose = () => box.querySelector(".water").replaceChildren();
});
