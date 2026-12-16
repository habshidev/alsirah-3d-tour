import {fitOut} from './open-units'
import {site} from './site'
import {architecture} from './architecture'
import * as T from 'three'
import {UNITS,catById} from './allocation'
export function build(scene){
let seed=48,r=()=>((seed=seed*16807%2147483647)/2147483647),pi=Math.PI
let groups=new Map(),materials={},blocks=[],shops=[],signs=[]
function paint(kind,c,repeat){
 let el=document.createElement('canvas');el.width=el.height=512;let g=el.getContext('2d');g.fillStyle=c;g.fillRect(0,0,512,512)
 for(let i=0;i<40000;i++){g.fillStyle=r()>.5?'#ffffff22':'#24190618';g.fillRect(r()*512,r()*512,2,2)}
 if(kind!='grass')for(let j=0;j<16;j++)for(let i=-1;i<9;i++){let x=64*i+j%2*32;g.fillStyle='rgba(68,40,16,'+r()*.105+')';g.fillRect(x,j*32,64,32);g.strokeStyle='#59432645';g.strokeRect(x,j*32,64,32)}
 let t=new T.CanvasTexture(el);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.setScalar(repeat);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;materials[kind]=new T.MeshStandardMaterial({map:t})
}
paint('stone','#e7c799',1);paint('floor','#ddcbb3',237);paint('grass','#94a460',3);paint('tile','#b9754d',1)
let win=document.createElement('canvas');win.width=1024;win.height=512
let g=win.getContext('2d'),grad=g.createLinearGradient(0,0,0,512)
grad.addColorStop(0,'#233936');grad.addColorStop(.55,'#89603b');grad.addColorStop(1,'#32261e');g.fillStyle=grad;g.fillRect(0,0,1024,512)
for(let j=0;j<4;j++)for(let x of [0,660]){
let y=190+j*65;g.fillStyle='#412c1e';g.fillRect(x,y,364,9)
g.fillStyle='#edac61';g.fillRect(x,y+9,364,3)
for(let i=0;i<14;i++){g.fillStyle=['#e8c28b','#ad693d','#593e28','#f6d998'][Math.floor(r()*4)];let h=15+r()*30;g.fillRect(x+28*i,y-h,16,h)}}
for(let x=60;x<1024;x+=180){let a=g.createRadialGradient(x,113,4,x,113,103);a.addColorStop(0,'#ffe2a3');a.addColorStop(1,'#ffc56900');g.fillStyle=a;g.fillRect(x-110,0,220,240)}
g.fillStyle='#372c24';g.fillRect(0,385,1024,127);g.fillStyle='#e3b36b';g.fillRect(0,385,1024,6)
for(let x=0;x<1024;x+=14){g.fillStyle='#98623d';g.fillRect(x,395,5,117)}
g.fillStyle='#27494d66';g.fillRect(0,0,1024,512)
for(let j=0;j<8;j++){g.fillStyle='#c9edff12';g.beginPath();let x=r()*1300;g.moveTo(x,0);g.lineTo(x+60,0);g.lineTo(x-200,512);g.lineTo(x-260,512);g.fill()}
let pane=new T.CanvasTexture(win);pane.colorSpace=T.SRGBColorSpace;materials.window=new T.MeshBasicMaterial({map:pane,toneMapped:false})
materials.glass=new T.MeshStandardMaterial({color:0x486362,roughness:.17,metalness:.23,emissive:0x312719})
materials.light=new T.MeshBasicMaterial({color:0xffdf98})
let cube=new T.BoxGeometry(),round=new T.CylinderGeometry(.5,.5,1,16),ball=new T.IcosahedronGeometry(.5,1),cap=new T.ConeGeometry(.5,1,8),arc=new T.TorusGeometry(1,.12,6,24,pi)
let obj=new T.Object3D(),X=0,Z=0,A=0
function base(x=0,z=0,a=0){X=x;Z=z;A=a}
function point(x,z){return [X+x*Math.cos(A)+z*Math.sin(A),Z+z*Math.cos(A)-x*Math.sin(A)]}
function put(m,x,y,z,w,h,d,geo=cube,a=0,b=0,roll=0){
 let k=geo.id+m;if(!groups.has(k))groups.set(k,{geo,mat:materials[m]??=new T.MeshStandardMaterial({color:m}),arr:[]})
 let [u,v]=point(x,z);obj.position.set(u,y,v);obj.rotation.set(b,A+a,roll,'YXZ');obj.scale.set(w,h,d);obj.updateMatrix();groups.get(k).arr.push(obj.matrix.clone())
}
function block(w,d){blocks.push({X,Z,A,w:w/2+.35,d:d/2+.35})}
let wood='#68442f',iv='#ffebc9',iron='#28443e',green='#587535'

let leaf=new T.BufferGeometry(),vertices=[]
for(let i=0;i<10;i++){
let a=i/10,b=a+.113
for(let s of [-1,1]){let w=s*(.03+.145*Math.sin(a*pi))
vertices.push(0,0,a,w,-.04,b+.12,0,.02,b,0,0,a,w,-.04,b+.12,w,-.04,b+.11)}}
leaf.setAttribute('position',new T.Float32BufferAttribute(vertices,3));leaf.computeVertexNormals()
for(let c of ['#345626','#647e34','#85953f']){materials[c]=new T.MeshStandardMaterial({color:c,side:T.DoubleSide});materials[c].userData.wind=true}
function allowed(x,z,radius){
 let [a,b]=point(x,z)
 for(let u of shops){
  let c=Math.cos(u.a),sn=Math.sin(u.a),q=(a-u.x)*c-(b-u.z)*sn,t=(a-u.x)*sn+(b-u.z)*c
  let margin=radius+(u.id[0]==='S'?3:1)
  if(Math.abs(q)<u.layout.h+margin&&t<8.5+margin&&t>-(u.layout.extra||u.layout.shared?u.layout.rear:4)-margin)return false
 }
 return true
}
function palm(x,z,h=7){
if(!allowed(x,z,5)){for(let j=0;j<16;j++)r();return}
put(wood,x,h/2,z,.43,h,.43,round)
for(let j=0;j<9;j++)put('#87603c',x,h-j*.23,z,.58,.17,.56,round)
for(let j=0;j<16;j++){let a=j*2.4,l=2.6+r()*1.5,b=(j%5)*.34-.46
put(['#345626','#647e34','#85953f'][j%3],x,h,z,l,l,l,leaf,a,-b)}
}
function lamp(x,z){put(iron,x,1.55,z,.1,3.1,.1,round);put('light',x,3.2,z,.4,.65,.4,round);put(iron,x,3.65,z,.65,.35,.65,cap)}
function table(x,z,y=0){put(iv,x,y+2.6,z,3.1,.72,3.1,cap);put(wood,x,y+1.25,z,.09,2.5,.09);put(wood,x,y+.8,z,1.3,.12,1.3,round);for(let a of [-1,1])put('#be8558',x+a,y+.28,z,.49,.56,.49,round)}
function sign(u,c){
 let el=document.createElement('canvas');el.width=768;el.height=116;let t=new T.CanvasTexture(el);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8
 let mesh=new T.Mesh(new T.PlaneGeometry(4.25,.57),new T.MeshBasicMaterial({map:t,toneMapped:false}));let [x,z]=point(0,u.num%3?5.99:5.09);mesh.position.set(x,4.17,z);mesh.rotation.y=A;scene.add(mesh);signs.push({u,el,t,c,mesh})
}
const {front,sail,mosque}=architecture({put,base,block,materials,round,ball,arc,wood,iron,cap,cube,palm,r,scene})
function shop(u,x,z,a,w){
 base(x,z,a);let h=u.first?8:4.55,c=({'J-Z1':'#865635','J-Z2':'#28615c','S-Z1':'#723e34','S-Z2':'#466539'})[u.zone]
 const shop={...u,x,z,a,width:w,front:point(0,7.2)}
 shops.push(shop)
 fitOut(shop,put,cube)
 front(u,w,h)
 sign(u,'#483122')
}

let entries=site({allowed,base,put,block,point,shop,palm,lamp,table,round,ball,cap,arc,cube,r,materials,scene,sail})
mosque();base()
for(let {geo,mat,arr} of groups.values()){let mesh=new T.InstancedMesh(geo,mat,arr.length);arr.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.userData.original=arr;mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh)}
return {shops,signs,blocks,materials,entries,update(s,top,cats){for(let {mesh,u,t,el,c} of signs){mesh.visible=!top;let a=s.assignments[u.id],str=(a.brand?a.brand+' · ':'')+(cats?.[a.category]||catById[a.category].name)
if(el.title===str)continue;el.title=str;let g=el.getContext('2d');g.fillStyle=c;g.fillRect(0,0,768,116);g.fillStyle='#ffe5ac';g.textAlign='center';g.font='bold 60px V,Arial';g.direction=/[\u0600-\u06FF]/.test(str)?'rtl':'ltr';g.fillText(str,464,80,580);g.direction='ltr';g.fillText('R'+u.id.slice(1),86,79,145);t.needsUpdate=true}}}
}