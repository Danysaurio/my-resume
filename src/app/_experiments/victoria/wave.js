import * as T from "three";
const { smoothstep, clamp } = T.MathUtils;
const { sin, cos, PI } = Math;
export const duration = 5.48;
const up = new T.Vector3(0, 0, 1);
export function celebration(hero, body, scene, halo) {
  const find = (n) => hero.getObjectByName(n);
  const flower = find("Chispa"),
    head = find("Cabeza"),
    dress = find("Vestido");
  const hands = [find("ManoL"), find("ManoR")],
    feet = [find("PieL"), find("PieR")];
  const group = new T.Group();
  scene.add(group);
  const spark = new T.MeshBasicMaterial({
    color: 0xffc851,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  });
  const stars = new T.InstancedMesh(new T.OctahedronGeometry(0.031), spark, 65);
  stars.frustumCulled = false;
  group.add(stars);
  const pool = new T.Mesh(
    new T.PlaneGeometry(2.15, 1.42),
    new T.MeshBasicMaterial({
      color: 0x180c22,
      map: halo,
      transparent: true,
      depthWrite: false,
    }),
  );
  pool.rotation.x = -PI / 2;
  pool.position.y = 0.029;
  group.add(pool);
  const dummy = new T.Object3D();
  const shadow = hero.children.find(
    (o) => o.isMesh && o.geometry.type === "PlaneGeometry",
  );
  let facing = 0;
  function reset() {
    group.visible = false;
    if (shadow) shadow.visible = true;
    flower.visible = true;
    flower.scale.setScalar(1);
    for (const h of hands) h.scale.set(1, 1, 1);
    for (const f of feet) {
      f.scale.set(1, 1, 1);
      f.rotation.set(0, 0, 0);
      f.position.z = 0;
    }
    dress.rotation.set(0, 0, 0);
  }
  reset();
  function begin() {
    facing = hero.rotation.y;
    group.position.copy(hero.position);
    group.rotation.y = facing;
    group.visible = true;
    if (shadow) shadow.visible = false;
  }
  function pose(t, camera, torch, poseModel, center = false) {
    const S = (a, b) => smoothstep(t, a, b);
    const peak = (a, b, c) => S(a, b) * (1 - S(b, c));
    const hold = (a, b, c, d) => S(a, b) * (1 - S(c, d));
    const release = S(0.26, 0.72),
      exhale = peak(0, 0.39, 0.98);
    const wonder = hold(0.56, 1.2, 1.37, 1.8);
    const gather = peak(1.43, 1.76, 1.95),
      lift = hold(1.72, 2, 2.21, 2.56);
    const land = peak(2.4, 2.54, 2.86),
      settle = peak(2.64, 2.82, 3.1);
    const u = clamp((t - 1.92) / 0.51, 0, 1),
      air = 4 * u * (1 - u);
    const bend = 0.033 * exhale + 0.127 * gather + 0.145 * land;
    const wave = hold(2.89, 3.33, 4.53, 5.08),
      sway = sin((t - 3.34) * 12.7) * hold(3.22, 3.42, 4.38, 4.7);
    const idle = S(5.24, 6.2),
      lean = S(2.74, 3.37),
      nod = peak(4.68, 4.9, 5.24);
    const breath = sin(t * 3.5);
    const jump = 0.49 * air;
    const tilt =
      0.11 * exhale -
      0.064 * wonder +
      0.28 * gather -
      0.075 * lift +
      0.25 * land -
      0.051 * settle +
      0.095 * nod;
    const roll =
      0.036 * wonder -
      0.092 * lift +
      0.041 * land +
      0.083 * lean -
      0.028 * wave * sway;
    // Keep the feet on the ground during compression. Only the torso lifts off its shadow.
    body.rotation.set(
      tilt,
      0.14 * wonder - 0.14 * wave + 0.105 * lift,
      roll,
      "YXZ",
    );
    body.position.set(
      -0.038 * lean + 0.035 * air,
      jump - bend + 0.006 * breath,
      -0.43 * sin(tilt),
    );
    pool.material.opacity = 0.85 - 0.47 * air;
    pool.scale.setScalar(1 + 0.3 * air);
    head.rotation.set(
      0.19 * exhale -
        0.28 * wonder +
        0.052 * gather -
        0.135 * lift +
        0.19 * land +
        0.11 * nod -
        0.032 * lean,
      0.33 * peak(0.38, 1.06, 1.65) -
        0.19 * peak(1.09, 1.46, 1.94) +
        0.115 * wave +
        0.065 * idle * sin(t * 1.28),
      -0.042 * exhale -
        0.115 * wonder +
        0.125 * lift +
        0.081 * wave +
        0.036 * sway +
        0.045 * lean +
        0.025 * idle * sin(t * 1.75),
    );
    dress.rotation.set(
      -0.14 * land,
      0.155 * lift - 0.12 * land,
      -0.09 * peak(2.09, 2.37, 2.73),
    );
    dress.scale.y = 1 + 0.009 * breath - 0.044 * land;
    flower.rotation.set(0.145 + 0.29 * exhale, -0.94, -0.04, "YXZ");
    flower.position.set(0.072, 0.804 - 0.08 * exhale + 0.118 * release, 0.493);
    flower.scale.setScalar(1 - release);
    flower.visible = release < 0.99;
    flower.getObjectByName("Destello").visible = false;
    const elbows = [];
    for (let i = 0; i < 2; i++) {
      const sign = i ? 1 : -1,
        foot = feet[i],
        hand = hands[i];
      const kick = i ? 0.63 * air : -0.36 * air;
      foot.rotation.set(
        -tilt + kick,
        0,
        -roll + sign * (0.17 * air + 0.065 * lean),
      );
      foot.scale.y = 1 - bend / 0.515;
      foot.position.y = 0.51 + air * (i ? 0.093 : 0.028);
      foot.position.z = 0.42 * sin(tilt) - 0.17 * body.rotation.y * sign;
      const hello = i ? wave : 0;
      const dx =
        0.18 +
        0.07 * wonder +
        0.15 * gather +
        0.146 * lift +
        0.08 * land +
        0.066 * settle;
      const elbow =
        0.09 +
        0.11 * wonder +
        0.15 * gather +
        0.16 * lift +
        hello * (0.76 + 0.45 * sway);
      elbows.push(elbow);
      const angle =
        -1.07 +
        0.22 * wonder +
        0.11 * gather +
        (i ? 1.99 : 1.72) * lift +
        0.28 * land +
        hello * 1.79;
      const anchor = new T.Vector3(sign * 0.118, -0.106, -sign * 0.184)
        .applyQuaternion(flower.quaternion)
        .add(flower.position);
      const target = new T.Vector3(
        sign * (0.323 + Math.cos(angle) * 0.37),
        0.902 + Math.sin(angle) * 0.37,
        dx + hello * 0.115,
      );
      hand.userData.contact = anchor.lerp(target, S(0.28, 0.86));
      const dir = hand.userData.contact.clone().sub(hand.position);
      hand.scale.z = dir.length() / 0.45;
      hand.quaternion.setFromUnitVectors(up, dir.normalize());
    }
    const blink = Math.max(
      hold(0.26, 0.345, 0.49, 0.575),
      peak(1.66, 1.742, 1.84),
      hold(2.388, 2.49, 2.56, 2.69),
      peak(4.75, 4.86, 4.98),
      idle * (1 - smoothstep(Math.abs((t % 3.91) - 2.84), 0.012, 0.105)),
    );
    poseModel?.(hero, {
      time: t,
      hit: 0,
      victory: {
        blink,
        elbows,
        bend,
        release,
        roll,
        lean,
        air,
        joy: S(0.73, 1.65),
      },
    });
    spark.opacity = S(0.23, 0.48) * (1 - S(2.82, 4.54));
    stars.visible = spark.opacity > 0.001;
    if (stars.visible) {
      for (let i = 0; i < stars.count; i++) {
        const burst = i < 26,
          start = burst ? 0.31 : 2.46;
        const a = i * 2.39996,
          age = clamp(
            (t - start - (i % 7) * 0.019) / (burst ? 1.55 : 1.95),
            0,
            1,
          );
        const r = (burst ? 0.19 : 0.41) + age * (burst ? 1.31 : 1.93);
        dummy.position.set(
          sin(a + age * 0.63) * r,
          (burst ? 0.74 : 0.08) +
            age * (1.4 + (i % 9) * 0.24) -
            1.1 * age * age,
          cos(a + age * 0.63) * r + (burst ? 0.49 : 0),
        );
        // The centre stays clear for her eyes and smile.
        if (
          dummy.position.z > -0.2 &&
          dummy.position.y > 1.04 &&
          Math.abs(dummy.position.x) < 0.65
        )
          dummy.position.z -=
            smoothstep(dummy.position.y, 1.04, 1.23) *
            smoothstep(0.65 - Math.abs(dummy.position.x), 0, 0.22) *
            (dummy.position.z + 0.2);
        dummy.rotation.set(a, age * 8, a + age * 5);
        dummy.scale.setScalar(Math.sin(PI * age) * (0.46 + (i % 4) * 0.28));
        dummy.updateMatrix();
        stars.setMatrixAt(i, dummy.matrix);
      }
      stars.instanceMatrix.needsUpdate = true;
    }
    const p = hero.position;
    const theta = facing + 0.62 * (1 - S(0, 3.44)) - 0.08;
    const distance =
      5.57 -
      0.92 * S(0, 1.56) +
      0.63 * hold(1.46, 2.11, 2.37, 3.26) -
      0.62 * S(2.83, 5.1);
    const pan = center
      ? 0
      : Math.min(1.43, camera.aspect * 0.77) * S(4.17, duration);
    camera.position.set(
      p.x + sin(theta) * distance,
      2.26 - 0.96 * S(0, 2.11) + 0.25 * S(2.3, 4.99),
      p.z + cos(theta) * distance,
    );
    // Exclude foreground headstones even when the last wave ends near the edge.
    camera.near = distance - 1.82;
    camera.fov = 42;
    camera.updateProjectionMatrix();
    camera.lookAt(
      p.x - cos(theta) * pan,
      1.07 + 0.24 * air + 0.09 * wave,
      p.z + sin(theta) * pan,
    );
    torch.position.set(
      p.x + sin(theta + 0.32) * 2.1,
      2.65,
      p.z + cos(theta + 0.32) * 2.1,
    );
  }
  return { reset, begin, pose };
}
