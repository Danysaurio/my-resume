import * as T from "three";
import { loadSurface } from "./finish";
import { createWardrobe } from "./costumes";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const rad = T.MathUtils.degToRad,
  lerp = T.MathUtils.lerp;
const clamp01 = (t) => Math.max(0, Math.min(1, t));
const step = (t, a, b) => T.MathUtils.smoothstep(t, a, b);
export async function createPlayer(
  field,
  c,
  context,
  onProgress,
  { modelUrl = "/robot/DZ-01.glb?v=patina", surfaceUrl, decoder } = {},
) {
  const renderer = new T.WebGLRenderer({
    canvas: c,
    context,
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
  const loader = new GLTFLoader();
  if (decoder) loader.setMeshoptDecoder(decoder);
  const [{ scene: model, animations }, atlas] = await Promise.all([
    loader.loadAsync(modelUrl, onProgress),
    loadSurface(surfaceUrl),
  ]);
  // Keep shader setup out of the WebGL initialization task.
  await new Promise(requestAnimationFrame);
  const studio = new RoomEnvironment(),
    pm = new T.PMREMGenerator(renderer);
  const environment = pm.fromScene(studio, 0.05);
  scene.environment = environment.texture;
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
  // Blender starts in the one-foot greeting. Keep the authored pose and
  // sample its clip separately so pointer tracking never fights the mixer.
  const greeting = model.clone();
  const waveRig = {};
  greeting.traverse((o) => {
    if (o.name.startsWith("DZ_")) waveRig[o.name.slice(3)] = o;
  });
  const mixer = new T.AnimationMixer(greeting);
  mixer.clipAction(animations[0]).play();
  const waveParts = [
    "Body",
    "Head",
    "Antenna",
    "ArmL",
    "ForeL",
    "HandL",
    "ArmR",
    "ForeR",
    "HandR",
    "LegL",
    "LegR",
    "FootL",
    "FootR",
  ];
  for (const n of waveParts) home[n].identity();
  for (const side of ["L", "R"]) {
    const sign = side === "L" ? -1 : 1;
    // The glove rig points along local +Y from shoulder to fingertip.
    home["Arm" + side].setFromAxisAngle(
      new T.Vector3(0, 0, 1),
      -sign * (Math.PI - 0.49),
    );
    home["Fore" + side].setFromAxisAngle(new T.Vector3(0, 0, 1), -sign * 0.45);
    rest["Arm" + side].x = sign * 0.566;
  }
  rest.Gaze.set(0, 0, 0.175);
  const iris = model.getObjectByName("Shell_Gaze");
  const bezel = new T.Mesh(
    new T.TorusGeometry(0.39, 0.021, 10, 64),
    new T.MeshStandardMaterial({
      color: 0x203656,
      metalness: 0.42,
      roughness: 0.4,
    }),
  );
  bezel.position.set(0, 0.008, 0.015);
  joints.Eye.add(bezel);
  const selectOutfit = createWardrobe(joints, atlas);
  const chest = document.createElement("canvas");
  chest.width = 256;
  chest.height = 128;
  const pen = chest.getContext("2d"),
    display = new T.CanvasTexture(chest);
  display.colorSpace = T.SRGBColorSpace;
  const lcd = new T.Mesh(
    new T.PlaneGeometry(0.786, 0.489),
    new T.MeshBasicMaterial({ map: display, toneMapped: false }),
  );
  lcd.position.set(0, 0.704, 0.441);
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
  let spin = 0,
    goal = 0,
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
  const sizeObserver = new ResizeObserver(fit);
  sizeObserver.observe(field);
  fit();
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
    const salute =
      !costume && wave > 0 ? step(p, 0, 0.23) * (1 - step(p, 0.78, 1)) : 0;
    if (salute) mixer.setTime(1.55 * step(p, 0.18, 0.83));
    for (const n in joints) {
      const j = joints[n];
      j.position.copy(rest[n]);
      j.quaternion.copy(home[n]);
      if (salute && waveParts.includes(n))
        j.quaternion.slerp(waveRig[n].quaternion, salute);
    }
    joints.Base.rotation.y = turn ? Math.PI * 2 * step(p, 0.06, 0.94) : 0;
    const air = jump
      ? Math.pow(Math.max(0, Math.sin(Math.PI * step(p, 0.14, 0.88))), 0.8)
      : 0;
    joints.Hip.position.y += 0.68 * air - 0.12 * (jump - air);
    joints.Base.rotation.x = -0.14 * air;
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
      0.17 +
        0.24 * salute +
        look[0] * 0.034 +
        speed * 0.21 +
        0.13 * type -
        0.24 * receipt,
    );
    joints.Head.rotateX(look[1] * 0.019 - 0.045 + speed * 0.11);
    joints.Head.rotateZ(
      sway * 0.028 - 0.08 * pulse + 0.17 * party + 0.12 * scan,
    );
    joints.Antenna.rotateZ(sway * 0.07 + speed * 0.35 + 0.22 * raise);
    if (salute) joints.Gaze.position.lerp(waveRig.Gaze.position, salute);
    joints.Gaze.position.x += look[0] * 0.012;
    joints.Gaze.position.y -= look[1] * 0.013;
    const close = Math.min(1, blink * 1.07);
    joints.LidTop.rotation.x = -lerp(Math.PI / 2, 0.011, close);
    joints.LidBottom.rotation.x = -joints.LidTop.rotation.x;
    const dilation = 1 + 0.025 * sway + 0.055 * (scan + pulse + wave);
    iris.scale.set(dilation, dilation, 1);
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
            (1 - salute) *
            (0.92 * air +
              1.35 * turn +
              0.51 * thrust +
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
          (1 - salute) *
            (0.18 + 0.59 * pulse + 0.56 * receipt + 0.48 * scan + type * 0.66),
        );
        hand.rotateY(
          (1 - salute) *
            sign *
            (0.16 + 0.2 * sway + party * 0.75 + type * 0.66),
        );
      }
      // Close the fingers towards the palm, then lay the thumb over the knuckles.
      const open = suffix === "L" ? salute : 0;
      const effort = Math.max(air, turn, thrust, raise);
      const relax = 1 - open;
      if (!costume) {
        f.rotateX(relax * (0.1 + sign * 0.035 + 0.024 * sway));
        hand.rotateX(-relax * (0.08 + sign * 0.032));
        hand.rotateY(sign * relax * (0.68 - 0.16 * sway - 0.23 * effort));
        hand.rotateZ(sign * relax * (0.045 + 0.06 * effort));
      }
      const tool = projectId ?? s.project;
      const cradle =
        costume &&
        (((tool === "ingen" || tool === "vicoria") && sign > 0) ||
          (tool === "denticita" && sign < 0));
      const curl = costume
        ? cradle
          ? 0.64
          : 0.86
        : 0.94 + 0.06 * effort + sign * 0.014 * sway;
      for (const [i, finger] of ["Index", "Middle", "Little"].entries()) {
        const key = "Hand" + suffix + finger;
        const flex = curl + (i - 1) * 0.045;
        joints[key].rotation.set(1.36 * flex, 0, (i - 1) * 0.028, "ZXY");
        joints[key + "Tip"].rotation.set(1.48 * flex, 0, 0);
        if (open) {
          joints[key].quaternion.slerp(home[key], open);
          joints[key + "Tip"].quaternion.slerp(home[key + "Tip"], open);
        }
      }
      const thumb = "Hand" + suffix + "Thumb";
      joints[thumb].position.z = lerp(0.075, rest[thumb].z, open);
      joints[thumb].rotation.set(1.12, 0, -0.37, "ZXY");
      joints[thumb + "Tip"].rotation.set(-0.46, 0, 0.99, "ZXY");
      if (open) {
        joints[thumb].quaternion.slerp(home[thumb], open);
        joints[thumb + "Tip"].quaternion.slerp(home[thumb + "Tip"], open);
      }
      joints["Leg" + suffix].rotateX(air * sign * 0.52);
      joints["Foot" + suffix].rotateX(-air * sign * 0.32);
      joints["Leg" + suffix].rotateX(thrust * (0.24 + sign * 0.25));
      joints["Leg" + suffix].rotateZ(sign * thrust * 0.13);
      joints["Foot" + suffix].rotateX(-thrust * 0.12);
    }
    for (const [id, v] of Object.entries(breakaways)) {
      const spread = 1 - step(u, v[4], v[4] + 0.44),
        j = joints[id];
      j.position.x += v[0] * spread;
      j.position.y += v[1] * spread * (/^(Fore|Hand)/.test(id) ? -1 : 1);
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
    const gaze = joints.Gaze.position;
    gaze.z = 0;
    gaze.clampLength(0, 0.112);
    gaze.z = 0.175 - gaze.lengthSq() * 0.88;
    jets.forEach((j, i) => {
      j.visible = thrust > 0.035;
      j.scale.y = thrust * (0.86 + 0.18 * Math.sin(0.041 * t + i));
    });
    write(mode ? s.lcd : "", s.color);
    renderer.render(scene, camera);
  }
  return {
    view: c,
    draw,
    dispose() {
      sizeObserver.disconnect();
      environment.dispose();
      renderer.dispose();
      if (!context.isContextLost()) renderer.forceContextLoss();
    },
    rotate(delta) {
      goal = delta === null ? 0 : goal + delta;
      paintStatic();
    },
  };
}
