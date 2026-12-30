import { roles, roleDurations } from "@/arcade/roles";
import { labels as lcdLabels, projectSlugs } from "@/arcade/projects";

const one = (s) => document.querySelector(s),
  all = (s) => [...document.querySelectorAll(s)];

export function installMotion(motion, labels) {
  const root = document.documentElement;
  const lifecycle = new AbortController();
  const { signal } = lifecycle;
  function listen(target, event, handler, options = {}) {
    target.addEventListener(event, handler, { ...options, signal });
  }
  const reduced = matchMedia("(prefers-reduced-motion:reduce)");
  const touch = matchMedia("(pointer: coarse)");
  const work = one("#work"),
    flight = one(".flight"),
    orbit = one(".orbit");
  // Text-only zoom can change the available line length without resizing the viewport.
  const greeting = one(".hello span");
  const lineLength = new ResizeObserver(() => {
    const fontSize = parseFloat(getComputedStyle(greeting).fontSize);
    root.classList.toggle(
      "short-lines",
      document.documentElement.clientWidth / fontSize < 12.8,
    );
  });
  lineLength.observe(greeting);
  lineLength.observe(one(".site-menu nav"));
  const station = one(".station");
  const rig = document.createElement("button"),
    canvas = document.createElement("canvas");
  rig.className = "dz-live";
  rig.type = "button";
  rig.append(canvas);
  canvas.setAttribute("aria-hidden", "true");
  let paused = true,
    player = null,
    active = null,
    loading = false,
    failed = false,
    project = projectSlugs[0],
    gesture = "",
    start = 0,
    length = 1,
    last = 0,
    frame = 0,
    action = 0,
    assembled = false;
  let look = [0, 0],
    target = [0, 0],
    lastMotion = 0,
    drag = null,
    visibleHero = false;
  const ease = "cubic-bezier(.16,.86,.22,1)",
    clamp = (v) => Math.min(1, Math.max(0, v));
  const live = new Set();
  function animate(el, steps, duration = 360, delay = 0, easing = ease) {
    if (paused || !el) return;
    const a = el.animate(steps, {
      duration,
      delay,
      easing,
      fill: delay ? "backwards" : "none",
    });
    live.add(a);
    a.finished.catch(() => {}).finally(() => live.delete(a));
    return a;
  }
  function burst(host, x, y, color = "var(--yellow)", count = 9) {
    if (paused || !host) return;
    if (touch.matches) count = Math.min(count, 4);
    for (let n = 0; n < count; n++) {
      const b = document.createElement("i"),
        angle = (n / count) * 6.283 + 0.2,
        d = 24 + Math.random() * 34;
      b.className = "dz-bit";
      b.setAttribute("aria-hidden", "true");
      b.style.cssText =
        "left:" +
        x +
        "%;top:" +
        y +
        "%;--size:" +
        (4 + Math.random() * 6) +
        "px;--c:" +
        [color, "var(--white)", "var(--cyan)"][n % 3];
      host.append(b);
      const a = animate(
        b,
        [
          { transform: "scale(.2)", opacity: 0 },
          { opacity: 1, offset: 0.16 },
          {
            transform:
              "translate(" +
              Math.cos(angle) * d +
              "px," +
              (Math.sin(angle) * d + 11) +
              "px) scale(.5)",
            opacity: 0,
          },
        ],
        490 + n * 11,
      );
      a.onfinish = a.oncancel = () => b.remove();
    }
  }
  function ink(path, duration, delay = 0) {
    if (!path) return;
    // Normalize the stroke without forcing layout during a slide change.
    path.setAttribute("pathLength", "1");
    animate(
      path,
      [
        { strokeDasharray: "1 1", strokeDashoffset: 1 },
        { strokeDasharray: "1 1", strokeDashoffset: 0 },
      ],
      duration,
      delay,
    );
  }
  function intro() {
    ink(one(".swash path"), 690, 90);
    for (const [i, s] of all(".orbit .spark").entries())
      animate(
        s,
        [
          { scale: 0, rotate: "-65deg" },
          { scale: 1.2, offset: 0.66 },
          { scale: 1, rotate: "0deg" },
        ],
        410,
        i * 64 + 130,
      );
    for (const [i, ring] of all(".orbit i").entries())
      animate(
        ring,
        [
          { rotate: (i === 2 ? -24 : 25) + "deg", opacity: 0 },
          { rotate: "0deg", opacity: 1 },
        ],
        780,
        i * 45,
      );
    ink(one(".featured .line path"), 520, 300);
  }
  function refreshOrbit() {
    if (paused || !visibleHero) return;
    const p = clamp(scrollY / Math.max(1, one(".sky").clientHeight));
    orbit.style.setProperty("--phase", 65 + p * 54 + "%");
  }
  const heroObserver = new IntersectionObserver(([e]) => {
    visibleHero = e.isIntersecting;
    if (visibleHero) refreshOrbit();
  });
  heroObserver.observe(orbit);
  let scrollFrame = 0;
  listen(
    window,
    "scroll",
    () => {
      if (!paused && visibleHero && !scrollFrame)
        scrollFrame = requestAnimationFrame(() => {
          scrollFrame = 0;
          refreshOrbit();
        });
    },
    { passive: true },
  );
  // Observe committed React selections, including keyboard changes and restored cases.
  const item = one(".featured");
  let previous = Number(item.dataset.index);
  const slidesObserver = new MutationObserver(() => {
    const index = Number(item.dataset.index);
    if (index === previous) return;
    const dir = (index - previous + 3) % 3 === 1 ? 1 : -1;
    previous = index;
    if (paused) return;

    animate(
      item.querySelector(".art"),
      [
        { translate: dir * 34 + "px 0", opacity: 0.15 },
        { translate: "0 0", opacity: 1 },
      ],
      310,
    );
    animate(
      item.querySelector(".caption"),
      [{ opacity: 0 }, { opacity: 1 }],
      230,
    );
    ink(item.querySelector(".line path"), 350, 100);
    burst(one(".display"), dir > 0 ? 88 : 10, 78, "var(--yellow)", 7);
  });
  slidesObserver.observe(item, {
    attributes: true,
    attributeFilter: ["data-index"],
  });
  const yellow = getComputedStyle(root).getPropertyValue("--yellow").trim();
  const projects = one(".workgrid");
  let cleanup = () => {};
  function swap(i) {
    const id = projectSlugs[i];
    if (id === project) return;
    const old = one("#" + project + " .case img");
    cleanup();
    project = id;
    action = 0;
    work.dataset.project = id;
    if (paused) return;
    // The selected panel is already visible. Avoid cloning and decoding a
    // second screenshot under the user's finger on touch devices.
    if (touch.matches) {
      if (active === station) act("role0", 1950);
      return;
    }
    const figure = one("#" + id + " .case figure"),
      image = figure.querySelector("img");
    const top = old.cloneNode();
    top.className = "last-shot";
    top.alt = "";
    top.loading = "eager";
    const beam = document.createElement("i");
    beam.className = "scanbeam";
    figure.append(top, beam);
    let disposed = false;
    cleanup = () => {
      disposed = true;
      top.remove();
      beam.remove();
    };
    const clear = cleanup;
    image
      .decode()
      .catch(() => {})
      .then(() => {
        if (disposed || paused) return;
        const curve = "cubic-bezier(.25,.61,.3,1)";
        animate(
          top,
          [{ clipPath: "inset(0% 0 0)" }, { clipPath: "inset(100% 0 0)" }],
          365,
          0,
          curve,
        );
        const a = animate(
          beam,
          [
            { translate: "0 0", opacity: 0.65 },
            { opacity: 1, offset: 0.55 },
            { translate: "0 " + figure.clientHeight + "px", opacity: 0 },
          ],
          365,
          0,
          curve,
        );
        a.onfinish = a.oncancel = clear;
      });
    for (const text of all("#" + id + " .case-text :is(h3,p)")) {
      animate(text, [{ opacity: 0.7 }, { opacity: 1 }], 180);
    }
    if (active === station) act("role0", 1950);
  }
  const projectsObserver = new MutationObserver(() =>
    swap(Number(projects.dataset.index)),
  );
  projectsObserver.observe(projects, {
    attributes: true,
    attributeFilter: ["data-index"],
  });
  function playPlane() {
    const plane = flight.querySelector(".plane"),
      trail = flight.querySelector(".trail");
    if (plane.offsetWidth === 0) return;
    const rect = plane.getBoundingClientRect(),
      path = trail.querySelector("path"),
      matrix = path.getScreenCTM();
    if (!matrix) return;
    const pathLength = path.getTotalLength();
    const frames = Array.from({ length: 42 }, (_, n) => {
      const t = n / 41;
      const point = path
        .getPointAtLength(t * pathLength)
        .matrixTransform(matrix);
      return {
        translate:
          (point.x - rect.left - rect.width / 2) * (1 - t ** 8) +
          "px " +
          (point.y - rect.top - rect.height / 2) * (1 - t ** 8) +
          "px",
        opacity: Math.min(1, t * 7),
        rotate:
          (t < 0.32
            ? 35
            : t < 0.64
              ? 35 - (360 * (t - 0.32)) / 0.32
              : -325 - (35 * (t - 0.64)) / 0.36) + "deg",
      };
    });
    animate(plane, frames, 1040, 80, "cubic-bezier(.23,.46,.36,.98)");
    animate(
      trail,
      [{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0)" }],
      900,
      80,
    );
  }
  function act(pose, duration) {
    if (paused || !active) return;
    start = performance.now();
    gesture = pose;
    length = duration;
    if (pose === "wave") playPlane();
    burst(
      active,
      70,
      34,
      active === station ? "var(--role)" : "var(--yellow)",
      8,
    );
    wake();
  }
  function wake() {
    if (!frame && player && active && !paused && !document.hidden)
      frame = requestAnimationFrame(paint);
  }
  function paint(now) {
    frame = 0;
    if (!active || paused || document.hidden) return;
    if (now - last < 1000 / (touch.matches ? 30 : 45) - 1) {
      wake();
      return;
    }
    last = now;
    const age = Math.max(0, now - start),
      isWork = active === station,
      building = gesture === "assemble";
    const u = building ? clamp(age / 790) : 1;
    const id = isWork && u > 0.8 ? project : null;
    const phase = building ? clamp((age - 790) / 1950) : clamp(age / length);
    const pose = building ? "role0" : gesture;
    const dist = Math.hypot(look[0] - target[0], look[1] - target[1]);
    look = look.map((v, i) => v + (target[i] - v) * 0.24);
    const blink = Math.max(0, 1 - Math.abs((age % 3950) - 2160) / 88);
    player.draw({
      time: now,
      paused: false,
      mode: id ? 1 : 0,
      project: id,
      pose,
      phase,
      progress: u,
      sub: 0,
      speed: 0,
      look,
      blink,
      lcd: id ? lcdLabels[projectSlugs.indexOf(id)] : "",
      color: roles[id]?.color || yellow,
    });
    // A gesture can end mid-blink. Keep drawing until the lids reopen.
    if (blink > 0 || age < length + 160 || dist > 0.05 || now - lastMotion < 430)
      wake();
  }
  const inView = new Set();
  function park() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    if (active) active.classList.remove("ready");
    drag = null;
    rig.remove();
    active = null;
  }
  function dock() {
    const next =
      paused || document.hidden || failed || !player
        ? null
        : inView.has(station)
          ? station
          : inView.has(flight)
            ? flight
            : null;
    if (signal.aborted || next === active) return;
    park();
    if (!next) return;
    active = next;
    const workMode = next === station;
    rig.setAttribute("aria-label", workMode ? labels.play : labels.wave);
    next.append(rig);
    next.classList.add("ready");
    look = target = [0, 0];
    player.rotate(null);
    if (workMode && !assembled) {
      assembled = true;
      act("assemble", 2740);
    } else if (workMode) act("role0", 1950);
    else act("wave", 1900);
  }
  // Listen before imports and model loading, while the canvas is still detached.
  listen(canvas, "webglcontextlost", () => {
    failed = true;
    park();
    player?.dispose();
    player = null;
  });
  let loadTimer;
  function scheduleLoad() {
    clearTimeout(loadTimer);
    if (paused || player || loading || failed || !inView.size || document.hidden)
      return;
    // A smooth jump to Contact can pass through the project section. Keep
    // the static robot until the user settles instead of starting two draws.
    if (touch.matches) loadTimer = setTimeout(load, 350);
    else load();
  }
  async function load() {
    if (
      signal.aborted ||
      paused ||
      player ||
      loading ||
      failed ||
      navigator.connection?.saveData ||
      document.hidden
    )
      return;
    loading = true;
    try {
      const gl = canvas.getContext("webgl2", {
        antialias: true,
        alpha: true,
        powerPreference: "low-power",
      });
      if (!gl) {
        failed = true;
        return;
      }
      const [{ createPlayer }, { MeshoptDecoder }] = await Promise.all([
        import("@/arcade/player"),
        import("three/addons/libs/meshopt_decoder.module.js"),
      ]);
      if (signal.aborted || paused || !inView.size) return;
      if (failed || gl.isContextLost()) return;
      const loaded = await createPlayer(rig, canvas, gl, undefined, {
        modelUrl: "/studio/DZ-01.glb",
        surfaceUrl: "/studio/surfaces.webp",
        decoder: MeshoptDecoder,
      });
      if (signal.aborted || failed || gl.isContextLost()) {
        loaded.dispose();
        return;
      }
      player = loaded;
      dock();
    } catch (error) {
      failed = true;
      park();
      console.warn("DZ-01", error);
    } finally {
      loading = false;
    }
  }
  const visible = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.intersectionRatio > 0.16) inView.add(e.target);
        else inView.delete(e.target);
      }
      scheduleLoad();
      dock();
    },
    { threshold: [0, 0.17, 0.55] },
  );
  for (const node of [station, flight]) visible.observe(node);

  listen(rig, "click", (e) => {
    if (drag?.moved && e.detail) {
      drag = null;
      return;
    }
    if (active === station) {
      action = (action + 1) % 3;
      act("role" + action, roleDurations[action]);
    } else act("wave", 1900);
  });
  listen(rig, "keydown", (e) => {
    if (!["ArrowLeft", "ArrowRight", "Home"].includes(e.key)) return;
    e.preventDefault();
    player.rotate(
      e.key === "Home" ? null : e.key === "ArrowLeft" ? -0.55 : 0.55,
    );
    lastMotion = performance.now();
    wake();
  });
  listen(rig, "pointerdown", (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    drag = { id: e.pointerId, x: e.clientX, origin: e.clientX, moved: false };
    rig.setPointerCapture(e.pointerId);
  });
  listen(rig, "pointermove", (e) => {
    if (!drag || !rig.hasPointerCapture(e.pointerId) || e.pointerId !== drag.id)
      return;
    if (Math.abs(e.clientX - drag.origin) > 5) drag.moved = true;
    if (!drag.moved) return;
    player.rotate(((e.clientX - drag.x) * 5) / rig.clientWidth);
    drag.x = e.clientX;
    lastMotion = performance.now();
    wake();
  });
  listen(rig, "lostpointercapture", () => {
    if (drag?.moved) {
      player?.rotate(null);
      lastMotion = performance.now();
      wake();
    }
  });
  let pointerFrame = 0;
  listen(
    window,
    "pointermove",
    (e) => {
      if (
        paused ||
        e.pointerType !== "mouse" ||
        pointerFrame ||
        (!visibleHero && !active)
      )
        return;
      pointerFrame = requestAnimationFrame(() => {
        pointerFrame = 0;
        if (paused) return;
        if (visibleHero) {
          orbit.style.setProperty(
            "--dx",
            (e.clientX / innerWidth - 0.5) * 18 + "px",
          );
          orbit.style.setProperty(
            "--dy",
            (e.clientY / innerHeight - 0.5) * 13 + "px",
          );
        }
        if (!active) return;
        const r = rig.getBoundingClientRect(),
          x = e.clientX - r.left - r.width / 2,
          y = e.clientY - r.top - r.height * 0.34,
          d = Math.max(130, Math.hypot(x, y));
        target = [(x * 8) / d, (y * 7) / d];
        wake();
      });
    },
    { passive: true },
  );
  let manual = false;
  try {
    manual = sessionStorage.getItem("dz.paused") === "1";
  } catch {}
  function preferences() {
    paused = reduced.matches || manual;
    scheduleLoad();
    root.classList.toggle("quiet", paused);
    const label = reduced.matches
      ? labels.reduced
      : paused
        ? labels.resume
        : labels.pause;
    motion.title = label;
    motion.querySelector("span").textContent = label;
    motion.disabled = reduced.matches;
    if (paused) {
      for (const a of live) a.cancel();
      cleanup();
      park();
      orbit.removeAttribute("style");
    } else {
      if (scrollY < innerHeight * 0.55) intro();
      dock();
    }
  }
  listen(motion, "click", () => {
    manual = !manual;
    try {
      sessionStorage.setItem("dz.paused", manual ? "1" : "0");
    } catch {}
    preferences();
  });
  listen(reduced, "change", preferences);
  listen(document, "visibilitychange", () => {
    scheduleLoad();
    dock();
  });
  preferences();
  return () => {
    lifecycle.abort();
    clearTimeout(loadTimer);
    for (const observer of [
      lineLength,
      heroObserver,
      slidesObserver,
      projectsObserver,
      visible,
    ])
      observer.disconnect();
    cancelAnimationFrame(scrollFrame);
    cancelAnimationFrame(pointerFrame);
    paused = true;
    for (const a of live) a.cancel();
    cleanup();
    park();
    player?.dispose();
    orbit.removeAttribute("style");
    root.classList.remove("quiet", "short-lines");
  };
}
