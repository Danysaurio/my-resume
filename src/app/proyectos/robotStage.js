import { mobileStage } from "@/arcade/mobileStage";
import { roles, roleDurations, playerRole } from "@/arcade/roles";
import { cameFromCV, rememberProject, motionPaused, rememberPause } from "@/arcade/session";
// The arcade loads each project as its own document with one WebGL scene.
export function startStage({ getScene, demoId = "pedido" }) {
  const $ = (s) => document.querySelector(s),
    all = (s) => Array.from(document.querySelectorAll(s));
  const mobile = matchMedia("(max-width:780px)"),
    reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const stage = $(".stage"),
    field = $(".field"),
    robot = $(".robot-btn");
  const updateMobileStage = mobileStage(stage);
  let paused = motionPaused(reduce.matches),
    section = 0,
    scene;
  const t = (es, eng) => (document.documentElement.lang === "en" ? eng : es);
  const project = stage.dataset.project;
  const role = project ? roles[project] : playerRole;
  if (project) {
    rememberProject(project);
    if (cameFromCV()) {
      $("#fin").dataset.audience = "cv";
      for (const link of all("[data-cv-return]")) {
        link.href = link.dataset.cvReturn;
      }
    }
  }
  addEventListener("pageshow", (event) => {
    if (event.persisted) {
      if (project) rememberProject(project);
      paused = motionPaused(reduce.matches);
      settings();
    }
  });
  const sections = all("article section"),
    levels = ["home", demoId, "impacto", "diseno", "fin"],
    colors = ["#fff170", "#ffbf79", "#83f6bb", "#6de8fc", "#fff170"];
  let previousPose = "",
    pose = "",
    started = 0,
    duration = 1100,
    progress = 0,
    target = 1,
    v = 0,
    y = scrollY,
    sub = 0,
    prev = 0,
    frame = 0,
    turn = 0,
    look = [0, 0],
    aim = [0, 0],
    lastMeter = -1,
    manual = null;
  function burst() {
    if (paused) return;
    for (let i = 0; i < 16; i++) {
      const p = document.createElement("i"),
        a = (Math.PI * i) / 8;
      $(".stars").append(p);
      p.style.background = colors[i % 4];
      const radius = field.clientWidth * (0.37 + 0.1 * Math.random());
      p.animate(
        [
          { opacity: 1, transform: "translate(0,0)" },
          {
            opacity: 0,
            transform:
              "translate(" +
              Math.cos(a) * radius +
              "px," +
              Math.sin(a) * radius +
              "px) rotate(90deg)",
          },
        ],
        { duration: 740, easing: "ease-out" },
      ).onfinish = () => p.remove();
    }
  }
  function act(kind) {
    if (paused) return;
    if (project && !kind.startsWith("role")) {
      const idx =
        section === 1
          ? role.demo[getScene().step]
          : ({
              scan: 0,
              ticket: 2,
              code: 1,
              power: 2,
              party: 2,
              wave: 0,
              jump: 1,
              pulse: 0,
              spin: 1,
            }[kind] ?? 0);
      kind = "role" + idx;
    }
    manual = 1;
    target = 1;
    pose = kind;
    started = performance.now();
    duration = project
      ? roleDurations[Number(kind.at(-1))]
      : ({ jump: 1100, spin: 1450, wave: 1850 }[kind] ?? 1400);
    if ((kind === "role2" && section === 2) || kind === "jump") burst();
  }
  const buttons = all(".pad button");
  const moves = buttons.map((button) => button.dataset.move);
  function moveName(i) {
    return t(...role.actions[i]);
  }
  buttons.forEach((b, i) => {
    b.onclick = () => {
      act(moves[i]);
      hud();
    };
  });
  robot.onclick = () => {
    if (paused) {
      $(".readout").click();
      return;
    }
    act(moves[turn++ % 3]);
    hud();
  };
  $(".readout").onclick = () => {
    if (section === 0 && !paused && window.dzRender) {
      manual = target > 0.5 ? 0 : 1;
      target = manual;
      if (target) act("power");
      else pose = "";
      hud();
      return;
    }
    if (project && section === 1 && getScene().step !== 3) {
      $("#order").scrollIntoView({ block: "center" });
      $(
        "#order button[aria-pressed=true],.next:not(:disabled),.count button:not(:disabled)",
      )?.focus({
        preventScroll: true,
      });
      return;
    }
    location.hash = ["diseno", "impacto", "fin", demoId, "home"][section];
  };
  function hud() {
    robot.ariaLabel =
      field.dataset.renderer === "webgl"
        ? t(
            "Gira el robot con las flechas. Inicio restablece la vista.",
            "Rotate with arrow keys. Home resets the view.",
          )
        : t(
            "Toca el robot para hacer un movimiento",
            "Tap the robot to perform a move",
          );
    scene = getScene();
    const { step, demo, impact } = scene;
    const phases = [
      t(...role.title),
      demo,
      impact,
      scene.design ?? $(".choices [aria-pressed=true]")?.textContent,
      t("¡Misión cumplida!", "Mission clear!"),
    ];
    $(".phase").textContent = phases[section];
    $(".action").textContent = [
      paused || !window.dzRender
        ? t("Ver mi trabajo", "See my work")
        : target > 0.5
          ? t("Desarmar", "Disassemble")
          : t("Armar robot", "Build robot"),
      scene.action,
      t("Contacto", "Contact"),
      scene.demoAction ?? t("Probar la demo", "Try the demo"),
      t("Volver arriba", "Back to top"),
    ][section];
    stage.dataset.level = section;
    stage.dataset.order = step;
    stage.style.setProperty("--power", colors[section]);
    all(".links a").forEach((a, i) =>
      a.classList.toggle("current", a.hash === "#" + levels[section]),
    );
    draw(performance.now());
  }
  const bars = all(".meter i");
  function draw(now) {
    const dt = Math.max(0, Math.min(70, now - prev));
    prev = now;
    progress = paused
      ? 1
      : progress + (target - progress) * (1 - Math.exp(-dt / 146));
    if (Math.abs(target - progress) < 0.001) progress = target;
    v = paused ? 0 : v * Math.exp(-dt / 130);
    for (let i = 0; i < 2; i++)
      look[i] = paused
        ? 0
        : look[i] + (aim[i] - look[i]) * (1 - Math.exp(-dt / 105));
    const phase = Math.min(1, (now - started) / duration);
    if (phase >= 1) pose = "";
    if (previousPose !== pose) {
      buttons.forEach((b, i) =>
        b.classList.toggle("acting", pose === moves[i]),
      );
      previousPose = pose;
    }
    const meter = Math.round(
      10 * (section === 1 ? (scene.step + 1) / 4 : progress),
    );
    if (lastMeter !== meter) {
      bars.forEach((b, i) => b.classList.toggle("on", i < meter));
      $("#arc").style.strokeDashoffset = 100 - meter * 10;
      lastMeter = meter;
    }
    const lcd = scene.lcd[section];
    const blink = paused
      ? 0
      : Math.max(0, 1 - Math.abs((now % 3800) - 3550) / 95);
    window.dzRender?.({
      time: now,
      paused,
      mode: [1, 1, 2, 1, 3][section],
      pose,
      phase,
      progress,
      sub,
      speed: v,
      look,
      blink,
      lcd,
      color: role.color,
    });
  }
  function tick(now) {
    frame = 0;
    if (paused || document.hidden) return;
    draw(now);
    frame = requestAnimationFrame(tick);
  }
  function run() {
    if (!frame && !paused && !document.hidden)
      frame = requestAnimationFrame(tick);
  }
  function track(scroll = false) {
    const h = innerHeight,
      mark = h * (mobile.matches ? 0.52 : 0.55),
      top = $("#diseno").getBoundingClientRect().top;

    if (scroll && y !== scrollY) {
      manual = null;
      v = Math.min(1, Math.max(-1, v + (scrollY - y) / 115));
      y = scrollY;
    }
    let next = 0;
    sections.forEach((s, i) => {
      if (s.getBoundingClientRect().top <= mark) next = i;
    });
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 4)
      next = sections.length - 1;
    const rect = sections[next].getBoundingClientRect();
    sub = Math.max(0, Math.min(1, (mark - rect.top) / rect.height));
    const d = Math.min(1, scrollY / Math.max(120, top + scrollY - mark));
    target = manual ?? (next ? 1 : 1 - Math.sin(Math.PI * d) ** 2);
    updateMobileStage(Math.max(0, scrollY), mobile.matches, paused);
    const level = levels.indexOf(sections[next].id);
    if (level !== section) {
      section = level;
      $(".lang").hash = section ? levels[section] : "";
      act(
        ["wave", project ? "scan" : "spin", "power", "code", "wave"][section],
      );
      hud();
    } else if (paused || !section) hud();
  }
  function settings() {
    document.documentElement.classList.add("arcade-ready");
    document.documentElement.classList.toggle("paused", paused);
    $(".motion").setAttribute("aria-pressed", paused);
    $(".motion").ariaLabel = $(".motion").title = paused
      ? t("Activar animación", "Enable motion")
      : t("Pausar animación", "Pause motion");
    buttons.forEach((el, i) => {
      const label = moveName(i);
      if (el.textContent !== label) el.textContent = label;
      el.title = label;
    });
    track();
    hud();
    run();
  }
  $(".motion").onclick = () => {
    paused = !paused;
    rememberPause(paused);
    settings();
  };
  reduce.onchange = (e) => {
    paused = motionPaused(e.matches);
    settings();
  };
  addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType !== "mouse" || paused) return;
      const r = field.getBoundingClientRect(),
        x = e.clientX - r.left - r.width / 2,
        y = e.clientY - r.top - r.height / 2,
        d = Math.max(140, Math.hypot(x, y));
      aim = [(8 * x) / d, (7 * y) / d];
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
  addEventListener("resize", () => track());
  document.addEventListener("visibilitychange", run);
  addEventListener("dzavailability", hud);
  addEventListener("dzready", () => {
    if (!scrollY && !paused) {
      progress = target = 1;
      pose = project ? "role0" : "wave";
      started = performance.now();
      duration = 2100;
    }
    hud();
    run();
  });
  document.fonts.ready.then(() => track());
  return {
    act,
    hud,
    settings,
    get paused() {
      return paused;
    },
  };
}
