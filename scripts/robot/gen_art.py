"""robot-master.svg → src/components/Robot/RobotArt.tsx (motion.* for animated parts, static markup elsewhere)."""
import re, json, sys, xml.etree.ElementTree as ET
import os
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
SRC = os.path.join(ROOT, 'public/robot/robot-master.svg')
OUT = os.path.join(ROOT, 'src/components/Robot/RobotArt.tsx')
NS = 'http://www.w3.org/2000/svg'
ET.register_namespace('', NS)
root = ET.parse(SRC).getroot()
tag = lambda e: e.tag.split('}')[1]

ANIM = set('''robot head antenna neck arm-left forearm-left hand-left arm-right forearm-right hand-right
leg-left leg-right foot-left foot-right torso gears wires bubble screen-glow status-light eyelid shadow
pupil elbow-left elbow-right gear-1 gear-2 blueprint'''.split())
H = []
def static(e):
    s = ET.tostring(e, encoding='unicode')
    s = re.sub(r'\s+xmlns(:\w+)?="[^"]+"', '', s)
    s = re.sub(r'>\s+<', '><', s).strip()
    H.append(s)
    return '<g dangerouslySetInnerHTML={{ __html: H[%d] }} />' % (len(H) - 1)

def camel(k):
    if k.startswith('data-') or k.startswith('aria-'): return k
    return re.sub(r'-(\w)', lambda m: m.group(1).upper(), k)

def has_anim(e):
    return any((d.get('id') or '')[3:] in ANIM or d.get('id') == 'rb-screen-content' for d in e.iter())

def emit(e, ind):
    pad = '  ' * ind
    eid = (e.get('id') or '')
    name = eid[3:] if eid.startswith('rb-') else ''
    if eid == 'rb-screen-content':
        return f'{pad}<g id="{eid}" clipPath="{e.get("clip-path")}">{{screen}}</g>'
    if name not in ANIM and not has_anim(e):
        return pad + static(e)
    t = tag(e)
    attrs = {}
    for k, v in e.attrib.items():
        if k in ('style', 'data-pivot'): continue
        if name in ANIM and k == 'opacity': continue        # motion owns opacity
        attrs[camel(k)] = v
    pivot = e.get('data-pivot')
    if name == 'robot': attrs['clipPath'] = 'url(#rb-robot-clip)'
    if name == 'blueprint': attrs['clipPath'] = 'url(#rb-bp-clip)'
    a = ''.join(f' {k}={json.dumps(v)}' for k, v in attrs.items())
    comp = f'motion.{t}' if name in ANIM else t
    st = ''
    if name in ANIM:
        st = f' style={{S("{name}"{", [" + ", ".join(pivot.split()) + "]" if pivot else ""})}}'
    kids = list(e)
    if not kids:
        return f'{pad}<{comp}{a}{st} />'
    inner = '\n'.join(emit(c, ind + 1) for c in kids)
    return f'{pad}<{comp}{a}{st}>\n{inner}\n{pad}</{comp}>'

body = []
for c in root:
    t = tag(c)
    if t == 'title': continue
    body.append(emit(c, 3))
names = sorted(ANIM)
vbw, vbh = root.get('viewBox').split()[2:]
tsx = f'''/* AUTO-GENERATED from public/robot/robot-master.svg — do not edit by hand.
 * Animated parts are motion elements (styles come from props); everything else is static markup. */
"use client";

import {{ motion, type MotionStyle, type MotionValue }} from "framer-motion";
import {{ memo, type ReactNode }} from "react";

const VB = [{vbw}, {vbh}] as const;\n\nexport type ArtPart = {" | ".join(json.dumps(n) for n in names)};

export interface RobotArtProps {{
  styles: Partial<Record<ArtPart, MotionStyle>>;
  /** blueprint visible band and solid-robot reveal, in SVG units */
  clip: {{ bpY: MotionValue<number>; bpH: MotionValue<number>; robotY: MotionValue<number>; robotH: MotionValue<number> }};
  scan: MotionStyle;
  screen?: ReactNode;
  className?: string;
}}

function RobotArt({{ styles, clip, scan, screen, className }}: RobotArtProps) {{
  // Framer Motion writes transform-origin from originX/originY (fractions of the
  // transform box), so pivots are given in SVG units and converted against the viewBox.
  const S = (id: ArtPart, pivot?: [number, number]): MotionStyle => ({{
    transformBox: "view-box",
    ...(pivot ? {{ originX: pivot[0] / VB[0], originY: pivot[1] / VB[1] }} : {{}}),
    ...styles[id],
  }});
  return (
    <svg viewBox={json.dumps(root.get("viewBox"))} id="robot-master" className={{className}} overflow="visible" aria-hidden="true" focusable="false">
      <defs>
        <clipPath id="rb-bp-clip"><motion.rect x={{-40}} width={{400}} y={{clip.bpY}} height={{clip.bpH}} /></clipPath>
        <clipPath id="rb-robot-clip"><motion.rect x={{-400}} width={{1200}} y={{clip.robotY}} height={{clip.robotH}} /></clipPath>
        <filter id="rb-scan-blur" x="-20%" y="-400%" width="140%" height="900%"><feGaussianBlur stdDeviation={{2.2}} /></filter>
      </defs>
{chr(10).join(body)}
      <motion.g style={{scan}}>
        <rect x={{62}} y={{-3}} width={{180}} height={{6}} fill="#6fd3ff" filter="url(#rb-scan-blur)" opacity={{0.8}} />
        <rect x={{62}} y={{-0.6}} width={{180}} height={{1.2}} fill="#e6f8ff" />
      </motion.g>
    </svg>
  );
}}

export default memo(RobotArt);

const H: string[] = {json.dumps(H, ensure_ascii=False, indent=0)};
'''
open(OUT, 'w').write(tsx)
print('static chunks', len(H), 'size', len(tsx)//1024, 'KB')
