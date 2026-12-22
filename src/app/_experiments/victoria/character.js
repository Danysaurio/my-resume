import * as T from "three";
import { loadModel, install, pose } from "./rig.js";
import { celebration, duration } from "./wave.js";

async function stage() {
  const frame = document.getElementById("workbench");
  const canvas = document.getElementById("canvas");
  const viewer = document.getElementById("viewer");
  const spin = document.getElementById("spin");
  const wave = document.getElementById("wave");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (
    !canvas.getContext("webgl2", {
      alpha: true,
      antialias: true,
      powerPreference: "low-power",
    })
  )
    throw Error("WebGL 2");
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  await loadModel();
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.01, 50);
  camera.position.set(0, 1.58, 6);
  camera.lookAt(0, 1.16, 0);
  const hero = new T.Group(),
    body = new T.Group(),
    cut = new T.PerspectiveCamera(),
    torch = new T.Object3D();
  for (const name of [
    "Chispa",
    "Cabeza",
    "Vestido",
    "ManoL",
    "ManoR",
    "PieL",
    "PieR",
  ]) {
    const piece = new T.Group();
    piece.name = name;
    if (name === "Chispa") {
      const light = new T.Group();
      light.name = "Destello";
      piece.add(light);
    }
    hero.add(piece);
  }
  install(hero);
  body.add(...hero.children);
  hero.add(body);
  scene.add(hero);
  const model = hero.getObjectByName("VictoriaTripo");
  const fabric = model.material;
  const grid = new T.MeshBasicMaterial({
    wireframe: true,
    color: 0xffcd8b,
    transparent: true,
    opacity: 0.52,
  });
  const ambient = new T.HemisphereLight(0xfff1e1, 0x9a858e, 1.8);
  scene.add(ambient);
  for (const [hex, power, x, y, z] of [
    [0xffdfad, 2.55, -3, 5, 4],
    [0x99c5ff, 2, 3, 2, -2],
    [0xff973d, 3.4, -2, 1, -3],
    [0xffe6d6, 0.72, 1, 2, 4],
  ]) {
    const light = new T.DirectionalLight(hex, power);
    light.position.set(x, y, z);
    scene.add(light);
  }
  const shadow = document.createElement("canvas");
  shadow.width = 128;
  shadow.height = 128;
  const g = shadow.getContext("2d"),
    grad = g.createRadialGradient(64, 64, 0, 64, 64, 62);
  grad.addColorStop(0, "#fff");
  grad.addColorStop(1, "#fff0");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const dance = celebration(hero, body, scene, new T.CanvasTexture(shadow));
  dance.begin();
  const lights = scene.children.find((o) => o !== hero && o.isGroup);
  let angle = -0.25,
    dragging = null,
    x = 0,
    playStart = null,
    frameId = 0;
  function draw(t = 5.61) {
    dance.pose(t, cut, torch, pose, true);
    hero.rotation.y = angle;
    lights.rotation.y = angle;
    renderer.render(scene, camera);
  }
  function resize() {
    const { width, height } = frame.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setPixelRatio(Math.min(2.3, window.devicePixelRatio || 1));
    renderer.setSize(width, height, false);
    const ar = width / height,
      half = Math.max(1.295, 1.02 / ar);
    camera.left = -half * ar;
    camera.right = half * ar;
    camera.top = half;
    camera.bottom = -half;
    camera.updateProjectionMatrix();
    draw();
  }
  // Composite the same skinned mesh twice at the exact same angle.
  function comparison() {
    const split = document.getElementById("split");
    const plate = split.parentElement;
    const textured = document.getElementById("colorModel");
    const wire = document.getElementById("wireModel");
    renderer.setPixelRatio(1);
    renderer.setSize(900, 900, false);
    camera.left = camera.bottom = -1.25;
    camera.right = camera.top = 1.25;
    camera.updateProjectionMatrix();
    angle = 0.33;
    for (const [layer, material] of [
      [textured, fabric],
      [wire, grid],
    ]) {
      model.material = material;
      draw();
      layer.getContext("2d").drawImage(canvas, 0, 0);
      layer.hidden = false;
    }
    model.material = fabric;
    angle = -0.25;
    split.oninput = () => plate.style.setProperty("--split", split.value + "%");
    split.hidden = plate.querySelector(".bar").hidden = false;
    plate.querySelector("img").hidden = true;
    document.getElementById("dragHint").textContent =
      document.documentElement.lang === "en"
        ? "Drag to compare mesh and texture"
        : "Desliza para comparar malla y textura";
  }
  comparison();
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(frame);
  resize();
  function rotate(a) {
    angle = a;
    spin.setAttribute(
      "aria-valuenow",
      Math.round(((((angle * 180) / Math.PI) % 360) + 360) % 360) % 360,
    );
    if (playStart === null) draw();
  }
  function end() {
    dragging = null;
    spin.classList.remove("dragging");
  }
  spin.onpointerdown = (e) => {
    if (e.button !== 0 || dragging !== null) return;
    dragging = e.pointerId;
    spin.setPointerCapture(dragging);
    x = e.clientX;
    spin.classList.add("dragging");
  };
  spin.onpointermove = (e) => {
    if (dragging !== e.pointerId) return;
    rotate(angle + (e.clientX - x) * 0.016);
    x = e.clientX;
  };
  spin.onpointerup =
    spin.onlostpointercapture =
    spin.onpointercancel =
      (e) => {
        if (e.pointerId === dragging) end();
      };
  spin.onkeydown = (e) => {
    const amount = {
      ArrowLeft: -0.32,
      ArrowRight: 0.32,
      ArrowUp: 0.32,
      ArrowDown: -0.32,
      Home: -angle,
      End: Math.PI * 2 - angle - 0.018,
    }[e.key];
    if (amount !== undefined) {
      e.preventDefault();
      rotate(angle + amount);
    }
  };
  function stop() {
    cancelAnimationFrame(frameId);
    playStart = null;
    wave.removeAttribute("aria-busy");
    draw();
  }
  function animate(now) {
    const t = Math.max(0, (now - playStart) / 1000);
    if (t >= duration) {
      stop();
      return;
    }
    draw(t);
    frameId = requestAnimationFrame(animate);
  }
  function greet() {
    showStage("model");
    stop();
    rotate(-0.08);
    playStart = performance.now();
    wave.setAttribute("aria-busy", "true");
    if (
      reduced.matches ||
      document.documentElement.classList.contains("paused")
    ) {
      draw(3.72);
      wave.removeAttribute("aria-busy");
      playStart = null;
      return;
    }
    frameId = requestAnimationFrame(animate);
  }
  function showStage(name) {
    stop();
    viewer.dataset.mode = name;
    spin.hidden = name === "art";
    model.material = name === "mesh" ? grid : fabric;
    viewer
      .querySelectorAll("[data-layer]")
      .forEach((b) => b.setAttribute("aria-pressed", b.dataset.layer === name));
    if (name !== "art") draw();
  }
  document.querySelectorAll("[data-layer]").forEach((b) => {
    b.disabled = false;
    b.onclick = () => showStage(b.dataset.layer);
  });
  wave.onclick = greet;
  wave.disabled = false;
  viewer.classList.add("loaded");
  rotate(angle);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
  });
  document.querySelector(".motion").addEventListener("click", () => {
    if (playStart !== null) stop();
  });
}
stage().catch((e) => {
  document.getElementById("viewer").classList.add("fallback");

  document.getElementById("spin").hidden = true;
  console.warn("Vista ilustrada", e);
});
