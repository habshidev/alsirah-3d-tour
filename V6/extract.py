import re,json,math,collections,pathlib
P=pathlib.Path(__file__).parent
out={}
def inside(x,y):
 return sum((b>y)!=(d>y) and x<(c-a)*(y-b)/(d-b)+a for (a,b),(c,d) in zip(poly,poly[1:]+poly[:1]))%2
for u in json.loads((P/'units.json').read_text(encoding='utf-8-sig')):
 key=u['id'];out[key]=[]
 b=(P/'dist/plans'/(u['ref'].split('-R')[0].replace('/','-')+'-R'+key[1:]+'.pdf')).read_bytes().decode('latin1')
 objs=dict(re.findall(r'(?m)^(\d+) 0 obj\n(.*?)endobj',b,re.S))
 for o in objs.values():
  if '/Type /Page\n' not in o:continue
  layers={k:re.search(r'/Name \((.*?)\)',objs[v])[1].replace('\\055','-').upper() for k,v in re.findall(r'/oc(\d+) (\d+) 0 R',o)}
  d=objs[re.search(r'/Contents (\d+)',o)[1]].split('stream\n')[1].split('endstream')[0]
  x,y,X,Y=map(float,re.search(r'/'+('CropBox' if '/CropBox' in o else 'MediaBox')+r' \[ (.*?) \]',o)[1].split())
  poly=[(x,y),(X,y),(X,Y),(x,Y)]
  clip=[tuple(map(float,p)) for p in re.findall(r'([-\d.]+) ([-\d.]+) [ml]',d.split('W')[0])]
  if len(clip)>2:poly=clip
  lines=[];arcs=[];M=(1,0,0,1,0,0);st=[];layer=''
  def pos(x,y):
   a,b1,c,e,g,h=M;return (a*x+c*y+g,b1*x+e*y+h)
  for m in re.finditer(r'/(oc\d+) BDC|(?<!\S)((?:-?[\d.]+\s+){0,6})(cm|m|l|c|q|Q)(?=\s)',d):
   if m[1]:layer=layers.get(m[1][2:],'');continue
   op=m[3]
   if op=='q':st.append(M);continue
   if op=='Q':M=st.pop();continue
   v=list(map(float,m[2].split()))
   if op=='cm':
    a,b1,c,e,g,h=v;i,j,k,l,_,_=M;M=(i*a+k*b1,j*a+l*b1,i*c+k*e,j*c+l*e,*pos(g,h));continue
   end=pos(*v[-2:])
   if op!='m' and inside((prev[0]+end[0])/2,(prev[1]+end[1])/2):
    if op=='l' and math.dist(prev,end)>2:lines.append((layer,prev,end))
    if op=='c' and math.dist(prev,end)>15:
     a,c=pos(*v[:2]),pos(*v[2:4]);p=math.dist(a,prev);q=math.dist(c,end)
     if abs(p/math.dist(prev,end)-.3905)<.012 and abs(p-q)<.5:
      h=tuple(t+(z-w)/.552285 for t,z,w in zip(end,a,prev))
      h=tuple(t-(z-w)/.552285 for t,z,w in zip(end,a,prev))
      arcs.append((layer,h,prev,end))
   prev=end
  out[key].append([poly,lines,arcs])
json.dump(out,open('raw5.json','w'))
