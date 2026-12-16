import * as T from 'three'
import {UNITS} from './allocation'
export function site({allowed,base,put,block,point,shop,palm,lamp,table,round,ball,cap,arc,cube,r,materials,scene,sail}){
const pi=Math.PI,wood='#553524',iv='#ecd2a8',iron='#24372f'
let entries=[],px=x=>(x-920)*.3,pz=z=>(z-580)*.3
const plots=[]
function row(s,first,count,pts,side){
let lines=pts.slice(1).map(([x,z],i)=>{let [a,b]=pts[i];return [a,b,x-a,z-b,Math.hypot(x-a,z-b)]})
let spacing=lines.reduce((t,l)=>t+l[4],0)/count
for(let i=0;i<count;i++){
let dist=spacing*(i+.5),j=0
while(dist>lines[j][4])dist-=lines[j++][4]
let [a,b,dx,dz,l]=lines[j],angle=-Math.atan2(dz,dx)+(side?pi:0)
let u=UNITS.find(u=>u.id[0]===s&&u.num===first+i)
plots.push({u,x:px(a+dx*dist/l),z:pz(b+dz*dist/l),a:angle,w:Math.max(5.4,spacing*.3-.22)})
}}
row('S',1,17,[[593,611],[576,455],[585,424],[620,404],[732,382],[870,378]],false)
row('S',18,13,[[687,598],[650,504],[663,477],[750,436],[851,439]],true)
row('J',1,16,[[879,754],[906,810],[966,872],[1030,896],[1100,900],[1190,854],[1250,789],[1268,672]],false)
row('J',17,20,[[839,910],[975,960],[1105,974],[1195,958],[1260,918],[1297,863],[1358,684]],true)
// Pair the two facades sharing each landing before checking clearance.
for(const i of [7,12,18,20,25]){
 const a=plots[i-1],b=plots[i]
 const angle=-Math.atan2(b.z-a.z,b.x-a.x)+(i>=18?Math.PI:0)
 a.a=b.a=angle
 const shift=(a.w+.2-Math.hypot(b.x-a.x,b.z-a.z))/2
 const dx=Math.cos(angle)*(i>=18?-1:1)*shift,dz=-Math.sin(angle)*(i>=18?-1:1)*shift
 a.x-=dx;a.z-=dz;b.x+=dx;b.z+=dz
 a.mate=b;b.mate=a
}
// Maintain clearance at bends using the separating axes of adjacent plots.
for(const p of plots){
 const rear=[7,8,12,13,18,19,20,21,25,26].includes(p.u.num)&&p.u.id.startsWith('S')?7.27:p.u.roof>90?15.8:4.05
 const front=p.u.terraceFirst||p.u.roof?5.66:4.38
 p.mid=(front-rear)/2;p.depth=(rear+front)/2;p.c=Math.cos(p.a);p.s=Math.sin(p.a)
}
for(let pass=0;pass<90;pass++){
 let max=0
 for(let i=0;i<plots.length;i++)for(let j=i+1;j<plots.length;j++){
  const a=plots[i],b=plots[j]
  if(Math.hypot(a.x-b.x,a.z-b.z)>34)continue
  const dx=b.x+b.mid*b.s-a.x-a.mid*a.s,dz=b.z+b.mid*b.c-a.z-a.mid*a.c
  let best=Infinity,vx,vz
  for(const [x,z] of [[a.c,-a.s],[a.s,a.c],[b.c,-b.s],[b.s,b.c]]){
   const extent=p=>Math.abs(x*p.c-z*p.s)*p.w/2+Math.abs(x*p.s+z*p.c)*p.depth
   let proj=x*dx+z*dz,d=extent(a)+extent(b)+.16-Math.abs(proj)
   if(d<best){best=d;vx=x*Math.sign(proj);vz=z*Math.sign(proj)}
  }
  if(best<=0)continue
  max=Math.max(max,best)
  if(a.mate===b)continue
  for(const u of a.mate?[a,a.mate]:[a]){u.x-=vx*best*.5;u.z-=vz*best*.5}
  for(const u of b.mate?[b,b.mate]:[b]){u.x+=vx*best*.5;u.z+=vz*best*.5}
 }
 if(max<.002)break
}
for(const {u,x,z,a,w} of plots)shop(u,x,z,a,w)
for(let [x,z,a] of [[617,502,1.43],[695,415,-.36],[958,908,.65],[1080,936,0],[1217,892,-.6]])sail(px(x),pz(z),-a,(x===617||x===958)?6.6:11,5.8,6.65)
base();put('floor',0,-.24,0,2400,.46,2300)
function road(x,z,X,Z){let a=Math.atan2(Z-z,X-x),d=Math.hypot(X-x,Z-z);base((x+X)/2,(z+Z)/2,-a);put('#565657',0,.01,0,d,.04,13)
for(let k=-d/2;k<d/2-3;k+=8)put(iv,k+1.5,.04,0,3,.01,.15)
for(let k of [-6,6])put(iv,0,.04,k,d,.01,.15)}
road(-170,-65,157,-146);road(-170,-65,-163,30);road(-163,30,-188,142);road(-188,142,125,142)
base();put('#948a7b',-131,.02,3,40,.05,95)
for(let j=-41;j<49;j+=3.5)for(let i of [-146,-133,-126,-114]){put(iv,i,.06,j,6,.02,.1);if(r()<.44){put(r()<.5?iv:iron,i,.72,j+1.6,4.4,1.34,2);put('glass',i,1.48,j+1.6,2.6,.44,1.8)}}
for(let x=-176;x<125;x+=8)palm(x,124,6+r()*4)
for(let z=-44;z<=45;z+=12)palm(-152,z)
function garden(X,Z,w,d){
base(X,Z);if(allowed(0,0,Math.max(w,d)/2))put('grass',0,.015,0,w,.064,d,round)
for(let i=0;i<w*d/18;i++){let a=r()*2*pi,v=Math.sqrt(r())*.45,x=w*v*Math.sin(a),z=d*v*Math.cos(a)
if(i%6===0)palm(x,z,6+r()*6)
else{let h=.55+r()*2;if(!allowed(x,z,2.4)){if(i%4===1)for(let j=0;j<8;j++)r();continue}put(['#506723','#889442','#435c2c'][i%3],x,h*.37,z,1.45*h,h,1.3*h,ball)
if(i%4===1)for(let j=0;j<4;j++)put('#e6aa70',x+r(),h*.76,z+r(),.33,.25,.26,ball)}}}
for(let g of [[-34,-55,22,36],[-30,-26,13,27],[-49,11,30,14],[-63,-4,16,10],[-31,21,19,13],[2,-39,26,20],[14,-70,39,16],[45,-26,21,23],[62,-61,18,32],[89,-64,30,20],[116,-69,30,14],[137,-48,16,17],[85,-24,23,12],[117,-18,20,11],[67,26,40,46],[33,16,17,14],[25,39,17,19],[133,72,12,37],[-18,100,7,13],[-157,86,19,35],[-61,108,44,15]])garden(...g)
base()
for(let i=0;i<10;i++)for(let k of [-1,1]){
palm(68+i*7,-5+k*6,7+r()*3);lamp(71+i*7,-5+k*4.5)}
for(let [x,z] of [[-32,0],[20,25],[20,65],[60,66],[98,-36]]){put(iv,x,.07,z,6,.12,12,round);put('#337878',x,.14,z,5.4,.07,11.4,round)}
for(let [x,z] of [[89,-49],[116,-60],[115,-36],[95,-31]])for(let j=0;j<3;j++){let a=j*2*pi/3;put('#4b632e',x+4*Math.sin(a),.57,z+4*Math.cos(a),14,1.1,1.1,cube,a)}
// Entrance towers flank the east-west walk.
for(let s of [-1,1]){
base(151,-5+s*7,pi/2);block(5.5,6);put('lime',0,5.2,0,5.5,10.4,6)
for(let i=-2;i<=2;i++)put(wood,i,9.3,3.16,.15,.16,.6)
let c=document.createElement('canvas');c.width=512;c.height=384
let g=c.getContext('2d');g.fillStyle='#fcd798';g.fillRect(0,0,512,384)
const logo=document.getElementById?.('brandSource')
if(logo)logo.decode().then(()=>{
 g.clearRect(0,0,512,384);g.drawImage(logo,24,134,464,116)
 g.globalCompositeOperation='source-in';g.fillStyle='#6d391e';g.fillRect(0,0,512,384)
 g.globalCompositeOperation='destination-over';g.fillStyle='#fcd798';g.fillRect(0,0,512,384)
 g.globalCompositeOperation='source-over';g.strokeStyle='#b88750';g.lineWidth=4;g.strokeRect(13,13,486,358);t.needsUpdate=true
})
let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;let m=new T.Mesh(new T.PlaneGeometry(4.8,3.6),new T.MeshBasicMaterial({map:t}));m.rotation.y=pi/2;m.position.set(154.04,6.34,-5+s*7);scene.add(m)
base(145,-5+s*15);block(15,10);put('sand',0,2.8,0,15,5.6,10);put('lava',0,.66,0,15.1,1.31,10.1)
for(let j=-2;j<=2;j++){put(wood,j*2.7,2.9,-s*5.08,1.5,2.6,.18);lamp(j*2.7, -s*5.5)}}
// Walkable exhibition shells. The central opening always faces the approach.
let emboss=document.createElement('canvas');emboss.width=emboss.height=512;let ctx=emboss.getContext('2d')
ctx.fillStyle='#333';ctx.fillRect(0,0,512,512)
for(let j=-30;j<145;j++){ctx.beginPath();ctx.strokeStyle=j%2?'#ddd':'#888'
for(let i=0;i<515;i+=2)ctx.lineTo(i,5*j+11*Math.sin(i*.048+j*.16)+27*Math.sin(i*.012+j*.055)+2*r());ctx.stroke()}
materials.obsidian=new T.MeshStandardMaterial({color:'#534c49',emissive:'#171412',map:new T.CanvasTexture(emboss),bumpMap:new T.CanvasTexture(emboss),bumpScale:.65,metalness:.18,roughness:.59})
materials.gold=new T.MeshStandardMaterial({color:'#f4ad43',emissive:'#f59316',emissiveIntensity:1.6})
function room(id,x,z,w,d,h,a,wall){
base(x,z,a)
let [sx,sz]=point(0,d/2+(id===3?15:8)),[outX,outZ]=point(0,d/2+2)
entries.push({id,x,z,w,d,a,sx,sz,outX,outZ})
function panel(c,b,y,e,W,H,D){base(x,z,a);put(c,b,y,e,W,H,D);let [xx,zz]=point(b,e);base(xx,zz,a);block(W,D);base(x,z,a)}
panel(wall,0,h/2,-d/2,w,h,.45)
for(let s of [-1,1]){
panel(wall,s*w/2,h/2,0,.45,h,d)
panel(wall,s*(w/4+1),h/2,d/2,w/2-2,h,.5)
put(wood,s*2,2,d/2,.19,4,.8);put('light',s*2.5,2.3,d/2+.39,.23,.61,.25)
}
put(wall,0,(h+4)/2,d/2,4,h-4,.52);put(iv,0,h,0,w+.46,.26,d+.47)
for(let k of [-1,1]){put(wall,0,h+.4,k*d/2,w+.4,.8,.35);put(wall,k*w/2,h+.4,0,.38,.8,d)}
put('#b7966f',0,.045,0,w,.08,d)
for(let s of [-1,1]){put('light',s*w*.29,h-.2,0,.2,.15,d*.88);put('gold',s*w*.49,1,0,.12,.12,d*.93)}
if(id===3){

for(let side of [-1,1]){
let points=[],contour=new T.Shape()
contour.moveTo(side*2,.03)
for(let i=0;i<=140;i++){
let t=i/140,X=side*(2+t*(w/2-2)),Y=.69+2.06*t+.48*Math.sin(t*10)+.12*Math.sin(t*35)+.07*Math.sin(t*53)
contour.lineTo(X,Y);points.push(new T.Vector3(X,Y,d/2+.46))}
contour.lineTo(side*w/2,.03);contour.closePath()
let band=new T.Mesh(new T.ExtrudeGeometry(contour,{depth:.2,bevelEnabled:false}),new T.MeshStandardMaterial({color:'#ad7b44',bumpMap:materials.obsidian.bumpMap,bumpScale:.6,emissive:'#713608'}))
let line=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),125,.11,6,false),materials.gold)
let [bx,bz]=point(0,d/2+.24);band.position.set(bx,0,bz);band.rotation.y=a;line.position.set(x,0,z);line.rotation.y=a;scene.add(band,line)
for(let j=0;j<10;j++)put('gold',side*(w/2+.28),.75+j*.16,-d/2+j*d/10+d/20,.14,.19,d/10+.04)
}
for(let j=0;j<30;j++){let t=j*pi/15;put('gold',w*.34*Math.sin(t),2+Math.cos(t*4),d*.31*Math.cos(t),.18,3,.18,round)}
}
if(id===5){
for(let k of [-1,1]){let [bx,bz]=point(k*4,0);base(bx,bz,a);block(4.6,10);base(x,z,a)}

for(let k of [-1,1]){put(wood,4*k,.41,0,4.6,.82,10)
for(let j=0;j<45;j++){let X=k*4+r()*3.7-1.85,Z=r()*9-4.5,H=.38+r()*1.4
put(j%2?'lime':'sand',X,.82+H/2,Z,.72,H,.72);put(wood,X,.8+H*.7,Z+.37,.16,.21,.03)
if(j%6===0)put('#667833',X,.97+H,Z,.55,.66,.64,ball)}}}
if(id===4||id===7||id===10){
for(let s of [-1,1])for(let j=-1;j<=1;j++){put(wood,s*(w/2-.5),1.12,j*d*.25,.56,2.24,2.45);put('light',s*(w/2-.83),2.35,j*d*.25,.12,.15,2.6)}
}
if(id===4){
for(let s of [-1,1]){put('clay',s*(w/2-2),h*.53,d/2,4,h*1.06,2);put('lava',s*(w/2-2),1,d/2,4.05,2,2.13)
for(let j=-1;j<=1;j++){let X=s*(w/2-2)+j
put(wood,X,6.2,d/2+1.07,.62,.83,.12);put(wood,X,6.65,d/2+1.07,.89,.52,.15,cap)}
put(wood,s*(w/2-2),3.55,d/2+1.08,1.42,1.92,.14)}}
if(id===10){put('stone',0,4,d/2+.38,2.1,2.75,1.9,arc)
for(let s of [-1,1]){put('stone',s*2.1,2,d/2+.38,.52,4,.7)
for(let j=0;j<4;j++){let X=s*(3.5+j*2.2);put(wood,X,2,d/2+.4,1.64,4,.35);put(wood,X,5.8,d/2+.4,1.46,1.8,.35);put(wood,X,3,d/2+2,.16,6,.16)}
for(let j=0;j<18;j++)put(wood,s*(3+j*.48),6.91,d/2+1.1,.14,.17,3.1)}}
}
room(3,0,0,37,37,13,.78,'obsidian')
room(4,32,-51,21,21,8,-.46,'lime')
room(5,-53,-19,19,19,7,-.44,'sand')
room(7,-46,53,28,14,6,-.79,'lime')
room(10,-101,82,25,18,8,0,'clay')
room(10,-135,91,25,17,8,pi/2,'clay')
room(10,-94,113,25,15,8,pi,'clay')
room(10,-63,90,25,16,8,-pi/2,'clay')

base(-86,40)
put('#c39860',0,.07,0,39,.13,19,round)
for(let s of [-1,1]){
put(iv,s*10,0,1,12,3.3,9,ball)
for(let k of [-1,1])put(wood,s*2,1,k, .32,2,.32)
put('#bc8144',0,2.9,0,5,2.1,2.5);put('#bc8144',-3,3.83,0,1.1,3.7,1.3,cube,pi/2,.31)
put('#da9f63',-4.12,5.5,0,2.28,1,1.28);put('#492d1b',-3.8,5.63,s*.65,.16,.16,.1,ball)
put('#234666',0,3.15,s*1.27,2,1.65,.11)}
for(let [x,h,c] of [[0,2.65,'#95b6cb'],[9,1.6,'#278940']]){
put(c,x,h/2,3,1.35,.14,Math.hypot(h,4.5),cube,0,Math.atan(h/4.5))
for(let k of [-1,1])put(c,x+.65*k,h/2+.16,3,.13,.31,Math.hypot(h,4.5),cube,0,Math.atan(h/4.5))}
base()
function hedge(x,z,X,Z){let d=Math.hypot(X-x,Z-z),a=-Math.atan2(Z-z,X-x);base((x+X)/2,(z+Z)/2,a);block(d,.56);put('#476725',0,1,0,d+.18,2,.74);put('#78933f',0,2,0,d+.18,.24,.76)}
for(let j=0;j<4;j++){let prev
for(let i=0;i<=120;i++){let a=i*pi/60,l=4+j*3.7+1.45*Math.sin(5*a)+.62*Math.cos(9*a)
let x=45+l*Math.cos(a),z=66+l*Math.sin(a)
if(prev&&((i+18*j)%40)>7)hedge(...prev,x,z)
prev=[x,z]}}
base();put('#398887',45,.08,66,3,.14,3,round)
// Landscaping follows the edges of the pedestrian routes.
base()

function lawn(pts){
if(pts.every(([x,z])=>x< -12&&z< -15))return
let path=new T.Shape(pts.map(([x,z])=>new T.Vector2(x,-z)))
let mesh=new T.Mesh(new T.ShapeGeometry(path),new T.MeshStandardMaterial({color:'#899450',roughness:1}));mesh.rotation.x=-Math.PI/2;mesh.position.y=.006;mesh.receiveShadow=true;scene.add(mesh)
let lo=Math.min(...pts.map(p=>p[0])),hi=Math.max(...pts.map(p=>p[0])),bottom=Math.min(...pts.map(p=>p[1])),end=Math.max(...pts.map(p=>p[1]))
for(let i=0;i<(hi-lo)*(end-bottom)/28;i++){
let x=lo+r()*(hi-lo),z=bottom+r()*(end-bottom),inside=false
pts.forEach(([a,b],j)=>{let [c,d]=pts[(j+1)%pts.length];if((b>z)!=(d>z)&&x<(c-a)*(z-b)/(d-b)+a)inside=!inside})
if(!inside)continue
if(i%5===0)palm(x,z,6+r()*6)
else{let h=.8+r()*2;if(!allowed(x,z,2.5))continue;put(i%2?'#657e39':'#395b30',x,h*.43,z,h*1.47,h,h*1.25,ball);put('#c0a35a',x+.7,.44,z+.51,.72,1.07,.72,ball)}
}}
for(let p of [
[[-104,-71],[-24,-79],[-17,-70],[-67,-67],[-104,-55]],
[[-14,-79],[74,-85],[69,-70],[51,-60],[12,-64],[-4,-45]],
[[-30,-43],[-11,-65],[7,-37],[-7,-31],[-29,-9]],
[[-32,-14],[-39,12],[-66,13],[-57,4]],
[[-79,-32],[-53,-37],[-67,-23],[-64,-4],[-75,-17]],
[[-41,24],[-28,17],[2,33],[9,45],[-19,43]],
[[12,-30],[47,-35],[52,-15],[31,-3]],
[[67,-23],[89,-26],[119,-20],[137,-29],[133,-12],[84,-12]],
[[70,-83],[130,-83],[135,-72],[91,-60]],
[[72,-61],[112,-68],[124,-53],[106,-41],[80,-40]],
[[51,3],[79,2],[98,13],[79,50],[65,44],[38,31]],
[[6,39],[36,28],[21,65],[7,55]],
[[130,15],[149,21],[133,54],[129,85],[116,105],[126,70]],
[[-109,29],[-74,24],[-100,39],[-109,51]],
[[-161,61],[-113,58],[-126,72],[-151,76],[-175,116]],
[[-156,102],[-116,105],[-111,122],[-170,121]],
[[-68,62],[-42,74],[-26,94],[-51,114],[-52,80]],
[[5,119],[39,120],[90,118],[121,97],[118,122],[5,122]]
])lawn(p)
for(let s of [-1,1])for(let j=0;j<8;j++){
let x=154+j*5.1,z=-14-j*8.4
if(Math.abs(x+s*7-165)>5)palm(x+s*7,z+s*4,9);if(Math.abs(x+s*5-165)>5)lamp(x+s*5,z+s*3)}
for(let k=0;k<14;k++){let a=k/14*pi*2;let x=33*Math.sin(a),z=33*Math.cos(a)
if(k%3!==0){palm(x,z,8+r()*3);if(allowed(x,z,2.5))put('#4b6436',x,1,z,4,2.1,4,ball)}
lamp(x*.89,z*.89)}
for(let [x,z] of [[-86,-47],[-88,-19],[-68,-49],[6,90],[33,105],[67,100],[92,85],[110,57]]){
base(x,z);if(!allowed(0,0,2.5))continue;put('stone',0,.39,0,2.3,.78,3.5)
put('#72924a',0,1,0,2.1,.74,3.3,ball);put(wood,0,2.2,0,.23,3.3,.23,round)
for(let j=0;j<7;j++)put(j%2?'#759248':'#51652b',r()*1.8-.9,3.55+r(),r()*2-1,2,1.8,2,ball)}
base()


const segs=[[-158,-7],[-160,-59],[134,-132],[151,-103],[151,-12],[151,2],[151,100],[125,133.5],[-175,133.5],[-154,30],[-157,7]]
const wallSegs=[[0,1],[1,2],[2,3],[3,4],[5,6],[6,7],[7,8],[8,9],[9,10]].map(([a,b])=>[...segs[a],...segs[b]])
function segDist(px,pz,x1,z1,x2,z2){
 let dx=x2-x1,dz=z2-z1,t=Math.max(0,Math.min(1,((px-x1)*dx+(pz-z1)*dz)/(dx*dx+dz*dz||1)))
 return Math.hypot(px-x1-t*dx,pz-z1-t*dz)
}
function canPlant(x,z,rad){
 if(!allowed(x,z,rad))return false
 if(x>147||z>130.5)return false
 for(let s of wallSegs)if(segDist(x,z,...s)<2.2)return false
 for(let e of entries){
  let dx=x-e.x,dz=z-e.z,c=Math.cos(e.a),sn=Math.sin(e.a),lx=dx*c-dz*sn,lz=dx*sn+dz*c
  if(Math.abs(lx)<e.w/2+rad*.5+1.6&&Math.abs(lz)<e.d/2+rad*.5+1.6)return false
  if(Math.hypot(x-e.outX,z-e.outZ)<7.5||Math.hypot(x-e.sx,z-e.sz)<5.5)return false
 }
 if(x>-128&&x<-68&&z>75&&z<107)return false
 if(x>-90&&x<-64&&z>58&&z<84)return false
 if(x>-154&&x<-108&&z>-48&&z<53)return false
 if(Math.hypot((x+86)/24,(z-40)/14)<1)return false
 if(Math.hypot(x-45,z-66)<21.5)return false
 if(x>134&&z>-28&&z<18)return false
 if(x>18&&x<165&&z>-15&&z<6)return false
 if(x>-164&&x<-108&&z>-11&&z<34)return false
 if(x>-115&&x<-70&&z>12&&z<28)return false
 for(let [px,pz] of [[-32,0],[20,25],[20,65],[60,66],[98,-36]])if(Math.hypot(x-px,z-pz)<8.5)return false
 return true
}
function bustan(pts,density=22){
 if(pts.every(([vx,vz])=>allowed(vx,vz,.2))){
  let path=new T.Shape(pts.map(([x,z])=>new T.Vector2(x,-z)))
  let mesh=new T.Mesh(new T.ShapeGeometry(path),new T.MeshStandardMaterial({color:'#86934d',roughness:1}))
  mesh.rotation.x=-Math.PI/2;mesh.position.y=.0055;mesh.receiveShadow=true;scene.add(mesh)
 }
 let lo=Math.min(...pts.map(p=>p[0])),hi=Math.max(...pts.map(p=>p[0])),bottom=Math.min(...pts.map(p=>p[1])),end=Math.max(...pts.map(p=>p[1]))
 for(let i=0;i<(hi-lo)*(end-bottom)/density;i++){
  let x=lo+r()*(hi-lo),z=bottom+r()*(end-bottom),inside=false
  pts.forEach(([a,b],j)=>{let [c,d]=pts[(j+1)%pts.length];if((b>z)!=(d>z)&&x<(c-a)*(z-b)/(d-b)+a)inside=!inside})
  if(!inside)continue
  if(i%3===0){if(canPlant(x,z,5.4))palm(x,z,6.8+r()*5.4)}
  else{let h=.75+r()*1.95;if(!canPlant(x,z,2.5))continue;put(['#506723','#657e39','#395b30','#889442'][i%4],x,h*.42,z,h*1.45,h,h*1.28,ball);if(i%4===1)put('#c0a35a',x+.65,.4,z+.45,.68,.95,.68,ball)}
  if(i%29===14&&canPlant(x,z,3.2))lamp(x,z)
 }
}
base()
for(let [pts,den] of [
 [[[-154,-54],[-108,-67],[-56,-80],[-56,-68],[-106,-56],[-148,-46]],20],
 [[[-52,-81],[36,-103],[34,-78],[-50,-70]],18],
 [[[40,-104],[131,-126],[145,-101],[145,-56],[120,-62],[74,-83],[38,-80]],17],
 [[[54,-46],[132,-49],[132,-26],[54,-31]],20],
 [[[123,19],[145,19],[145,68],[131,68],[121,38]],19],
 [[[96,96],[132,74],[145,98],[122,128],[74,128],[85,112]],18],
 [[[-56,113],[-8,109],[14,121],[72,123],[72,129],[-58,129]],18],
 [[[-168,116],[-112,116],[-108,123],[-62,123],[-62,129],[-170,129]],18],
 [[[-150,54],[-93,54],[-93,70],[-146,74]],18],
 [[[-51,76],[-21,70],[-13,97],[-49,105]],19],
 [[[-36,42],[-10,48],[-14,66],[-34,62]],20],
 [[[-108,-26],[-93,-26],[-93,9],[-108,9]],20],
 [[[12,72],[36,84],[18,96],[-4,83]],20]
])bustan(pts,den)

return entries
}
