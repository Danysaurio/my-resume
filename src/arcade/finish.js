import * as T from "three";

// The source rig has no UVs. Work in each rigid part’s local coordinates
// so the marks stay on the same panel during assembly and rotation.
const vertex = `
varying vec3 shellPoint;
varying vec3 shellNormal;
`;
const fragment = `
uniform sampler2D surfaceAtlas;
uniform float patina;
uniform vec4 part;
varying vec3 shellPoint;
varying vec3 shellNormal;

// Mirror the interior of a quadrant. Keep a gutter for the lower mip levels.
float pattern(vec2 uv,vec2 tile) {
  vec2 q = abs(fract(uv*.5)*2.-1.);
  return texture2D(surfaceAtlas, tile + .018 + q*.464).r;
}
float hash21(vec2 p) {
  vec3 s = fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
  s += dot(s,s.yzx+33.33);
  return fract((s.x+s.y)*s.z);
}
float irregular(vec2 p) {
  vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash21(i),hash21(i+vec2(1,0)),f.x),
             mix(hash21(i+vec2(0,1)),hash21(i+1.),f.x), f.y);
}
float contactSpot(vec2 p,vec2 center,vec2 extent,float angle) {
  float s=sin(angle),c=cos(angle);
  vec2 d=mat2(c,-s,s,c)*(p-center)/extent;
  return 1.-smoothstep(.23,1.1,length(d));
}
`;
const finish = `
vec3 P=shellPoint, N=abs(normalize(shellNormal));
vec2 uv = N.z > max(N.x,N.y) ? P.xy : (N.x>N.y?P.zy:P.xz);
vec2 st=uv+vec2(part.z,.42*part.z);
float falloff=1.-smoothstep(.018,.062,length(fwidth(P)));
float fiber=pattern(st*.78,vec2(.5,.0))-.55;
float brush=pattern(st*vec2(.61,.49),vec2(.5,.5))-.56;
float stipple=pattern(st*.75,vec2(.0,.0))-.69;
float heightField=0.;
if(part.x==3.){
  // Cap fabric and ribbons stay clean, with a diffuse woven finish.
  diffuseColor.rgb *= 1.+patina*(fiber*.85-.085);
  roughnessFactor=mix(roughnessFactor,.79+fiber*.27,patina);
  metalnessFactor*=1.-patina;
  heightField=fiber*.62;
} else {
  float metal=part.x;
  float low=irregular(st*7.2);
  float noise=.53*irregular(st*31.)+.31*irregular(st*87.)+.16*low;
  float ridge=smoothstep(.035,.28,1.-max(N.x,max(N.y,N.z)));
  float stress=part.y*ridge*smoothstep(.18,.6,low);
  // Contact zones: toe boxes, knuckles, corners of the head and belt.
  float rub=0.;
  if(part.w==1.) {
    rub=contactSpot(P.xy,vec2(-.54,.29),vec2(.125,.037),.63)
       +contactSpot(P.xy,vec2(.62,.81),vec2(.112,.041),-.45)
       +contactSpot(P.xy,vec2(.42,.089),vec2(.115,.036),.18);
  } else if(part.w==2.){
    rub=contactSpot(P.xy,vec2(.48,.19),vec2(.123,.044),.59)
       +contactSpot(P.xy,vec2(-.49,.76),vec2(.118,.043),-.69);
  } else if(part.w==3.){
    rub=contactSpot(P.xy,vec2(part.z>2.?-.13:.158,-.092),vec2(.149,.039),.45)
      +contactSpot(P.xy,vec2(part.z>2.?.185:-.22,-.165),vec2(.145,.048),-.41);
    stress+=.133*smoothstep(.29,.55,P.z);
  } else if(part.w==4.) {
    rub=contactSpot(P.xy,vec2(.084,-.34),vec2(.086,.035),.64);
  } else if(part.w==5.) {
    stress+=.35*smoothstep(.03,.28,-P.y);
  }
  rub*=smoothstep(.08,.21,P.z);
  // Diagonal nicks left by a single swipe, with interrupted edges.
  vec2 sweep=part.w==1.?P.xy-vec2(-.56,.32):P.xy-vec2(.415,.19);
  float scrape=0.;
  if((part.w==1.||part.w==2.)&&P.z>.3){
    scrape=contactSpot(sweep,vec2(.016,.019),vec2(.111,.012),.54)
          +contactSpot(sweep,vec2(-.01,-.022),vec2(.068,.009),.54);
  }
  float score=pattern(mat2(.87,-.49,.49,.87)*st*.95,vec2(0.,.5));
  float scratches=smoothstep(.032,.36,score);
  float damage=noise+.59*scrape+.31*stress+.46*rub+.34*scratches*part.y;
  float primer=smoothstep(.885,.947,damage);
  float exposed=smoothstep(.932,.992,damage);
  float scuff=clamp(.37*scrape+rub*.22+stress*.12+scratches*.42*part.y,0.,.7);
  vec3 base=diffuseColor.rgb;
  vec3 bare=vec3(.29,.34,.39)+brush*.42;
  vec3 shell=base*(.94+stipple*1.26+(low-.5)*.105);
  shell=mix(shell,bare,scuff);
  shell=mix(shell,vec3(.052,.070,.089),primer);
  shell=mix(shell,bare,exposed);
  vec3 alloy=base*(.91+brush*1.05+(low-.5)*.15);
  alloy=mix(alloy,vec3(.68,.76,.81),min(.79,scuff+.69*primer));
  diffuseColor.rgb=mix(base,mix(shell,alloy,metal),patina);
  metalnessFactor=mix(metalnessFactor,mix(.29,.82,max(metal,exposed)),patina);
  float rough=mix(.43+.12*(low-.5)+.56*stipple,.37+brush*.61,metal);
  roughnessFactor=mix(roughnessFactor,clamp(rough+.1*primer-.22*exposed,.19,.68),patina);
  heightField=mix(.49*stipple,.29*brush,metal)-.135*primer-.085*scratches;
}
`;
const grain = `
vec2 bevel=clamp(vec2(dFdx(heightField),dFdy(heightField)),vec2(-.105),vec2(.105));
normal=normalize(normal-patina*falloff*vec3(bevel,0.));
`;

export async function loadSurface(url = "/robot/surfaces.webp") {
  try {
    const atlas = await new T.TextureLoader().loadAsync(url);
    atlas.colorSpace = T.NoColorSpace;
    return atlas;
  } catch {
    return null;
  }
}

export function applyFinish(model, atlas) {
  const patina = { value: 1 };
  if (!atlas) return patina;
  const cache = new Map();
  model.traverse((o) => {
    if (!o.isMesh || !o.material.isMeshStandardMaterial) return;
    const source = o.material;
    const fabric = o.userData.fabric;
    if (
      !fabric &&
      !/^DZ_(Cobalt|Azure|Silver|Titanium|Amber|Deep)$/.test(source.name)
    )
      return;
    const owner = o.parent.name.replace(/^Shell_/, "");
    if (!fabric && !/^(Head|Body|Arm|Fore|Claw|Hand|Leg|Foot|Hip)/.test(owner))
      return;
    const key = source.uuid + owner + !!fabric;
    if (cache.has(key)) {
      o.material = cache.get(key);
      return;
    }
    const m = source.clone();
    const metal = /Silver|Titanium|Amber/.test(source.name);
    const zone =
      owner === "Head"
        ? 1
        : owner === "Body"
          ? 2
          : owner.startsWith("Foot")
            ? 3
            : owner.startsWith("Fore")
              ? 4
              : owner.startsWith("Claw")
                ? 5
                : 0;
    const side = /R[AB]?$/.test(owner) ? 2.71 : 0.37;
    const intensity = [0.55, 0.66, 0.7, 1.08, 0.85, 1.12][zone];
    const part = new T.Vector4(
      fabric ? 3 : Number(metal),
      intensity,
      side + 0.043 * zone,
      zone,
    );
    m.onBeforeCompile = (shader) => {
      shader.uniforms.surfaceAtlas = { value: atlas };
      shader.uniforms.patina = patina;
      shader.uniforms.part = { value: part };
      shader.vertexShader =
        vertex +
        shader.vertexShader.replace(
          "#include <begin_vertex>",
          "#include <begin_vertex>\nshellPoint=position; shellNormal=normal;",
        );
      shader.fragmentShader =
        fragment +
        shader.fragmentShader
          .replace(
            "#include <metalnessmap_fragment>",
            "#include <metalnessmap_fragment>\n" + finish,
          )
          .replace(
            "#include <normal_fragment_maps>",
            "#include <normal_fragment_maps>\n" + grain,
          );
    };
    m.customProgramCacheKey = () => "dz-surface-v1";
    o.material = m;
    cache.set(key, m);
  });
  return patina;
}
