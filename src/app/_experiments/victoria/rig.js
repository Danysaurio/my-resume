import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const eyelids = { value: 0 },
  smile = { value: 0 };
let skin,
  base,
  rig,
  enabled = true;
export async function loadModel() {
  const { scene } = await new GLTFLoader().loadAsync(
    "/experiments/victoria/victoria.glb",
  );
  scene.updateMatrixWorld(true);
  let src;
  scene.traverse((o) => {
    if (o.isMesh) src = o;
  });
  const g = src.geometry
    .clone()
    .applyMatrix4(src.matrixWorld)
    .rotateY(-Math.PI / 2);
  g.computeBoundingBox();
  const bounds = g.boundingBox,
    center = bounds.getCenter(new T.Vector3()),
    scale = 2.19 / (bounds.max.y - bounds.min.y);
  g.translate(-center.x, -bounds.min.y, -center.z).scale(scale, scale, scale);
  const pos = g.attributes.position,
    ids = [],
    weights = [];
  // Shoulder, collar and hip transitions depend on the proportions of this particular mesh.
  const smooth = T.MathUtils.smoothstep;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i),
      u = Math.abs(x);
    const head = smooth(y, 1.02, 1.16);
    const arm =
      (1 - head) *
      smooth(u, 0.292, 0.442) *
      smooth(y, 0.653, 0.79) *
      (1 - smooth(y, 0.966, 1.055));
    const leg = (1 - smooth(y, 0.49, 0.595)) * (1 - arm);
    const forearm = arm * smooth(u, 0.439, 0.549);
    ids.push(0, 1, x < 0 ? 2 : 3, forearm ? (x < 0 ? 6 : 7) : x < 0 ? 4 : 5);
    weights.push(
      Math.max(0, 1 - head - arm - leg),
      head,
      arm - forearm,
      leg + forearm,
    );
  }
  g.setAttribute("skinIndex", new T.Uint16BufferAttribute(ids, 4));
  g.setAttribute("skinWeight", new T.Float32BufferAttribute(weights, 4));
  // Animate the eyelids in rest coordinates, without pulling adjacent hair or cheeks.
  src.material.onBeforeCompile = (shader) => {
    shader.uniforms.eyelids = eyelids;
    shader.uniforms.smile = smile;
    shader.vertexShader =
      "uniform float smile; varying vec3 facePos;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
   facePos=position;
   vec2 lip=vec2(abs(position.x),position.y-1.175);
   float weight=(1.-smoothstep(.036,.094,abs(lip.y)))*(1.-smoothstep(.061,.145,lip.x))*smoothstep(.315,.373,position.z);
   transformed.y+=smile*weight*(.02*smoothstep(.005,.048,lip.x)-.005);
   transformed.x+=smile*weight*position.x*.22;`,
      );
    shader.fragmentShader =
      "uniform float eyelids; varying vec3 facePos;\n" +
      shader.fragmentShader
        .replace(
          "#include <map_fragment>",
          `
   #include <map_fragment>
   if(eyelids>.001 && facePos.z>.315){
    vec2 q=vec2(abs(facePos.x)-.156,facePos.y-1.306);
    float zone=1.-smoothstep(.88,1.08,length(q/vec2(.086,.115)));
    float line=q.y+.017-2.8*q.x*q.x;
    float closeMask=smoothstep(.0,.019,abs(line)-.139*(1.-eyelids)+.019);
    float lash=1.-smoothstep(.008,.016,abs(line));
    vec3 lid=mix(vec3(.75,.355,.156),vec3(.042,.012,.009),lash);
    diffuseColor.rgb=mix(diffuseColor.rgb,lid,zone*closeMask);
   }`,
        )
        .replace(
          "#include <opaque_fragment>",
          `
   float rim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
   outgoingLight+=vec3(.39,.21,.079)*rim*smoothstep(-.44,.7,normal.y);
   #include <opaque_fragment>`,
        );
  };
  skin = new T.SkinnedMesh(g, src.material);
  skin.userData.eyelids = eyelids;
  skin.name = "VictoriaTripo";
  skin.castShadow = skin.receiveShadow = true;
  skin.frustumCulled = false;
  rig = [
    [0, 0],
    [0, 1.085],
    [-0.326, 0.956],
    [0.326, 0.956],
    [-0.17, 0.518],
    [0.17, 0.518],
  ].map(([x, y], i) => {
    const b = new T.Bone();
    b.position.set(x, y, 0);
    b.name = "Tripo" + i;
    return b;
  });
  skin.add(rig[0]);
  rig[0].add(...rig.slice(1));
  for (const side of [-1, 1]) {
    const elbow = new T.Bone();
    elbow.position.set(side * 0.17, -0.067, 0.03);
    rig[side < 0 ? 2 : 3].add(elbow);
    rig.push(elbow);
  }
  skin.bind(new T.Skeleton(rig));
}
export function install(hero) {
  base = hero.children.filter((o) => o.name !== "Chispa");
  hero.add(skin);
  show();
}
function show() {
  for (const o of base) o.visible = !enabled;
  skin.visible = enabled;
}
export function switchHero() {
  enabled = !enabled;
  show();
}
export function pose(hero, { time, hit, victory }) {
  smile.value = victory?.joy ?? 0;
  const beat = time % 7.6;
  const blink = Math.min(Math.abs(beat - 2.7), Math.abs(beat - 6.83));
  eyelids.value =
    victory?.blink ??
    Math.max(
      1 - T.MathUtils.smoothstep(blink, 0.018, 0.106),
      hit > 0.8 ? 0.72 : 0,
    );
  const joint = (n) => hero.getObjectByName(n);
  rig[1].rotation.copy(joint("Cabeza").rotation);
  rig[0].position.y = 0.009 * Math.sin(time * 3);
  for (const side of [-1, 1]) {
    const bone = rig[side < 0 ? 2 : 3];
    const contact = joint(side < 0 ? "ManoL" : "ManoR").userData.contact;
    const relax = victory?.release || 0;
    const elbow = rig[side < 0 ? 6 : 7];
    elbow.rotation.z = side * (victory?.elbows[side < 0 ? 0 : 1] || 0) * relax;
    bone.position.set(side * 0.34, 0.914, 0.14 - 0.095 * relax);
    const reach = contact.clone().sub(bone.position).sub(rig[0].position);
    // Rest-pose palm centers measured on the normalized Tripo mesh.
    const palm = new T.Vector3(side * 0.322, -0.132, 0.06);
    const length = reach.length();
    bone.scale.x =
      Math.sqrt(
        Math.max(0.001, length * length - palm.y * palm.y - palm.z * palm.z),
      ) / 0.322;
    if (victory) {
      bone.scale.x = T.MathUtils.lerp(bone.scale.x, 1.04, relax);
      reach.applyAxisAngle(new T.Vector3(0, 0, 1), -elbow.rotation.z * 0.23);
    }
    bone.quaternion.setFromUnitVectors(
      palm.multiply(bone.scale).normalize(),
      reach.normalize(),
    );
  }
  for (let i = 4; i <= 5; i++) {
    const leg = joint(i === 4 ? "PieL" : "PieR");
    rig[i].rotation.copy(leg.rotation);
    rig[i].position.y = leg.position.y + 0.008;
    rig[i].scale.y = leg.scale.y;
    rig[i].position.z = leg.position.z;
  }
}
