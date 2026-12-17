import * as T from "three";
import { loadSurface } from "./finish";
import { createWardrobe } from "./costumes";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const rad = T.MathUtils.degToRad,
  lerp = T.MathUtils.lerp;
const clamp01 = (t) => Math.max(0, Math.min(1, t));
const step = (t, a, b) => T.MathUtils.smoothstep(t, a, b);
async function setup() {
  const field = document.querySelector(".field"),
    button = document.querySelector(".robot-btn");
  const c = document.createElement("canvas");
  c.setAttribute("aria-hidden", "true");
  c.id = "dz-view";
  const renderer = new T.WebGLRenderer({
    canvas: c,
    antialias: true,
    alpha: true,
    powerPreference: "low-power",
  });
  renderer.setClearColor(0, 0);
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-3.25, 3.25, 3.25, -3.25, 0.1, 50);
  camera.position.set(0, 3.5, 11);
  camera.lookAt(0, 2.12, 0);
  const projectId = field.closest("[data-project]")?.dataset.project;
  const [{ scene: model, animations }, atlas] = await Promise.all([
    new GLTFLoader().loadAsync("/robot/DZ-01.glb"),
    loadSurface(),
  ]);
  // Keep shader setup out of the WebGL initialization task.
  await new Promise(requestAnimationFrame);
  const studio = new RoomEnvironment(),
    pm = new T.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(studio, 0.05).texture;
  scene.environmentIntensity = 0.72;
  studio.dispose();
  pm.dispose();
  function soft(color, power, x, y, z) {
    const l = new T.DirectionalLight(color, power);
    l.position.set(x, y, z);
    scene.add(l);
  }
  soft(0xffefd9, 2.22, -4, 6, 4);
  soft(0x9dbfff, 1.4, 5, 1, 2);
  soft(0x77e6ff, 3.2, -2, 3, -4);
  const turntable = new T.Group();
  scene.add(turntable);
  turntable.add(model);
  const joints = {},
    rest = {},
    home = {};
  model.traverse((o) => {
    if (o.name.startsWith("DZ_")) {
      const n = o.name.slice(3);
      joints[n] = o;
      rest[n] = o.position.clone();
      home[n] = o.quaternion.clone();
    }
  });
  const selectOutfit = createWardrobe(joints, atlas);
  const mixer = new T.AnimationMixer(model);
  const action = mixer.clipAction(animations[0]);
  action.play();
  const chest = document.createElement("canvas");
  chest.width = 256;
  chest.height = 128;
  const pen = chest.getContext("2d"),
    display = new T.CanvasTexture(chest);
  display.colorSpace = T.SRGBColorSpace;
  const lcd = new T.Mesh(
    new T.PlaneGeometry(0.724, 0.365),
    new T.MeshBasicMaterial({ map: display, toneMapped: false }),
  );
  lcd.position.set(0, 0.62, 0.461);
  joints.Body.add(lcd);
  let code = "";
  function write(str, color) {
    const next = str + color;
    if (code === next) return;
    code = next;
    lcd.visible = !!str;
    joints.Display.visible = !str;
    if (!str) return;
    pen.fillStyle = "#06233c";
    pen.fillRect(0, 0, 256, 128);
    pen.fillStyle = color;
    pen.font = "bold " + (str.length >= 5 ? 63 : 86) + "px monospace";
    pen.textAlign = "center";
    pen.textBaseline = "middle";
    pen.fillText(str, 128, 66, 238);
    display.needsUpdate = true;
  }
  const jets = ["FootL", "FootR"].map((n) => {
    const g = new T.Group();
    joints[n].add(g);
    g.position.set(0, -0.37, -0.032);
    for (const [r, h, color] of [
      [0.135, 0.6, 0x159aff],
      [0.088, 0.4, 0x91fcff],
    ]) {
      const flame = new T.Mesh(
        new T.ConeGeometry(r, h, 12),
        new T.MeshBasicMaterial({
          color,
          transparent: true,
          opacity: 0.84,
          depthWrite: false,
          blending: T.AdditiveBlending,
          toneMapped: false,
        }),
      );
      flame.rotation.x = Math.PI;
      flame.position.y = -h * 0.5;
      g.add(flame);
    }
    return g;
  });
  field.append(c);
  let spin = 0,
    goal = 0,
    drag = null,
    suppress = false,
    cache = null,
    previous = performance.now(),
    lastWidth = 0;
  function fit() {
    const side = Math.round(
      Math.min(
        1260,
        Math.max(140, field.clientWidth * 1.25 * Math.min(devicePixelRatio, 2)),
      ),
    );
    if (side !== lastWidth) {
      renderer.setSize(side, side, false);
      lastWidth = side;
    }
    if (cache) renderer.render(scene, camera);
  }
  new ResizeObserver(fit).observe(field);
  fit();
  button.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    drag = { id: e.pointerId, x: e.clientX, start: goal };
    suppress = false;
    button.setPointerCapture(e.pointerId);
  });
  button.addEventListener("pointermove", (e) => {
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.x;
    if (Math.abs(dx) > 4) suppress = true;
    if (suppress) {
      goal = drag.start + (dx / Math.max(field.clientWidth, 180)) * 6.28;
      paintStatic();
    }
  });
  button.addEventListener("lostpointercapture", () => {
    drag = null;
  });
  button.addEventListener(
    "click",
    (e) => {
      if (suppress && e.detail) {
        e.stopImmediatePropagation();
        suppress = false;
      }
    },
    true,
  );
  button.addEventListener("keydown", (e) => {
    if (!["ArrowLeft", "ArrowRight", "Home"].includes(e.key)) return;
    e.preventDefault();
    goal =
      e.key === "Home"
        ? 0
        : goal + ((e.key === "ArrowRight" ? 1 : -1) * Math.PI) / 6;
    paintStatic();
  });
  button.ondblclick = () => {
    goal = 0;
    paintStatic();
  };
  const breakaways = {
    LegL: [-0.33, -0.17, -0.18, -12, 0],
    LegR: [0.33, -0.17, -0.18, 12, 0.05],
    FootL: [-0.16, -0.07, 0.21, 17, 0.1],
    FootR: [0.16, -0.07, 0.21, -17, 0.14],
    ArmL: [-0.59, 0.17, 0.02, -19, 0.23],
    ArmR: [0.59, 0.17, 0.02, 19, 0.28],
    ForeL: [-0.09, -0.26, 0.13, 25, 0.33],
    ForeR: [0.09, -0.26, 0.13, -25, 0.38],
    HandL: [0, -0.21, 0.02, 4, 0.43],
    HandR: [0, -0.21, 0.02, -4, 0.46],
    Head: [0, 0.46, 0.04, 8, 0.5],
    Antenna: [0, 0.19, 0, -14, 0.56],
  };
  function paintStatic() {
    if (cache?.paused) draw(cache);
  }
  function draw(s) {
    cache = s;
    const {
      time: t,
      paused,
      mode,
      pose,
      phase: p,
      progress: u,
      sub,
      speed,
      look,
      blink,
    } = s;
    const dt = Math.min(0.08, Math.max(0.001, (t - previous) / 1000));
    previous = t;
    const live = !paused;
    const costume = selectOutfit(
      projectId ?? s.project ?? null,
      t,
      live && !projectId,
    );
    const change = costume ? Math.sin(Math.PI * costume.entry) : 0;
    const sway = live ? Math.sin(t * 0.0032) : 0;
    const gesture = (name) =>
      live && pose === name ? Math.sin(p * Math.PI) : 0;
    const turn = gesture("spin"),
      jump = gesture("jump"),
      wave = gesture("wave"),
      raise = gesture("power");
    const scan = gesture("scan"),
      pulse = gesture("pulse"),
      receipt = gesture("ticket"),
      party = gesture("party"),
      type = gesture("code");
    const lift = live && mode === 2 ? 0.32 + 0.65 * Math.sin(sub * Math.PI) : 0;
    const thrust =
      clamp01(Math.abs(speed) * 1.6 + lift * 0.7 + raise * 0.7) *
      step(u, 0.81, 1);
    const floating = (live ? 0.021 * sway : 0) + thrust * 0.31;
    const stepAnim =
      live && pose === "spin"
        ? 52 + 48 * p
        : live && pose === "jump"
          ? 52 + 48 * p
          : live && pose === "wave"
            ? 1 + 50 * p
            : 1;
    for (const n in joints) {
      const j = joints[n];
      j.position.copy(rest[n]);
      j.quaternion.copy(home[n]);
      j.scale.setScalar(1);
    }
    mixer.setTime((stepAnim - 1) / 24);
    if (pose === "jump") joints.Base.quaternion.identity();
    spin = live ? lerp(spin, goal, 1 - Math.exp(-dt * 19)) : goal;
    turntable.rotation.y =
      spin -
      (costume ? 0.16 : 0.28) +
      look[0] * 0.011 +
      (live
        ? -0.5 * speed +
          (costume ? 0.13 : 0.34) * Math.sin((mode + sub) * Math.PI * 1.3)
        : 0);
    turntable.position.y = floating + 0.15 * (1 - u) - 0.1 * (jump + turn);
    turntable.scale.setScalar(1 - (1 - u) * 0.15 - 0.052 * (turn + jump));
    joints.Body.rotateZ(
      -speed * 0.14 +
        Math.sin(sub * 5) * lift * 0.09 +
        0.09 * scan -
        0.075 * receipt,
    );
    joints.Head.rotateY(
      0.17 + look[0] * 0.034 + speed * 0.21 + 0.13 * type - 0.24 * receipt,
    );
    joints.Head.rotateX(look[1] * 0.019 - 0.045 + speed * 0.11);
    joints.Head.rotateZ(
      sway * 0.028 - 0.08 * pulse + 0.17 * party + 0.12 * scan,
    );
    joints.Antenna.rotateZ(sway * 0.07 + speed * 0.35 + 0.22 * raise);
    joints.Gaze.position.x += look[0] * 0.012;
    joints.Gaze.position.y -= look[1] * 0.013;
    joints.Gaze.position.z -= Math.min(
      0.048,
      joints.Gaze.position.lengthSq() * 0.43 - 0.012,
    );
    joints.Eye.scale.y *= 1 - blink * 0.96;
    for (const [suffix, sign] of [
      ["L", -1],
      ["R", 1],
    ]) {
      const a = joints["Arm" + suffix],
        f = joints["Fore" + suffix],
        hand = joints["Hand" + suffix];
      if (costume) {
        // The project rig positions both grips relative to its props.
        a.rotateZ(sign * 0.14 * thrust);
        hand.rotateY(sign * 0.07 * sway);
      } else {
        const point =
          (mode === 1 && sign < 0 ? 0.26 + 0.46 * Math.sin(sub * Math.PI) : 0) *
          (1 - wave);
        a.rotateZ(
          sign *
            (0.51 * thrust +
              point +
              0.76 * party +
              0.53 * raise +
              receipt * 0.26 +
              scan * 0.21),
        );
        f.rotateZ(
          sign * (point * 0.77 + 0.46 * party + 0.49 * type + raise * 0.42),
        );
        f.rotateX(
          0.18 + 0.59 * pulse + 0.56 * receipt + 0.48 * scan + type * 0.66,
        );
        hand.rotateY(sign * (0.16 + 0.2 * sway + party * 0.75 + type * 0.66));
      }
      for (const [letter, dir] of [
        ["A", 1],
        ["B", -1],
      ]) {
        joints["Claw" + suffix + letter].rotateZ(
          dir * (0.04 * sway + 0.18 * speed + 0.16 * party + 0.12 * type),
        );
      }
      joints["Leg" + suffix].rotateX(thrust * (0.24 + sign * 0.25));
      joints["Leg" + suffix].rotateZ(sign * thrust * 0.13);
      joints["Foot" + suffix].rotateX(-thrust * 0.12);
    }
    for (const [id, v] of Object.entries(breakaways)) {
      const spread = 1 - step(u, v[4], v[4] + 0.44),
        j = joints[id];
      j.position.x += v[0] * spread;
      j.position.y += v[1] * spread;
      j.position.z += v[2] * spread;
      j.rotateZ(rad(v[3]) * spread);
      if (id === "Head") j.rotateY(-0.35 * spread);
    }
    if (change > 0) {
      turntable.rotation.y -= change * 0.48;
      turntable.position.y += change * 0.17;
      joints.Head.position.y += change * 0.13;
    }
    costume?.animate(s);
    jets.forEach((j, i) => {
      j.visible = thrust > 0.035;
      j.scale.y = thrust * (0.86 + 0.18 * Math.sin(0.041 * t + i));
    });
    write(mode ? s.lcd : "", s.color);
    renderer.render(scene, camera);
  }
  c.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    field.classList.remove("three-ready");
    window.dzRender = null;
    window.dispatchEvent(new Event("dzavailability"));
  });
  c.addEventListener("webglcontextrestored", () => {
    field.classList.add("three-ready");
    window.dzRender = draw;
    if (cache) draw(cache);
    window.dispatchEvent(new Event("dzavailability"));
  });
  field.classList.add("three-ready");
  window.dzRender = draw;
  window.dispatchEvent(new Event("dzready"));
}
setup().catch((err) => console.warn("DZ 3D: " + err.message));
