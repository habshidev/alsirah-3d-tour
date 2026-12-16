import math,json,statistics
from pathlib import Path
P=Path(__file__).parent
D=json.load(open('raw5.json'))
def hull(pts):
 def half(pts):
  h=[]
  for x,y in pts:
   while len(h)>1:
    (a,b),(c,d)=h[-2:]
    if (c-a)*(y-b)>(d-b)*(x-a):break
    h.pop()
   h.append((x,y))
  return h[:-1]
 pts=sorted(set(pts))
 return half(pts)+half(pts[::-1])
for u in json.loads((P/'units.json').read_text(encoding='utf-8-sig')):
 k=u['id'];base=None
 for j,(poly,L,A) in enumerate(D[k]):
  walls=[(a,b) for t,a,b in L if t in ('WALL','WALL 1','0COLUMN END','0-COL') and math.dist(a,b)>3]
  points=[tuple(p) for line in walls for p in line]
  H=hull(points)
  area=abs(sum(a*d-c*b for (a,b),(c,d) in zip(H,H[1:]+H[:1])))/2
  scale=math.sqrt((u['ground'] if not j else u['first'] or u['roof'] or u['ground'])/area)
  doors=[(h,a,b) for t,h,a,b in A if t.startswith(('DOOR','A-42D','0'))]
  if doors:
   alt=.95/statistics.median(math.dist(a,h) for h,a,b in doors)
   if .65<alt/scale<1.4:scale=alt
  X,Y=[(min(col)+max(col))/2 for col in zip(*H)]
  def pt(p):return [round((p[0]-X)*scale,3),round((Y-p[1])*scale,3)]
  def vec(p):return tuple(map(pt,p))
  panel=[]
  for h,a,b in doors:
   def score(p):return min([math.dist(p,v) for g,c,d in doors if g!=h for v in [c,d]]+[10000])
   if score(b)<score(a):a,b=b,a
   if .48<math.dist(h,a)*scale<1.65:panel.append(vec([h,a,b]))
  rails=[vec([a,b]) for t,a,b in L if ('PARAPET' in t or 'HANDRAIL' in t) and math.dist(a,b)*scale>.28]
  stairs=[vec([a,b]) for t,a,b in L if t=='STAIRS' and .65<math.dist(a,b)*scale<2]
  D[k][j]=dict(h=list(map(pt,H)),walls=[vec(line) for line in walls if math.dist(*line)*scale>.14],doors=panel,rails=rails,steps=stairs)
print(sum(len(f['doors']) for pages in D.values() for f in pages),sum(bool(pages[0]['doors']) for pages in D.values()),max(len(f['walls']) for pages in D.values() for f in pages))
(P/'vectors.json').write_text(json.dumps(D,separators=(',',':')))
