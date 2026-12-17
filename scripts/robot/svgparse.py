import re, xml.etree.ElementTree as ET
NS='http://www.w3.org/2000/svg'
ET.register_namespace('', NS)
SHAPES={'path','polygon','rect','circle','ellipse','line','polyline'}
def tag(e): return e.tag.split('}')[-1]
def nums(e):
    t=tag(e)
    if t=='rect':
        x=float(e.get('x',0));y=float(e.get('y',0));w=float(e.get('width'));h=float(e.get('height'))
        return [(x,y),(x+w,y+h)]
    if t in('polygon','polyline'):
        v=[float(n) for n in re.findall(r'-?\d*\.?\d+(?:e-?\d+)?',e.get('points'))]
        return list(zip(v[::2],v[1::2]))
    if t=='path':
        # rough: absolute numbers only after M/L/C etc, relative handled approx by tracking current point
        d=e.get('d'); pts=[]; cx=cy=0
        for cmd,args in re.findall(r'([MmLlHhVvCcSsQqTtAaZz])([^MmLlHhVvCcSsQqTtAaZz]*)',d):
            v=[float(n) for n in re.findall(r'-?\d*\.?\d+(?:e-?\d+)?',args)]
            if cmd in 'Mm':
                for i in range(0,len(v),2):
                    if cmd=='m': cx+=v[i];cy+=v[i+1]
                    else: cx,cy=v[i],v[i+1]
                    pts.append((cx,cy))
            elif cmd in 'Ll':
                for i in range(0,len(v),2):
                    if cmd=='l': cx+=v[i];cy+=v[i+1]
                    else: cx,cy=v[i],v[i+1]
                    pts.append((cx,cy))
            elif cmd in 'Hh':
                for n in v: cx = cx+n if cmd=='h' else n; pts.append((cx,cy))
            elif cmd in 'Vv':
                for n in v: cy = cy+n if cmd=='v' else n; pts.append((cx,cy))
            elif cmd in 'Cc':
                for i in range(0,len(v),6):
                    seg=v[i:i+6]
                    if cmd=='c': pts+= [(cx+seg[0],cy+seg[1]),(cx+seg[2],cy+seg[3])]; cx+=seg[4];cy+=seg[5]
                    else: pts+=[(seg[0],seg[1]),(seg[2],seg[3])]; cx,cy=seg[4],seg[5]
                    pts.append((cx,cy))
            elif cmd in 'SsQq':
                k=4
                for i in range(0,len(v),k):
                    seg=v[i:i+k]
                    if cmd.islower(): pts.append((cx+seg[0],cy+seg[1])); cx+=seg[2];cy+=seg[3]
                    else: pts.append((seg[0],seg[1])); cx,cy=seg[2],seg[3]
                    pts.append((cx,cy))
            elif cmd in 'Aa':
                for i in range(0,len(v),7):
                    seg=v[i:i+7]
                    if cmd=='a': cx+=seg[5];cy+=seg[6]
                    else: cx,cy=seg[5],seg[6]
                    pts.append((cx,cy))
        return pts
    if t in('circle','ellipse'):
        cx=float(e.get('cx',0));cy=float(e.get('cy',0));r=float(e.get('r',e.get('rx',0)));ry=float(e.get('ry',r))
        return [(cx-r,cy-ry),(cx+r,cy+ry)]
    return []
def bbox(e):
    p=nums(e)
    if not p: return None
    xs=[a for a,_ in p]; ys=[b for _,b in p]
    return (round(min(xs),1),round(min(ys),1),round(max(xs),1),round(max(ys),1))
def flat(root):
    out=[]
    def walk(e):
        for c in e:
            if tag(c) in SHAPES: out.append(c)
            elif tag(c) in('g','a'): walk(c)
    walk(root); return out
