import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

import { clamp, smooth } from "./robotPoses";
export type Gesture =
  | "jump"
  | "wave"
  | "spin"
  | "power"
  | "pulse"
  | "ticket"
  | "scan"
  | "party"
  | "code";
export type RobotFrame = {
  time: number;
  paused: boolean;
  pose: Gesture | null;
  phase: number;
  progress: number;
  stage: number;
  speed: number;
  look: [number, number];
  blink: number;
  lcd: string;
  color: string;
  rotation: number;
  excitement: number;
  hop: number;
  tilt: number;
  squash: number;
  glow: number;
};
type JointMap = Record<string, T.Object3D>;
const rad = T.MathUtils.degToRad;
const step = (v: number, a: number, b: number) => smooth(a, b, v);
const clamp01 = (v: number) => clamp(v, 0, 1);
const breakaways: Record<string, number[]> = {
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

/** Render one shared rig. Keep the Blender animation sample separate from procedural offsets. */
export async function createRobot(
  canvas: HTMLCanvasElement,
  signal: AbortSignal,
) {
  const context = canvas.getContext("webgl2", {
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  if (!context) throw new Error("WebGL2 unavailable");
  const response = await fetch("/robot/DZ-01.glb", { signal });
  if (!response.ok) throw new Error("DZ-01 " + response.status);
  const { scene: model, animations } = await new GLTFLoader().parseAsync(
    await response.arrayBuffer(),
    "/robot/",
  );
  signal.throwIfAborted();
  const renderer = new T.WebGLRenderer({
    canvas,
    context,
    alpha: true,
    antialias: true,
  });
  renderer.setClearColor(0, 0);
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-3.25, 3.25, 3.25, -3.25, 0.1, 50);
  camera.position.set(0, 3.5, 11);
  camera.lookAt(0, 2.12, 0);
  const studio = new RoomEnvironment(),
    pm = new T.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(studio, 0.05).texture;
  scene.environmentIntensity = 0.72;
  studio.dispose();
  pm.dispose();
  function soft(color: number, power: number, x: number, y: number, z: number) {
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
  const joints: JointMap = {},
    sample: JointMap = {};
  const reference = model.clone();
  function index(root: T.Object3D, out: JointMap) {
    root.traverse((o) => {
      if (o.name.startsWith("DZ_")) out[o.name.slice(3)] = o;
    });
  }
  index(model, joints);
  index(reference, sample);
  const mixer = new T.AnimationMixer(reference);
  const action = mixer.clipAction(animations[0]);
  action.play();
  const chest = document.createElement("canvas");
  chest.width = 256;
  chest.height = 128;
  const pen = chest.getContext("2d")!,
    display = new T.CanvasTexture(chest);
  display.colorSpace = T.SRGBColorSpace;
  const lcd = new T.Mesh(
    new T.PlaneGeometry(0.724, 0.365),
    new T.MeshBasicMaterial({ map: display, toneMapped: false }),
  );
  lcd.position.set(0, 0.62, 0.461);
  joints.Body.add(lcd);
  let code = "";
  function write(str: string, color: string) {
    const next = str + color;
    if (code === next) return;
    code = next;
    lcd.visible = !!str;
    joints.Display.visible = !str;
    if (!str) return;
    pen.fillStyle = "#06233c";
    pen.fillRect(0, 0, 256, 128);
    pen.fillStyle = color;
    pen.font =
      "bold " + Math.min(86, Math.floor(376 / str.length)) + "px monospace";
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

  let spin = 0,
    previous = performance.now(),
    lastWidth = 0;
  function resize() {
    const side = Math.round(
      clamp(
        canvas.getBoundingClientRect().width * Math.min(devicePixelRatio, 2),
        140,
        1250,
      ),
    );
    if (side !== lastWidth) {
      renderer.setSize(side, side, false);
      lastWidth = side;
    }
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();
  function draw(s: RobotFrame) {
    const {
      time: t,
      paused,
      pose,
      phase: p,
      progress: u,
      speed,
      look,
      blink,
      stage,
    } = s;
    const work = step(stage, 1.5, 2) * (1 - step(stage, 2, 2.5));
    const travel = step(stage, 3.35, 4) * (1 - step(stage, 4.25, 4.8));
    const ex = s.excitement;
    const dt = Math.min(0.08, Math.max(0.001, (t - previous) / 1000));
    previous = t;
    const live = !paused;
    const sway = live ? Math.sin(t * 0.0032) : 0;
    const gesture = (name: Gesture) =>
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

    const lift = live ? travel * (0.48 + 0.26 * sway) : 0;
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

    mixer.setTime((stepAnim - 1) / 24);
    for (const n in joints) {
      const joint = joints[n],
        base = sample[n];
      joint.position.copy(base.position);
      joint.quaternion.copy(base.quaternion);
      joint.scale.copy(base.scale);
    }
    if (pose === "jump") joints.Base.quaternion.identity();
    spin = live
      ? T.MathUtils.lerp(spin, s.rotation, 1 - Math.exp(-dt * 19))
      : s.rotation;
    turntable.rotation.y =
      spin -
      0.28 +
      look[0] * 0.011 +
      (live ? -0.46 * speed + 0.29 * Math.sin(stage * Math.PI * 1.3) : 0);
    turntable.position.y =
      floating +
      0.15 * (1 - u) -
      0.1 * (jump + turn) +
      0.15 * s.hop +
      ex * Math.abs(Math.sin(t * 0.008)) * 0.105;
    turntable.scale.setScalar(1 - (1 - u) * 0.15 - 0.052 * (turn + jump));
    turntable.scale.y *= 1 + s.squash;
    joints.Body.rotateZ(
      -speed * 0.14 +
        Math.sin(stage * 5) * lift * 0.09 +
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
    joints.Antenna.rotateZ(sway * 0.07 + s.tilt + 0.22 * raise);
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
    ] as const) {
      const a = joints["Arm" + suffix],
        f = joints["Fore" + suffix],
        hand = joints["Hand" + suffix];
      const point = (sign < 0 ? work * 0.43 : 0) * (1 - wave);
      a.rotateZ(
        sign *
          (0.51 * thrust +
            point +
            0.76 * party +
            0.53 * raise +
            0.49 * ex +
            0.3 * s.hop +
            receipt * 0.26 +
            scan * 0.21),
      );
      f.rotateZ(
        sign *
          (point * 0.77 +
            0.46 * party +
            0.49 * type +
            0.28 * ex +
            raise * 0.42),
      );
      f.rotateX(
        0.18 + 0.59 * pulse + 0.56 * receipt + 0.48 * scan + type * 0.66,
      );
      hand.rotateY(sign * (0.16 + 0.2 * sway + party * 0.75 + type * 0.66));
      for (const [letter, dir] of [
        ["A", 1],
        ["B", -1],
      ] as const) {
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
      j.position.y += (v[1] + 0.04 * Math.sin(t * 0.003 + v[4] * 15)) * spread;
      j.position.z += v[2] * spread;
      j.rotateZ(rad(v[3]) * spread);
      if (id === "Head") j.rotateY(-0.35 * spread);
    }
    jets.forEach((j, i) => {
      j.visible = thrust > 0.035;
      j.scale.y = thrust * (0.86 + 0.18 * Math.sin(0.041 * t + i));
    });

    write(s.lcd, s.color);
    lcd.scale.setScalar(1 + s.glow * 0.1);
    renderer.render(scene, camera);
  }
  function dispose() {
    observer.disconnect();
    mixer.stopAllAction();
    mixer.uncacheRoot(reference);
    const materials = new Set<T.Material>(),
      geometries = new Set<T.BufferGeometry>();
    scene.traverse((o) => {
      if (o instanceof T.Mesh) {
        geometries.add(o.geometry);
        for (const m of Array.isArray(o.material) ? o.material : [o.material])
          materials.add(m);
      }
    });
    geometries.forEach((g) => g.dispose());
    materials.forEach((m) => m.dispose());
    display.dispose();
    scene.environment?.dispose();
    renderer.dispose();
  }
  return { draw, resize, dispose };
}
export type RobotRenderer = Awaited<ReturnType<typeof createRobot>>;
