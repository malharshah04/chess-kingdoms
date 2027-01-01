# Joins and cuts state outlines into the 25 regions. Needs shapely and svgpathtools. Writes out/map.json.
import re,json,itertools
from svgpathtools import parse_path
from shapely.geometry import Polygon,MultiPolygon,LineString,box
from shapely.ops import unary_union,split
import shapely
src=open('node_modules/@svg-maps/india/index.js').read()
d=json.loads(src[src.index('{'):src.rindex('}')+1])
def poly(path):
    ps=[]
    for sub in parse_path(path).continuous_subpaths():
        pts=[(s.start.real,s.start.imag) for s in sub]
        if len(pts)>3:
            p=Polygon(pts).buffer(0)
            if p.area>1.2: ps.append(p)
    return unary_union(ps) if ps else None
S={l['id']:poly(l['path']) for l in d['locations']}
S={k:v for k,v in S.items() if v is not None}
U=lambda*i:unary_union([S[x] for x in i if x in S]).buffer(.35).buffer(-.35)
import math
def half(g,a,b,side):
    (x1,y1),(x2,y2)=a,b;dx,dy=x2-x1,y2-y1;L=math.hypot(dx,dy);ux,uy=dx/L,dy/L;nx,ny=(-uy,ux)
    if side=='L':nx,ny=-nx,-ny
    pts=[]
    for i in range(-60,int(L/7)+60):
        w=3.4*math.sin(i*1.1+x1)+3*math.sin(i*.43+y1)+1.6*math.sin(i*2.3)
        pts.append((x1+ux*i*7+nx*w,y1+uy*i*7+ny*w))
    far=900
    q=pts+[(pts[-1][0]+nx*far,pts[-1][1]+ny*far),(pts[0][0]+nx*far,pts[0][1]+ny*far)]
    return g.intersection(Polygon(q).buffer(0))
T={}
T['kashmir']=U('jk')
T['himachal']=U('hp','ut')
T['punjab']=U('pb','ch')
T['delhi']=U('hr','dl')
rj=U('rj')
# Mewar south-east of a line, Marwar north-west
T['mewar']=half(rj,(75,300),(225,222),'R')
T['marwar']=rj.difference(T['mewar'])
up=U('up')
T['awadh']=half(up,(262,300),(262,200),'R');T['braj']=up.difference(T['awadh'])
T['magadh']=U('br','jh')
T['bengal']=U('wb','sk')
T['kamarupa']=U('as','ar','nl')
T['manipur']=U('ml','mn','mz','tr')
T['gujarat']=U('gj','dn','dd')
mp=U('mp');T['gondwana']=half(mp,(212,420),(212,250),'R');T['malwa']=mp.difference(T['gondwana'])
T['kosala']=U('ct')
T['kalinga']=U('or')
mh=U('mh');T['vidarbha']=half(mh,(176,500),(176,340),'R')
rest=mh.difference(T['vidarbha']);T['sahyadri']=rest
T['telangana']=U('tg')
T['andhra']=U('ap')
ka=U('ka','ga');T['vijayanagara']=ka
T['kerala']=U('kl')
tn=U('tn','py');T['chola']=half(tn,(150,590),(290,590),'R');T['pallava']=tn.difference(T['chola'])
names=list(T)
# clean overlaps, close gaps, then coverage simplify
done=None;G=[]
for n in names:
    g=T[n].buffer(.45)
    if done is not None:g=g.difference(done)
    g=g.buffer(0);done=g if done is None else done.union(g)
    parts=[p for p in (g.geoms if hasattr(g,'geoms') else[g]) if p.geom_type=='Polygon' and p.area>6]
    G.append(MultiPolygon([Polygon(p.exterior) for p in parts]))
G=[shapely.set_precision(g,0.05) for g in G]
adj={n:[] for n in names}
for (i,a),(j,b) in itertools.combinations(enumerate(G),2):
    if a.buffer(.6).intersection(b.buffer(.6)).area>5: adj[names[i]].append(names[j]);adj[names[j]].append(names[i])
try:
    G=list(shapely.coverage_simplify(G,2.2))
except Exception as e: print('cov',e);G=[g.simplify(.8) for g in G]
def path(g):
    o=''
    for p in(g.geoms if hasattr(g,'geoms') else [g]):
        c=list(p.exterior.coords)[:-1];o+='M'+' '.join(f'{x:.1f},{y:.1f}' for x,y in c)+'Z'
    return o
out=[]
for n,g in zip(names,G):
    big=max(g.geoms,key=lambda p:p.area) if hasattr(g,'geoms') else g
    c=shapely.maximum_inscribed_circle(big).coords[0]
    out.append(dict(id=n,d=path(g),c=[round(c[0]),round(c[1])],adj=adj[n],a=round(g.area)))
land=unary_union([g.buffer(.3) for g in G]);
if hasattr(land,'geoms'):land=MultiPolygon([p for p in land.geoms if p.area>6])
json.dump(dict(t=out,land=path(land)),open('out/map.json','w'))
for o in out:print(o['id'],o['c'],o['a'],o['adj'])
svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 612 696" width="900" height="1020">'+''.join(f'<path d="{o["d"]}" fill="hsl({i*53%360},50%,70%)" stroke="#333"/><text x="{o["c"][0]}" y="{o["c"][1]}" font-size="9" text-anchor="middle">{o["id"]}</text>' for i,o in enumerate(out))+'</svg>'
open('out/map.svg','w').write(svg);print(len(json.dumps(out)))
