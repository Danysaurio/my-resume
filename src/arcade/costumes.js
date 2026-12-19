import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { roles } from "./roles";
import { applyFinish } from "./finish";
const pi = Math.PI,
  tau = pi * 2;
const smooth = (n, a, b) => T.MathUtils.smoothstep(n, a, b);
const steel = 0xaac5dd,
  white = 0xf9ffff,
  black = 0x102035,
  gold = 0xffad29;
const materials = new Map();
function paint(color) {
  if (color.isMaterial) return color;
  if (!materials.has(color))
    materials.set(
      color,
      new T.MeshStandardMaterial({
        color,
        metalness: color === steel || color === gold ? 0.65 : 0.12,
        roughness: color === steel ? 0.21 : 0.34,
      }),
    );
  return materials.get(color);
}
const glow = (color) => new T.MeshBasicMaterial({ color, toneMapped: false });
function add(parent, object, x = 0, y = 0, z = 0) {
  object.position.set(x, y, z);
  parent.add(object);
  return object;
}
function group(parent, ...args) {
  return add(parent, new T.Group(), ...args);
}
function mesh(g, geometry, color, x, y, z) {
  return add(g, new T.Mesh(geometry, paint(color)), x, y, z);
}
function box(g, c, x, y, z, w, h, d, r = 0.02) {
  return mesh(g, new RoundedBoxGeometry(w, h, d, 2, r), c, x, y, z);
}
const sphere = new T.SphereGeometry(1, 24, 16);
function orb(g, c, x, y, z, w, h = w, d = w) {
  const o = mesh(g, sphere, c, x, y, z);
  o.scale.set(w, h, d);
  return o;
}
function cyl(g, c, x, y, z, r, h, r2 = r) {
  return mesh(g, new T.CylinderGeometry(r, r2, h, 36), c, x, y, z);
}
function disk(g, c, x, y, z, r, h) {
  const o = cyl(g, c, x, y, z, r, h);
  o.rotation.x = pi / 2;
  return o;
}
function ring(g, c, x, y, z, r, thick) {
  return mesh(g, new T.TorusGeometry(r, thick, 10, 40), c, x, y, z);
}
function cable(g, c, pts, r) {
  return mesh(
    g,
    new T.TubeGeometry(
      new T.CatmullRomCurve3(pts.map((v) => new T.Vector3(...v))),
      24,
      r,
      8,
      false,
    ),
    c,
    0,
    0,
    0,
  );
}
function cut(g, c, path, depth, bevel = 0.015) {
  const geo = new T.ExtrudeGeometry(path, {
    depth,
    bevelEnabled: bevel > 0,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 3,
    curveSegments: 10,
  });
  geo.translate(0, 0, -depth / 2);
  return mesh(g, geo, c, 0, 0, 0);
}
function polygon(g, c, points, d = 0.03, r = 0.01) {
  const path = new T.Shape(points.map(([x, y]) => new T.Vector2(x, y)));
  return cut(g, c, path, d, r);
}
function sparkle(g, c, x, y, z, r) {
  const p = new T.Shape();
  p.moveTo(0, 1);
  p.quadraticCurveTo(0.1, 0.11, 0.76, 0);
  p.quadraticCurveTo(0.1, -0.11, 0, -1);
  p.quadraticCurveTo(-0.1, -0.11, -0.76, 0);
  p.quadraticCurveTo(-0.1, 0.11, 0, 1);
  const a = cut(g, c, p, 0.055, 0.012);
  a.position.set(x, y, z);
  a.scale.setScalar(r);
  return a;
}
function heart(g, c, x, y, z, r) {
  const p = new T.Shape();
  p.moveTo(0, -0.9);
  p.bezierCurveTo(-1.98, 0.48, -0.58, 1.46, 0, 0.52);
  p.bezierCurveTo(0.58, 1.46, 1.98, 0.48, 0, -0.9);
  const o = cut(g, c, p, 0.24, 0.06);
  o.position.set(x, y, z);
  o.scale.setScalar(r);
  return o;
}
function badge(g, c, x, y, z, w, h = 0.04) {
  box(g, c, x, y, z, w, h, 0.02, 0.008);
  box(g, c, x, y, z, h, w, 0.02, 0.008);
}
function flash(g, c, n, form = sparkle) {
  const parts = Array.from({ length: n }, (_, i) =>
    form(g, glow(i % 2 ? c : white), 0, 0, 0, 0.1),
  );
  return (p, x, y, z, reach = 1) => {
    for (const [i, o] of parts.entries()) {
      const t = (p - 0.16 - (i % 3) * 0.07) / 0.67;
      o.visible = t > 0 && t < 1;
      if (!o.visible) continue;
      const a = i * 2.4,
        r = (0.25 + 0.75 * t) * reach;
      o.position.set(
        x + Math.cos(a) * r,
        y + Math.sin(a) * r * 0.74 + t * 0.65,
        z + 0.3 * Math.cos(a),
      );
      o.scale.setScalar((0.11 + (i % 3) * 0.042) * Math.sin(pi * t));
      o.rotation.set(
        0,
        0.5 * Math.sin(t * tau + i),
        0.35 * Math.sin(a + t * 5),
      );
    }
  };
}
function tooth(g) {
  const p = new T.Shape();
  p.moveTo(0, 0.3);
  for (const s of [1, -1]) {
    if (s === 1) {
      p.bezierCurveTo(0.24, 0.44, 0.46, 0.3, 0.32, -0.01);
      p.bezierCurveTo(0.24, -0.27, 0.24, -0.43, 0.15, -0.43);
      p.bezierCurveTo(0.065, -0.43, 0.097, -0.1, 0, -0.095);
    } else {
      p.bezierCurveTo(-0.097, -0.1, -0.065, -0.43, -0.15, -0.43);
      p.bezierCurveTo(-0.24, -0.43, -0.24, -0.27, -0.32, -0.01);
      p.bezierCurveTo(-0.46, 0.3, -0.24, 0.44, 0, 0.3);
    }
  }
  return cut(g, white, p, 0.19, 0.047);
}
function textile(create) {
  return (...args) => {
    const piece = create(...args);
    piece.userData.fabric = true;
    return piece;
  };
}
const cloth = {
  box: textile(box),
  orb: textile(orb),
  cyl: textile(cyl),
  polygon: textile(polygon),
};
function dental({ joints, head, body, left, right, led }) {
  const mint = 0x11b7b6,
    deep = 0x087884;
  // Fabric cap, pleated mask and a head-mounted examination light.
  cloth.box(head, mint, 0, 1.19, -0.018, 1.52, 0.45, 1.18, 0.201);
  cloth.box(head, deep, 0, 1.078, 0, 1.5, 0.135, 1.16, 0.055);
  cloth.box(head, 0x61ece2, 0, 1.145, 0, 1.5, 0.065, 1.17, 0.03);
  for (const s of [-1, 1]) {
    cable(
      head,
      white,
      [
        [s * 0.38, 0.25, 0.64],
        [s * 0.65, 0.36, 0.51],
        [s * 0.72, 0.53, 0.11],
      ],
      0.022,
    );
    cable(
      head,
      white,
      [
        [s * 0.38, -0.015, 0.64],
        [s * 0.66, 0.11, 0.48],
        [s * 0.72, 0.48, 0.11],
      ],
      0.022,
    );
  }
  const mask = group(head, 0, 0.075, 0.63);
  cloth.box(mask, 0x65e6e4, 0, 0, 0, 0.99, 0.335, 0.17, 0.088);
  for (let i = -1; i <= 1; i++)
    cloth.box(mask, 0xb3fffa, 0, i * 0.075, 0.09, 0.83, 0.022, 0.02, 0.01);
  disk(head, black, 0, 1.208, 0.609, 0.236, 0.13);
  disk(head, steel, 0, 1.208, 0.69, 0.201, 0.072);
  disk(head, deep, 0, 1.208, 0.733, 0.164, 0.035);
  const lamp = orb(head, glow(0xeefffc), 0, 1.208, 0.76, 0.122, 0.122, 0.05);
  badge(head, white, 0.469, 1.218, 0.588, 0.194, 0.061);
  // A dental mirror and enamel sample, both attached to the gloves.
  const mirror = group(right);
  cyl(mirror, steel, 0, 0.35, 0, 0.042, 1.23);
  cyl(mirror, mint, 0, 0.09, 0, 0.078, 0.66);
  for (const h of [-0.2, -0.13, 0.33, 0.4])
    cyl(mirror, steel, 0, h, 0, 0.081, 0.032);
  const lens = group(mirror, 0, 1.02, 0);
  disk(lens, deep, 0, 0, 0, 0.275, 0.075);
  disk(lens, 0x9bdfff, 0, 0, 0.052, 0.246, 0.04);
  ring(lens, steel, 0, 0, 0.07, 0.25, 0.032);
  box(lens, white, -0.064, 0.068, 0.081, 0.26, 0.043, 0.014).rotation.z = 0.81;
  box(lens, white, 0.033, 0.05, 0.081, 0.14, 0.025, 0.014).rotation.z = 0.81;
  const brush = group(right);
  cyl(brush, mint, 0, 0.332, 0, 0.061, 1.235);
  box(brush, white, 0, 0.906, 0, 0.143, 0.36, 0.115, 0.056);
  for (let i = 0; i < 6; i++)
    box(
      brush,
      i % 2 ? mint : white,
      -0.117,
      0.777 + i * 0.051,
      0,
      0.15,
      0.044,
      0.118,
      0.012,
    );
  const crown = group(left, 0, 0.51, 0.085);
  tooth(crown);
  const glint = sparkle(crown, glow(0xfff19a), 0.34, 0.26, 0.2, 0.15);
  const spark = flash(body, 0x69fff8, 10);
  return ({ a, b, c, p, t, rightHand, leftHand, nod, beat }) => {
    const dip = a * 0.35 + b * 0.23;
    const examine = smooth(a + b, 0, 0.92);
    const aim = smooth(examine, 0, 0.89);
    const scrub = b * beat;
    brush.visible = b > 0.17;
    mirror.visible = !brush.visible;
    brush.scale.setScalar(smooth(b, 0.17, 0.5));
    mirror.scale.setScalar(1 - smooth(b, 0, 0.17));
    joints.Head.rotateX(0.45 * a + 0.37 * b);
    joints.Head.rotateY(-0.21 * a - 0.17 * b);
    joints.Head.rotateZ(-0.15 * a + 0.06 * b * beat);
    rightHand(
      0.25 - 0.25 * aim,
      1.1 - 2.29 * aim + 0.16 * scrub,
      -0.46 - 0.61 * aim - 0.34 * Math.sin(aim * pi),
    );
    leftHand(
      0.24 - 0.24 * aim + 0.13 * c,
      0.9 - 1.79 * aim + 0.37 * c,
      -0.6 - 0.47 * aim - 0.28 * Math.sin(aim * pi),
    );
    mirror.rotation.z = -0.32 + 1.08 * aim + 0.055 * Math.sin(t * 2);
    brush.rotation.z = -0.32 + 1.195 * aim + 0.13 * scrub;
    brush.rotation.x = 0.145;
    mirror.rotation.x = 0.23 * aim;
    lens.rotation.y = 0.17 + 0.77 * a * Math.sin(p * tau) + 0.87 * b * beat;
    crown.rotation.set(
      0.03 + 0.13 * b,
      -0.08 + 0.33 * b * beat + tau * smooth(p, 0.18, 0.85) * (c > 0),
      0.15 - 0.24 * a,
    );
    crown.position.y = 0.51 + 0.12 * a + 0.51 * c;
    glint.scale.setScalar(0.115 + 0.035 * Math.sin(t * 3) + 0.13 * c);
    lamp.material.color.set(0xebffff).lerp(led.color, dip);
    nod(c * 0.19);
    spark(
      c > 0 ? p : 0,
      left.position.x,
      left.position.y + 0.8,
      left.position.z,
      0.83,
    );
  };
}
function chef({ joints, head, body, left, right }) {
  const red = 0xdc2d20;
  cloth.box(head, white, 0, 1.28, 0, 1.39, 0.55, 1.11, 0.15);
  for (let i = 0; i < 7; i++) {
    const a = (i * tau) / 7;
    cloth.orb(
      head,
      white,
      0.481 * Math.cos(a),
      1.55 + 0.063 * Math.sin(a * 3),
      0.35 * Math.sin(a),
      0.38,
      0.315,
      0.34,
    );
  }
  cloth.orb(head, white, 0, 1.62, 0, 0.56, 0.32, 0.43);
  cloth.box(head, red, 0, 1.105, 0, 1.434, 0.13, 1.143, 0.06);
  cloth.box(head, white, 0, 1.17, 0, 1.436, 0.036, 1.145, 0.016);
  const scarf = group(body, 0, 1.057, 0.415);
  for (const s of [-1, 1]) {
    cloth.box(scarf, red, 0.25 * s, 0, 0, 0.56, 0.122, 0.16, 0.055).rotation.z =
      0.16 * s;
    cloth.box(
      scarf,
      red,
      0.103 * s,
      -0.12,
      0.097,
      0.103,
      0.251,
      0.061,
      0.036,
    ).rotation.z = 0.47 * s;
  }
  cloth.orb(scarf, red, 0, -0.027, 0.129, 0.11);
  const pan = group(right);
  box(pan, 0x7a3820, 0.145, 0, 0, 0.77, 0.121, 0.134, 0.056);
  cyl(pan, steel, 0.63, 0.035, 0, 0.63, 0.114, 0.53);
  cyl(pan, black, 0.63, 0.094, 0, 0.603, 0.03);
  const pizza = group(pan, 0.63, 0.167, 0);
  cyl(pizza, 0xd5781c, 0, 0, 0, 0.551, 0.09);
  cyl(pizza, 0xffc33b, 0, 0.056, 0, 0.5, 0.026);
  ring(pizza, 0xe99531, 0, 0.048, 0, 0.516, 0.055).rotation.x = pi / 2;
  for (let i = 0; i < 7; i++) {
    const a = (i * pi) / 3,
      r = i < 6 ? 0.312 : 0;
    cyl(pizza, red, r * Math.cos(a), 0.079, r * Math.sin(a), 0.102, 0.029);
    orb(
      pizza,
      0x329442,
      0.19 * Math.cos(a + 0.6),
      0.097,
      0.19 * Math.sin(a + 0.6),
      0.069,
      0.021,
      0.037,
    ).rotation.y = a;
  }
  const shaker = group(left);
  cyl(shaker, white, 0, 0.15, 0, 0.156, 0.424, 0.125);
  cyl(shaker, red, 0, 0.16, 0, 0.16, 0.13);
  orb(shaker, steel, 0, 0.36, 0, 0.16, 0.132, 0.16);
  const herbs = Array.from({ length: 14 }, (_, i) =>
    orb(body, i % 2 ? 0x49ba42 : 0xffe889, 0, 0, 0, 0.038, 0.02, 0.044),
  );
  const stars = flash(body, 0xffb532, 8);
  return ({ a, b, c, p, t, rightHand, leftHand, nod, beat }) => {
    const flight = Math.max(0, (p - 0.18) / 0.64),
      air = a > 0 && flight < 1 ? 4 * flight * (1 - flight) : 0;
    rightHand(
      0.09 + 0.11 * a,
      0.79 + 0.32 * c + 0.12 * a * beat,
      -0.6 - 0.42 * c,
    );
    leftHand(0.15, 0.57 + b * 1.46 + 0.52 * c, -0.56 - 0.57 * b);
    joints.Head.rotateZ(-0.165 * a + 0.1 * b * beat);
    joints.Head.rotateX(-0.52 * air + 0.21 * b);
    joints.Head.rotateY(0.29 * a + 0.34 * b);
    pan.rotation.x = 0.33 + 0.028 * Math.sin(t * 3) + 0.27 * c;
    pan.rotation.z = 0.05 + 0.16 * beat * a;
    pizza.position.y = 0.167 + air * 1.78;
    pizza.rotation.x = air * 0.63;
    pizza.rotation.y =
      t * 0.24 + b * 0.9 + (a > 0 ? tau * smooth(p, 0.18, 0.82) : 0);
    shaker.rotation.z = 0.45 - 2.55 * b + 0.26 * b * beat;
    for (const [i, o] of herbs.entries()) {
      const v = (p * 3.4 + i / 14) % 1;
      o.visible = b > 0.64;
      o.position.lerpVectors(left.position, right.position, v);
      o.position.x += 0.6 * v + 0.22 * Math.sin(i * 17);
      o.position.y += 0.26 + Math.sin(pi * v) * 0.94;
      o.position.z += 0.31 * Math.sin(i * 39);
    }
    nod(c * 0.32);
    stars(
      c > 0 ? p : 0,
      right.position.x + 0.45,
      right.position.y + 0.3,
      right.position.z,
      0.7,
    );
  };
}
function host({ head, body, left, right, joints }) {
  const wine = 0x871d45,
    pink = 0xff638b;
  const hat = group(head, -0.065, 1.17, 0);
  hat.rotation.z = 0.095;
  cloth.cyl(hat, 0x301831, 0, 0, 0, 0.893, 0.084);
  cloth.cyl(hat, 0x301831, 0, 0.315, 0, 0.653, 0.562, 0.596);
  cloth.cyl(hat, wine, 0, 0.145, 0, 0.63, 0.191);
  cyl(hat, gold, 0, 0.227, 0, 0.637, 0.032);
  const rose = group(hat, 0.46, 0.19, 0.48);
  for (let i = 0; i < 7; i++)
    orb(
      rose,
      i % 2 ? pink : wine,
      0.129 * Math.cos((tau * i) / 7),
      0.129 * Math.sin((tau * i) / 7),
      0,
      0.099,
      0.093,
      0.104,
    );
  orb(rose, gold, 0, 0, 0.106, 0.088);
  const bow = group(body, 0, 1.03, 0.488);
  for (const s of [-1, 1]) {
    const wing = group(bow);
    wing.scale.x = s;
    cloth.polygon(
      wing,
      wine,
      [
        [0, 0],
        [0.29, 0.136],
        [0.29, -0.136],
      ],
      0.1,
      0.03,
    );
    box(body, 0x3e1e37, s * 0.51, 0.602, 0.452, 0.122, 0.744, 0.04, 0.02);
    disk(body, gold, s * 0.51, 0.554, 0.485, 0.04, 0.03);
  }
  orb(bow, pink, 0, 0, 0.07, 0.11, 0.091, 0.08);
  const envelope = group(right, 0, 0.354, 0.104);
  box(envelope, 0xffd2c2, 0, 0, 0, 1.04, 0.685, 0.095, 0.046);
  const flap = group(envelope, 0, 0.319, -0.004);
  polygon(
    flap,
    wine,
    [
      [-0.495, 0],
      [0.495, 0],
      [0, -0.376],
    ],
    0.034,
    0.012,
  );
  const card = group(envelope, 0, 0, 0.062);
  box(card, white, 0, 0, 0, 0.91, 0.57, 0.02);
  heart(card, wine, 0, 0.1, 0.023, 0.118);
  for (let i = 0; i < 2; i++)
    box(card, gold, 0, -0.047 - 0.07 * i, 0.025, 0.46 - i * 0.14, 0.031, 0.017);
  const front = group(envelope, 0, 0, 0.114);
  polygon(
    front,
    0xffe1cc,
    [
      [-0.5, 0.245],
      [0, -0.066],
      [0.5, 0.245],
      [0.5, -0.316],
      [-0.5, -0.316],
    ],
    0.025,
  );
  disk(front, wine, 0, -0.062, 0.042, 0.14, 0.049);
  heart(front, 0xffc481, 0, -0.06, 0.087, 0.086);
  const bouquet = group(left);
  for (let i = 0; i < 5; i++) {
    const stem = group(bouquet);
    stem.rotation.z = (i - 2) * 0.21;
    cyl(stem, 0x278268, 0, 0.175, 0, 0.022, 0.78);
    const bud = group(
      stem,
      0,
      0.538 + 0.1 * Math.cos(i * 3),
      0.084 * Math.sin(2 * i),
    );
    orb(bud, i % 2 ? pink : wine, 0, 0, 0, 0.152, 0.181, 0.145);
    ring(bud, 0xffacba, 0, 0.036, 0.117, 0.078, 0.024);
  }
  const hearts = flash(body, pink, 12, heart);
  return ({ a, b, c, p, t, rightHand, leftHand, nod, beat }) => {
    joints.Body.rotateY(0.17 * a + 0.37 * b * Math.sin(tau * p));
    const waltz = b * Math.sin(p * 4 * pi);
    joints.Base.rotation.y = b > 0 ? tau * smooth(p, 0.19, 0.82) : 0;
    joints.Hip.position.x += 0.22 * waltz;
    joints.Hip.position.y += 0.075 * b * Math.abs(beat);
    for (const sign of [-1, 1]) {
      const side = sign < 0 ? "L" : "R";
      joints["Leg" + side].rotateX(Math.max(0, sign * waltz) * 0.75);
      joints["Leg" + side].rotateZ(0.23 * waltz);
      joints["Foot" + side].rotateX(-0.32 * Math.max(0, sign * waltz));
    }
    joints.Body.rotateZ(waltz * 0.19);
    rightHand(
      0.266 + 0.17 * b,
      0.72 + 0.39 * a + 0.44 * b + 0.33 * c,
      -0.68 - 0.49 * a,
    );
    leftHand(0.18 + 0.28 * b, 0.59 + 0.42 * b + 0.79 * c, -0.43);
    joints.Head.rotateZ(0.09 * Math.sin(t * 1.7) + 0.25 * b * beat - 0.1 * a);
    envelope.rotation.z = -0.16 + 0.21 * a - 0.26 * b * beat;
    envelope.rotation.y = 0.18 - 0.22 * b;
    card.position.y = 0.023 + 0.49 * a;
    flap.rotation.x = -pi * smooth(a, 0, 0.9);
    flap.position.z = 0.143 - 0.2 * a;
    bouquet.rotation.z = 0.25 + 0.49 * b * beat + 0.11 * c;
    nod(a * 0.24 + 0.15 * c);
    hearts(c > 0 ? p : 0, 0, 1.4, -0.65, 2.48);
  };
}
function register({ joints, head, body, left, right, led, role }) {
  const indigo = 0x351575;
  cloth.box(head, indigo, 0, 1.202, -0.082, 1.518, 0.51, 1.18, 0.225);
  cloth.box(head, 0x864ef4, 0, 1.125, 0, 1.51, 0.171, 1.211, 0.076);
  cloth.box(
    head,
    indigo,
    0,
    1.071,
    0.65,
    1.51,
    0.068,
    0.609,
    0.033,
  ).rotation.x = 0.071;
  cloth.box(head, 0xff9839, 0, 1.048, 0.905, 1.41, 0.036, 0.12, 0.017);
  for (let i = 0; i < 4; i++)
    box(
      head,
      white,
      (i - 1.5) * 0.067,
      1.27,
      0.509,
      0.041,
      0.17,
      0.031,
      0.014,
    ).rotation.z = -0.32;
  const scanner = group(right);
  box(scanner, black, 0, 0.1, 0, 0.144, 0.66, 0.209, 0.047);
  box(scanner, 0x824fff, 0, 0.279, 0.08, 0.179, 0.127, 0.098);
  box(scanner, black, 0, 0.507, 0, 0.356, 0.319, 0.62, 0.085);
  box(scanner, 0x884df1, 0, 0.644, 0, 0.36, 0.122, 0.627, 0.059);
  box(scanner, glow(0xff2939), 0, 0.499, 0.318, 0.253, 0.111, 0.021, 0.01);
  const item = group(left, 0, 0.394, 0.22);
  box(item, 0xffb535, 0, 0, 0, 0.705, 0.85, 0.495, 0.061);
  box(item, white, 0, 0.014, 0.259, 0.598, 0.45, 0.022, 0.009);
  for (let i = 0; i < 14; i++)
    box(
      item,
      black,
      -0.246 + i * 0.038,
      0.016,
      0.283,
      i % 3 ? 0.016 : 0.032,
      0.309,
      0.018,
      0.005,
    );
  box(item, indigo, 0, 0.301, 0.252, 0.61, 0.062, 0.027);
  const beam = cyl(body, glow(0xff2547), 0, 0, 0, 0.014, 1);
  const line = box(item, glow(0xff2040), 0, 0, 0.307, 0.645, 0.038, 0.019);
  const stub = group(body, 0, 0.22, 0.505);
  box(stub, black, 0, 0, 0, 0.74, 0.132, 0.212, 0.054);
  const ticket = group(stub, 0, -0.035, 0.104);
  box(ticket, white, 0, -0.486, 0, 0.6, 1, 0.036);
  for (let i = 0; i < 8; i++)
    box(
      ticket,
      black,
      0,
      -0.091 - i * 0.107,
      0.027,
      i % 3 ? 0.398 : 0.48,
      i === 7 ? 0.054 : 0.027,
      0.008,
    );
  const coins = Array.from({ length: 7 }, () => {
    const coin = group(body);
    disk(coin, gold, 0, 0, 0, 0.16, 0.064);
    ring(coin, 0xffed69, 0, 0, 0.037, 0.118, 0.015);
    box(coin, 0xfff089, 0, 0, 0.047, 0.039, 0.127, 0.016);
    return coin;
  });
  const from = new T.Vector3(),
    to = new T.Vector3(),
    up = new T.Vector3(0, 1, 0);
  return ({ a, b, c, p, t, rightHand, leftHand, beat, nod }) => {
    rightHand(0.27, 0.89 + 0.24 * a + 0.44 * b, -0.56 - 0.49 * a);
    leftHand(0.18, 0.8 + 0.14 * a + 0.34 * b, -0.46 - 0.23 * a);
    scanner.rotation.y = -0.62 - a * 0.89;
    scanner.rotation.z = -0.25 + 0.27 * a;
    joints.Head.rotateY(-0.34 * a);
    joints.Head.rotateX(0.24 * a + 0.13 * c);
    joints.Head.rotateZ(0.07 * beat * b);
    item.rotation.z = 0.08 - 0.1 * a + 0.025 * Math.cos(t * 2);
    line.visible = beam.visible = a > 0.41;
    if (beam.visible) {
      line.position.y = 0.19 * Math.sin(p * 3 * pi);
      body.worldToLocal(line.getWorldPosition(to));
      from.set(0, 0.492, 0.319);
      body.worldToLocal(scanner.localToWorld(from));
      beam.position.lerpVectors(from, to, 0.5);
      beam.scale.y = from.distanceTo(to);
      beam.quaternion.setFromUnitVectors(up, to.sub(from).normalize());
    }
    ticket.visible = c > 0;
    ticket.scale.y = 0.01 + smooth(p, 0.08, 0.61) * (1 - smooth(p, 0.83, 1));
    ticket.rotation.x = -0.35 - 0.25 * c * beat;
    coins.forEach((o, i) => {
      const t = (p - 0.05 - i * 0.048) / 0.65;
      o.visible = b > 0 && t >= 0 && t <= 1;
      if (!o.visible) return;
      o.position.set(
        -1.62 + t * 3.22,
        0.82 + 4 * t * (1 - t) * (1.6 + i * 0.084),
        1.01,
      );
      o.scale.setScalar(Math.sin(pi * t));
      o.rotation.y = pi * 4 * t;
    });
    nod(c * 0.18);
    led.color.set(a > 0.43 ? 0xff3333 : role.light);
  };
}
function engineer({ joints, head, body, left, right, led }) {
  const jade = 0x03c6af;
  for (const s of [-1, 1]) {
    const ear = group(head, 0.47 * s, 1.109, 0);
    ear.scale.x = s;
    polygon(
      ear,
      black,
      [
        [-0.39, 0],
        [0.259, 0.583],
        [0.293, -0.175],
      ],
      0.378,
      0.05,
    );
    const inset = polygon(
      ear,
      led,
      [
        [-0.202, 0.052],
        [0.182, 0.412],
        [0.2, -0.039],
      ],
      0.036,
      0.016,
    );
    inset.position.z = 0.216;
    const muff = group(head, 0.769 * s, 0.585, 0);
    muff.rotation.y = (s * pi) / 2;
    disk(muff, 0x060b1b, 0, 0, 0, 0.373, 0.204);
    disk(muff, jade, 0, 0, 0.104, 0.304, 0.119);
    disk(muff, black, 0, 0, 0.18, 0.266, 0.053);
    ring(muff, led, 0, 0, 0.214, 0.167, 0.024);
  }
  cable(
    head,
    black,
    [
      [-0.877, 0.48, -0.09],
      [-0.738, 1.16, -0.12],
      [0, 1.312, -0.12],
      [0.739, 1.16, -0.12],
      [0.877, 0.48, -0.09],
    ],
    0.064,
  );
  cable(
    head,
    0x555f88,
    [
      [0.927, 0.49, 0.101],
      [0.87, 0.19, 0.53],
      [0.419, 0.073, 0.732],
    ],
    0.031,
  );
  box(head, black, 0.344, 0.07, 0.746, 0.27, 0.134, 0.144, 0.064);
  orb(head, led, 0.273, 0.074, 0.82, 0.039);
  const laptop = group(right, 0, 0.169, 0.081);
  box(laptop, steel, 0, 0, 0, 1.18, 0.071, 0.659, 0.031);
  box(laptop, black, 0, 0.046, -0.08, 1.017, 0.039, 0.36);
  const screen = group(laptop, 0, 0.034, 0.29);
  box(screen, 0x0a1931, 0, 0.386, 0, 1.17, 0.79, 0.068, 0.039);
  box(screen, 0x004355, 0, 0.385, 0.043, 1.089, 0.71, 0.021);
  for (const s of [-1, 1]) {
    for (const r of [-1, 1])
      box(
        screen,
        led,
        s * 0.293,
        0.398 + r * 0.074,
        0.073,
        0.199,
        0.052,
        0.031,
      ).rotation.z = s * -r * 0.787;
  }
  box(screen, white, 0, 0.391, 0.077, 0.053, 0.423, 0.032).rotation.z = -0.29;
  const holo = group(left, 0, 0.709, 0);
  const cube = box(holo, 0x038e88, 0, 0, 0, 0.521, 0.521, 0.521, 0.067);
  holo.add(
    new T.LineSegments(
      new T.EdgesGeometry(new T.BoxGeometry(0.559, 0.559, 0.559)),
      new T.LineBasicMaterial({ color: 0x87ffff }),
    ),
  );
  const tiles = [];
  for (const x of [-1, 1])
    for (const y of [-1, 1])
      for (const z of [-1, 1])
        tiles.push([
          box(holo, led, 0, 0, 0, 0.209, 0.209, 0.209, 0.029),
          x,
          y,
          z,
        ]);
  const bars = Array.from({ length: 5 }, (_, i) =>
    box(left, led, (i - 2) * 0.113, 0.324, 0, 0.069, 0.154, 0.057),
  );
  const spark = flash(body, 0x36ffbc, 10);
  const keys = Array.from({ length: 6 }, (_, i) => {
    const row = group(screen, -0.42, 0.62 - i * 0.089, 0.102);
    const bar = box(row, i % 3 === 0 ? white : led, 0, 0, 0, 1, 0.041, 0.031);
    return bar;
  });
  return ({ a, b, c, p, t, rightHand, leftHand, beat, nod }) => {
    rightHand(0.21, 0.854 + 0.22 * a + 0.3 * b + 0.16 * c, -0.65);
    leftHand(
      0.12,
      0.802 + 0.18 * a * beat + 0.3 * b + 0.48 * c,
      -0.51 - 0.31 * b,
    );
    joints.Head.rotateY(0.39 * a - 0.451 * b - 0.43 * c);
    joints.Head.rotateX(0.245 * a - 0.374 * c + 0.058 * a * beat);
    joints.Head.rotateZ(-0.124 * b);
    for (const [i, key] of keys.entries()) {
      key.visible = a > 0.22;
      key.scale.x = Math.max(
        0.001,
        (0.78 - 0.11 * (i % 4)) * smooth(p, 0.04 + i * 0.102, 0.18 + i * 0.102),
      );
      key.position.x = key.scale.x * 0.5;
    }
    for (const o of screen.children.slice(2, 7)) o.visible = a <= 0.22;
    screen.rotation.x = 0.24 + 0.19 * a + 0.21 * Math.sin(p * 10) * b;
    laptop.rotation.z = -0.086 + 0.068 * a * beat;
    bars.forEach(
      (o, i) =>
        (o.scale.y =
          1 + (0.34 + 0.32 * Math.sin(15 * t + i * 2)) * (1 + 2 * a)),
    );
    holo.rotation.set(
      0.582 + t * 0.11,
      0.61 + t * 0.74 + b * pi,
      0.27 + c * pi,
    );
    holo.position.y = 0.781 + 0.047 * Math.sin(2 * t) + 1.649 * c;
    cube.visible = b < 0.15;
    for (const [tile, x, y, z] of tiles) {
      tile.visible = !cube.visible;
      const d = 0.142 + 0.175 * b;
      tile.position.set(x * d, y * d, z * d);
    }
    nod(0.07 * a * beat);
    spark(c > 0 ? p : 0, left.position.x, 2.299, 0.78, 0.917);
  };
}
// Only one rig, mixer and set of shell materials are needed. Mount the props
// on the head and torso separately so turning or disassembling still works.
const outfits = {
  denticita: dental,
  menudigitales: chef,
  merkurio: register,
  vicoria: host,
  ingen: engineer,
};

export function createWardrobe(joints, atlas) {
  // The Patina model already embeds its own PBR maps.
  const paints = new Map();
  const fields = {
    DZ_Cobalt: "coat",
    "DZ | Mechanical lids": "coat",
    "DZ | Burnished enamel": "trim",
    DZ_Amber: "metal",
    DZ_Power: "light",
    DZ_Ion: "light",
  };
  joints.Base.traverse(({ material }) => {
    if (!material || !fields[material.name] || paints.has(material)) return;
    paints.set(material, {
      color: material.color.clone(),
      emissive: material.emissive.clone(),
    });
  });

  const cache = new Map();
  let current = null,
    active = null,
    start = 0;
  return (id, time, animate) => {
    if (current !== id) {
      current = id;
      start = animate && id ? time : -Infinity;
      if (active) {
        active.head.removeFromParent();
        active.body.removeFromParent();
      }
      const role = roles[id];
      for (const [material, original] of paints) {
        if (!role) {
          material.color.copy(original.color);
          material.emissive.copy(original.emissive);
        } else {
          material.color.set(role[fields[material.name]]);
          if (material.emissiveIntensity) {
            material.emissive
              .set(material.name === "DZ_Ion" ? role.light : 0)
              .multiplyScalar(0.29);
          }
        }
      }
      joints.Antenna.visible = !role;
      active = null;
      if (role) {
        if (!cache.has(id)) cache.set(id, createCostume(joints, id, atlas));
        active = cache.get(id);
        joints.Head.add(active.head);
        joints.Body.add(active.body);
      }
    }
    if (!animate) start = -Infinity;
    if (active) active.entry = smooth(time - start, 0, 440);
    return active;
  };
}

function createCostume(joints, projectId, atlas) {
  const role = roles[projectId];
  const head = new T.Group(),
    body = new T.Group();
  const left = group(body),
    right = group(body);
  const led = glow(role.light);
  const motion = outfits[projectId]({
    role,
    joints,
    head,
    body,
    left,
    right,
    led,
  });
  applyFinish(head, atlas);
  applyFinish(body, atlas);
  const outfit = { head, body, entry: 1, animate };

  function arm(side, group, sign) {
    const upper = joints["Arm" + side],
      fore = joints["Fore" + side],
      wrist = joints["Hand" + side];
    return (z, elbow, reach) => {
      upper.rotateZ(sign * z);
      fore.rotateZ(sign * elbow);
      fore.rotateX(-reach);
      // Place tools between the curled fingers and the glove pad.
      const tray = projectId === "ingen" && side === "R";
      group.position.set(0, tray ? 0.32 : 0.29, tray ? 0.19 : 0.145);
      joints.Body.worldToLocal(wrist.localToWorld(group.position));
    };
  }
  const leftHand = arm("L", left, -1),
    rightHand = arm("R", right, 1);
  function nod(angle) {
    joints.Body.rotateX(angle * 0.66);
    joints.Head.rotateX(angle);
  }
  const context = { leftHand, rightHand, nod };
  return outfit;

  function animate(s) {
    const entry = outfit.entry;
    // A quick snap into the new equipment, followed by the project's gesture.
    head.position.y = 0.036 + (1 - entry) * 0.52;
    head.rotation.z = (1 - entry) * -0.22;
    head.scale.set(0.88, 1, 0.945).multiplyScalar(1 - 0.21 * (1 - entry));
    const t = s.paused ? 0 : s.time / 1000;
    if (!s.paused && s.progress > 0.95) {
      const distance = Math.sin(s.sub * pi);
      joints.Head.rotateZ(0.083 * distance * Math.sin(5 * s.sub + pi));
      joints.Gaze.position.x += 0.057 * distance * Math.cos(2 * pi * s.sub);
      joints.Body.rotateY(0.21 * distance * Math.sin(tau * s.sub));
    }
    const p = s.paused ? 0 : s.phase,
      strength = Math.sin(pi * p);
    const weight = (i) => (s.pose === "role" + i ? strength : 0);
    motion(
      Object.assign(context, {
        p,
        t,
        a: weight(0),
        b: weight(1),
        c: weight(2),
        beat: Math.sin(p * 6 * pi),
      }),
    );
    const appear = smooth(entry, 0, 0.68) + 0.085 * Math.sin(entry * pi);
    left.scale.setScalar((0.54 + 0.46 * s.progress) * appear);
    right.scale.copy(left.scale);
  }
}
