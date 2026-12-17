"""Build public/robot/robot-master.svg from the stage SVGs.

Base geometry = r-3s.svg (assembled robot), regrouped into named, nested parts
in a paint order that preserves every original overlap. Extras are imported
(blueprint from r-1s, gears/wires from r-2as, bubble/camera from r-6) or drawn
natively (eyelid, status light, screen glow, floor shadow). All hidden by default.
"""
import re, sys, copy, xml.etree.ElementTree as ET
import os
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from svgparse import NS, tag, flat, bbox, SHAPES

PUB = os.path.join(HERE, '..', '..', 'public') + '/'
OUT = PUB + 'robot/robot-master.svg'
ET.register_namespace('', NS)
Q = lambda t: '{%s}%s' % (NS, t)

def css_classes(root):
    """Parse the simple Illustrator <style> into {class: {prop: value}}."""
    rules = {}
    for st in root.iter(Q('style')):
        txt = re.sub(r'/\*.*?\*/', '', st.text or '', flags=re.S)
        for sel, body in re.findall(r'([^{}]+)\{([^}]*)\}', txt):
            props = dict((k.strip(), v.strip()) for k, v in
                         (p.split(':', 1) for p in body.split(';') if ':' in p))
            for s in sel.split(','):
                s = s.strip()
                if s.startswith('.'):
                    rules.setdefault(s[1:], {}).update(props)
    return rules

def inline(el, rules):
    """Replace class= with presentation attributes, recursively."""
    for e in el.iter():
        cls = e.attrib.pop('class', None)
        e.attrib.pop('data-name', None)
        if cls:
            for c in cls.split():
                for k, v in rules.get(c, {}).items():
                    e.set(k, v.replace('px', '') if k == 'stroke-width' else v)
    return el

def G(id_, children=(), pivot=None, **attrs):
    g = ET.Element(Q('g'), {'id': id_})
    if pivot:
        g.set('data-pivot', '%g %g' % pivot)
    for k, v in attrs.items():
        g.set(k.replace('_', '-'), v)
    for c in children:
        g.append(c)
    return g

def el(t, **a):
    return ET.Element(Q(t), {k.replace('_', '-'): str(v) for k, v in a.items()})

# ---------- base robot from r-3s ----------
base = ET.parse(PUB + 'r-3s.svg').getroot()
R = css_classes(base)
E = [inline(copy.deepcopy(e), R) for e in flat(base)]   # 0..54 paint order
FLAT = ('stroke', 'stroke-width', 'stroke-miterlimit', 'stroke-linejoin', 'stroke-linecap')
def unstroke(el):
    for e in el.iter():
        for k in FLAT:
            e.attrib.pop(k, None)
    return el
E = [unstroke(e) for e in E]
pick = lambda *ix: [E[i] for i in ix]

head_hidden = G('head-under', pick(27, 28, 29))           # covered by the face plate
pupil = G('pupil', pick(50, 51), pivot=(153.7, 110.8))
# Same blue as the face plate, so a closed lid leaves no seam (no clip: clips leak AA rings).
eyelid = G('eyelid', [el('rect', x=108, y=66, width=88, height=90, fill='#3c5fa2')],
           pivot=(152.15, 66), style='transform:scaleY(0)')
eye = G('eye', pick(48, 49) + [pupil, eyelid], pivot=(152.15, 109.85))
antenna = G('antenna', pick(36, 37), pivot=(152.7, 57.4))
head = G('head', [antenna, head_hidden, E[47], eye], pivot=(152.2, 172))

neck = G('neck', pick(0, 21), pivot=(152.7, 178))

legL = G('leg-left', pick(14, 15, 16, 17, 18, 19, 20), pivot=(120.6, 268))
legR = G('leg-right', pick(5, 6, 7, 8, 9, 10, 11), pivot=(183.7, 268))
footL = G('foot-left', pick(35, 43, 46), pivot=(120.1, 394.5))
footR = G('foot-right', pick(12, 13, 45), pivot=(183.2, 394.5))

handL = G('hand-left', pick(40, 41), pivot=(84, 296))
# Round elbow (as in r-5A's wave): hidden at rest, covers the wedge seam when the elbow bends.
elbowL = el('circle', id='elbow-left', cx=80.5, cy=236.2, r=12.5, fill='#4e4d4d', opacity=0)
forearmL = G('forearm-left', [E[38], E[39], handL, elbowL], pivot=(80.5, 236.2))
armL = G('arm-left', [E[22], forearmL], pivot=(114, 196))

handR = G('hand-right', pick(3, 4), pivot=(226.3, 296))
elbowR = el('circle', id='elbow-right', cx=228, cy=234.1, r=12.5, fill='#4e4d4d', opacity=0)
forearmR = G('forearm-right', [E[2], handR, E[52], E[53], elbowR], pivot=(228, 234.1))
armR = G('arm-right', [E[1], forearmR], pivot=(190.4, 196))

screen_glow = el('rect', id='screen-glow', x=112.31, y=191.36, width=79.83, height=53.51,
                 fill='#6fe3ff', opacity=0)
# Matches r-5A's light, mapped through the screen rect (scale 79.83/87.37).
status = el('circle', id='status-light', cx=120.62, cy=199.46, r=5.99, fill='#00c417',
            filter='url(#status-glow)', opacity=0)
screen_content = G('screen-content', clip_path='url(#screen-clip)')
screen = G('screen', pick(30, 32, 31, 33, 34) + [screen_glow, screen_content, status],
           pivot=(152.2, 218.1))
torso = G('torso', pick(23, 24, 25, 26) + [screen] + pick(42, 44), pivot=(152.2, 295))

shadow = el('ellipse', id='shadow', cx=151.6, cy=395.5, rx=78, ry=6.5, fill='#000', opacity=0)

body = G('robot', [shadow, neck, legL, legR, footL, footR, armL, armR, torso, head],
         pivot=(151.6, 394.5))

# NOTE: screen children order — original paint order was 30, 31, 32, 33, 34.
# keep it exact:
screen[:] = pick(30, 31, 32, 33, 34) + [screen_glow, screen_content, status]

# ---------- extras ----------
def imported(path, idx, rules_from=None, xform=None, id_=None):
    root = ET.parse(PUB + path).getroot()
    rules = css_classes(root)
    els = flat(root)
    out = G(id_, [inline(copy.deepcopy(els[i]), rules) for i in idx])
    if xform:
        out.set('transform', xform)
    return out

# Blueprint: r-1s shares r-3s viewBox. Import everything (line art + labels).
bp_root = ET.parse(PUB + 'r-1s.svg').getroot()
bp_rules = css_classes(bp_root)
bp = G('blueprint', opacity='0')
for ch in bp_root:
    if tag(ch) != 'defs':
        bp.append(inline(copy.deepcopy(ch), bp_rules))

# Gears + loose wires from r-2as (same viewBox, absolute fills/strokes).
pa = ET.parse(PUB + 'r-2as.svg').getroot()
pa_flat = flat(pa)
gears = G('gears', opacity='0')
wires = G('wires', opacity='0')
for e in pa_flat:
    if e.get('fill') == '#5d5d5d':
        gears.append(copy.deepcopy(e))
    elif e.get('fill') == 'none' and e.get('stroke'):
        wires.append(copy.deepcopy(e))
for i, g in enumerate(list(gears)):
    g.set('id', 'gear-%d' % (i + 1))
    b = bbox(g)
    g.set('data-pivot', '%g %g' % ((b[0] + b[2]) / 2, (b[1] + b[3]) / 2))

# Speech bubble + camera from r-6 (different scale): fit by head size.
S6 = 113.25 / 124.9        # r-3s head width / r-6 head width
bubble = imported('r-6.svg', range(69, 88), id_='bubble',
                  xform='translate(%.2f %.2f) scale(%.4f)' % (212 - 171.2 * S6, 57.4 - 59.6 * S6, S6))
bubble.set('opacity', '0')
bubble.set('data-pivot', '212 110')
camera = imported('r-6.svg', [66, 67, 68, 65], id_='camera',
                  xform='translate(%.2f %.2f) scale(%.4f)' % (207 - 154.7 * S6, 180.3 - 185.1 * S6, S6))
unstroke(camera)
camera.set('opacity', '0')

# ---------- assemble document ----------
svg = ET.Element(Q('svg'), {
    'viewBox': '0 0 308.63 396.66', 'overflow': 'visible',
    'role': 'img', 'aria-labelledby': 'robot-title',
})
title = el('title', id='robot-title'); title.text = 'Robot'
svg.append(title)
defs = el('defs')
cp = el('clipPath', id='eye-clip')
for src in (E[48], E[49]):
    cp.append(el('path', d=src.get('d')))
defs.append(cp)
fl = el('filter', id='status-glow', x='-150%', y='-150%', width='400%', height='400%')
fl.append(el('feGaussianBlur', in_='SourceAlpha', stdDeviation=1.83))
fl[-1].attrib['in'] = fl[-1].attrib.pop('in-')
fl.append(el('feFlood', flood_color='rgba(0,255,109,0.5)'))
fl.append(el('feComposite', operator='in', in2='blur-src'))
fl[0].set('result', 'blur-src')
mg = el('feMerge'); mg.append(el('feMergeNode')); mg.append(el('feMergeNode', in_='SourceGraphic'))
mg[-1].attrib['in'] = mg[-1].attrib.pop('in-')
fl.append(mg); defs.append(fl)
sp = el('clipPath', id='screen-clip'); sp.append(el('rect', x=112.31, y=191.36, width=79.83, height=53.51)); defs.append(sp)
style = el('style')
style.text = ('\n  /* Every part rotates/scales around its data-pivot (user units). */\n'
              '  svg g, svg rect, svg circle, svg ellipse { transform-box: view-box; }\n' +
              ''.join('  #%s { transform-origin: %spx %spx; }\n' % (g.get('id'), *g.get('data-pivot').split())
                      for g in svg.iter() if False))
defs.append(style)
svg.append(defs)
for part in (bp, gears, wires, body, camera, bubble):
    svg.append(part)

# pivots → CSS transform-origin
rules = []
for g in svg.iter():
    if g.get('data-pivot') and g.get('id'):
        x, y = g.get('data-pivot').split()
        rules.append('  #%s { transform-origin: %spx %spx; }' % (g.get('id'), x, y))
style.text += '\n'.join(rules) + '\n'

# Namespace every id (the SVG is inlined into the page: ids and <style> are document-global).
svg.set('id', 'robot-master')
ids = [e.get('id') for e in svg.iter() if e.get('id') and e is not svg]
style.text = style.text.replace('svg g, svg rect, svg circle, svg ellipse', '#robot-master g, #robot-master rect, #robot-master circle, #robot-master ellipse')
ET.indent(svg, space='  ')
out = '<?xml version="1.0" encoding="UTF-8"?>\n' + ET.tostring(svg, encoding='unicode') + '\n'
for i in sorted(set(ids), key=len, reverse=True):
    out = re.sub(r'id="%s"' % re.escape(i), 'id="rb-%s"' % i, out)
    out = out.replace('url(#%s)' % i, 'url(#rb-%s)' % i).replace('aria-labelledby="%s"' % i, 'aria-labelledby="rb-%s"' % i)
    out = re.sub(r'(^|\s)#%s(\s*\{)' % re.escape(i), r'\1#rb-%s\2' % i, out, flags=re.M)
open(OUT, 'w').write(out)
print('written', OUT, len(out) // 1024, 'KB',
      'gears=%d wires=%d bp_children=%d' % (len(gears), len(wires), len(bp)))
