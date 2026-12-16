import {getLang,t,STRINGS} from './i18n'
import {streets} from './streets'
import {district} from './district'
import {navigation} from './navigation'
import {unitView} from './units-view'
import {life} from './life'
import {audio} from './audio'
import {lighting} from './lighting'
import * as T from 'three'
import {build} from './scene'
export function init($,goto){
const canvas=$('canvas'),renderer=new T.WebGLRenderer({canvas,antialias:true}),scene=new T.Scene(),cam=new T.PerspectiveCamera(48,1,.12,1100)
renderer.setPixelRatio(Math.min(devicePixelRatio,1.3));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12
scene.background=new T.Color('#efdcc0');scene.fog=new T.FogExp2('#f2dfc5',.00145)
let sky=new T.Mesh(new T.SphereGeometry(850,32,20),new T.ShaderMaterial({side:T.BackSide,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec3 p;void main(){gl_FragColor=vec4(mix(vec3(1.,.89,.73),vec3(.33,.67,.87),smoothstep(-.03,.6,normalize(p).y)),1.);}'}));scene.add(sky)
let sun=new T.DirectionalLight(0xffd8a2,3.1);sun.position.set(-186,212,122);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-255,right:255,top:255,bottom:-255,near:1,far:680});sun.shadow.mapSize.set(innerWidth<700?1024:2048,innerWidth<700?1024:2048);sun.shadow.normalBias=.075;scene.add(sun,new T.HemisphereLight(0xfffaff,0xffdbb1,1.65))
let drone=false,alt=55,vy=0,jump=0,wasTop=false;let model=build(scene),top=true,x=0,z=0,yaw=0,pitch=0,scale=1,dist=0,s,dirty=true,keys={},pts=new Map(),last='',active=true
let icons=['M3 9h18L18 3H6L3 9ZM5 10v10h14V10M10 20v-6h4v6','M5 3v8q3 4 6 0V3M8 3v18M18 21V3q-6 8 0 11','M3 21V9L12 3l9 6v12H3Zm6 0v-8h6v8','M3 21V4h18v17h-5V12a4 4 0 0 0-8 0v9Z','M3 21V3h18v18H9V9h6v6','M12 3v18M3 12h18M5 5l14 14M5 19 19 5','M8 21V3h5a5 5 0 0 1 0 10H8']
icons.push('M2 21V7l2-4 2 4v14h12V7l2-4 2 4v14M6 14h12Q19 10 12 6Q5 10 6 14M12 6V2M10 21v-4h4v4')

let places=[['بوابة الهجرة',150,-5,3,164,-5,Math.PI/2],['سوق الجوار',50,106,0],['سوق الصحبة',-91,-47,1],['المحيا',0,0,2],['بيت البشارة',32,-51,2],['معرض الديوروما',-53,-19,2],['منطقة المتاهة',45,66,4,45,46,Math.PI],['أول النور',-84,40,5,-85,52,0],['المواقف',-133,0,6,-125,18,0],['مسجد قباء',230,-84,7,178,-84,-Math.PI/2],['مضياف',-106,88,2],['درب السنة',182,-167,3,182,-143,0],['المسجد النبوي',182,-882,7,182,-840,0]]
const tr=(k,l=getLang())=>t(k,l)
const roomName=e=>STRINGS[getLang()]?.places?.[e.id]??places[e.id][0]
for(let e of model.entries)if(places[e.id].length===4)places[e.id].push(e.sx,e.sz,e.a)
let market=[null,model.shops.find(a=>a.id==='J08'),model.shops.find(a=>a.id==='S11')]
for(let n of [1,2])places[n].push(...market[n].front,market[n].a)
let fog=lighting({$,sky,sun,renderer,scene,model,canvas,refresh:()=>{dirty=true}})
for(let [n,p] of places.entries())if(n===0||(n>2&&n!==8))$('#places').add(new Option(p[0],n))
$('#places').onchange=e=>{if(e.target.selectedIndex)goto(2,+e.target.value);e.target.selectedIndex=0}
const shopMap=new Map(model.shops.map(u=>[u.id,u]))
for(let u of [...model.shops].sort((a,b)=>a.num-b.num)){
 $(u.id[0]==='S'?'#sohbahUnits':'#jiwarUnits').add(new Option('R'+u.id.slice(1)+' · '+Math.round(u.total)+tr('sqm'),u.id))
}
for(let sel of ['#sohbahUnits','#jiwarUnits'])$(sel).onchange=e=>{let id=e.target.value;if(id){goto(2,id);e.target.selectedIndex=0}}

const wind={value:0}
let staticMeshes=[],cache=''
scene.traverse(m=>{
let mat=m.material;if(!mat)return
if(mat.userData.wind||mat.userData.cloth||mat.color?.getHex()===0x337878||mat.color?.getHex()===0x398887){
let offset=mat.userData.wind?'transformed.y+=0.064*position.z*position.z*sin(1.6*wind+instanceMatrix[3].x+instanceMatrix[3].z);':mat.userData.cloth?'transformed.z+=.14*sin(position.y*1.21+wind*2.)*cos(position.x*.37);':'transformed.y+=.045*sin(position.x*22.+wind*2.2+position.z*12.);'
mat.customProgramCacheKey=()=>offset
mat.onBeforeCompile=shader=>{shader.uniforms.wind=wind;shader.vertexShader='uniform float wind;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+offset)}}
if(m.userData.original){m.frustumCulled=false;staticMeshes.push(m)}
})
function optimize(){
let full=top||drone||renderer.shadowMap.needsUpdate,quality=+canvas.dataset.quality
let state=full?'all':[Math.round(x/4),Math.round(z/4),Math.round(yaw*4),quality].join(':')
if(state===cache)return;cache=state
for(let m of staticMeshes){
let i=0
for(let a of m.userData.original){
let e=a.elements,dx=e[12]-x,dz=e[14]-z,d2=dx*dx+dz*dz
if(!full&&m.userData.original.length>4&&d2>225){
if(d2>[8000,16500,28000,82000][quality]||dx*Math.sin(yaw)+dz*Math.cos(yaw)>Math.sqrt(d2)*.42)continue}
m.setMatrixAt(i++,a)}
m.count=i;m.instanceMatrix.needsUpdate=true}
}
let visit=null
const city=district(scene),streetTick=streets(scene,model)
fog.apply()
const strip=$('#bearing div'),pin=$('#gardenPin'),bearingTicks=[]
for(let i=-12;i<=48;i++){
 let tick=document.createElement('i')
 if(i%9===0)bearingTicks.push([tick,(i/9+4)%4])
 tick.textContent=i%9===0?STRINGS.ar.compass[(i/9+4)%4]:''
 tick.style.left=(i*15+75)+'px';strip.append(tick)
}
const nav=navigation({model,scene})
const unit=unitView({$,model,scene,nav,relocate,canvas,change:()=>{if(!active||top||drone)goto(2)},tr:k=>tr(k)})
const people=life({scene,model,nav,$,tr:k=>tr(k)}),sound=audio($,k=>tr(k))
let far=false
const tags=places.map((p,i)=>{let span=document.createElement('span');if(![9,11,12].includes(i))span.className='inner';span.textContent=p[0];$('#labels').append(span);return span})
$('#settings').onclick=()=>{$('#tools').hidden=!$('#tools').hidden}
canvas.addEventListener('pointerdown',()=>$('#tools').hidden=true)
function tagFrame(){
$('#bearing').hidden=top||!!unit.active
strip.style.transform='translateX('+(-((360-yaw*180/Math.PI%360)%360)*1.5)+'px)'
let on=drone&&$('#names').checked
$('#labels').hidden=!on
if(!on)return
let W=canvas.clientWidth,H=canvas.clientHeight,items=[]
let range=Math.hypot(x+15,z,alt);far=far?range>280:range>310;$('#labels').classList.toggle('far',far)
let mark=new T.Vector3(-15,18,0).project(cam),mx=W*(mark.x+1)/2,my=H*(1-mark.y)/2
pin.hidden=Math.abs(mark.z)>1||mx<0||mx>W||my<0||my>H
if(!pin.hidden){mx=T.MathUtils.clamp(mx,80,W-80);my=T.MathUtils.clamp(my,80,H-90);pin.style.left=mx+'px';pin.style.top=my+'px';if(far)items.push([mx,my],[mx,my-27])}
places.forEach((p,i)=>{
if(far&&![9,11,12].includes(i))return
let q=new T.Vector3(p[1],i===9?24:i===3?15:9,i===11&&far?-490:p[2]).project(cam),a=tags[i],cx=W*(q.x+1)/2,cy=H*(1-q.y)/2,ww=i===3?155:124
a.hidden=true
if(q.z>1||q.z< -1||cx<ww/2||cx>W-ww/2||cy<37||cy>H-75||(cy<145&&(document.documentElement.dir==='ltr'?cx<430:cx>W-430)))return
for(let offset of [0,-34,34,-68]){
let py=cy+offset
if(py<35||py>H-65||items.some(([u,v])=>Math.abs(u-cx)<ww&&Math.abs(v-py)<33))continue
a.style.left=cx+'px';a.style.top=py+'px';a.hidden=false;items.push([cx,py]);break}
})}

function relocate(X,Z,A){x=X;z=Z;yaw=A;pitch=.03;scale=1;last='!';dirty=true;canvas.focus()}
function showRoom(){
let closest=null,min=16,inside=false
for(let e of model.entries){
let dx=x-e.x,dz=z-e.z,c=Math.cos(e.a),s=Math.sin(e.a)
if(Math.abs(dx*c-dz*s)<e.w/2&&Math.abs(dx*s+dz*c)<e.d/2){inside=true;closest=e;break}
let d=Math.hypot(x-e.outX,z-e.outZ)
if(d<min){min=d;closest=e}}
if(drone||!closest){if(visit){visit=null;last='!';$('#near').textContent=''}return false}
let k=closest.x+'-'+inside
if(visit!==k){visit=k;let e=closest
$('#near').textContent=roomName(e)+(inside?tr('nearApprox'):'')
btn('#near',inside?tr('exitRoom'):tr('enterRoom'),()=>{let v=e.d/2-2.4
if(inside)relocate(e.outX,e.outZ,e.a+Math.PI)
else relocate(e.x+v*Math.sin(e.a),e.z+v*Math.cos(e.a),e.a)})}
return true}

function btn(parent,name,fn,html=name){let b=document.createElement('button');b.title=name;b.setAttribute('aria-label',name);b.innerHTML=html;b.onclick=fn;$(parent).append(b);return b}
const pinBtns=[]
places.forEach(([name,x,z,i],n)=>{let b=btn('#pins',name,()=>goto(2,n),'<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linejoin="round"><path d="'+icons[i]+'"/></svg>');if(n===1||n===2)b.className='market';if(n===9)b.classList.add('quba');pinBtns.push(b)})
$('#modeMap').onclick=()=>goto(0)
$('#modeWalk').onclick=()=>{if(unit.active){goto(2,0);return}if(drone&&free(x,z)){drone=false;pitch=.08;alt=1.72;updateMode()}else if(top||drone)goto(2,0)}
$('#modeDrone').onclick=()=>{if(drone)return;if(unit.active)unit.destroy();wasTop=top;if(top){goto(2,0);x=-115;z=201;yaw=-.6}drone=true;alt=wasTop?149:38;pitch=-.61;scale=1;jump=vy=0;updateMode()}
let controls=document.createElement('div');controls.id='flight';$('#world').append(controls)
function lift(delta){alt=T.MathUtils.clamp(alt+delta,15,300);dirty=true;canvas.focus()}
const ascBtn=btn('#flight',tr('ascend'),()=>lift(18),'↑'),descBtn=btn('#flight',tr('descend'),()=>lift(-18),'↓')
function hop(){if(!drone&&!top&&!unit.active&&jump===0&&!vy){vy=6.4;dirty=true;canvas.focus()}}
let leap=btn('#world',tr('jump'),hop);leap.id='leap'
function syncLang(lang=getLang()){
 let dict=STRINGS[lang]||STRINGS.ar,pNames=dict.places
 Array.from($('#places').options).slice(1).forEach(opt=>{opt.textContent=pNames[+opt.value]})
 for(let sel of ['#sohbahUnits','#jiwarUnits'])Array.from($(sel).options).slice(1).forEach(opt=>{
  opt.textContent='R'+opt.value.slice(1)+' · '+Math.round(shopMap.get(opt.value).total)+tr('sqm',lang)
 })
 for(let [el,idx] of bearingTicks)el.textContent=dict.compass[idx]
 pNames.forEach((name,i)=>{pinBtns[i].title=name;pinBtns[i].setAttribute('aria-label',name);tags[i].textContent=name})
 ascBtn.title=tr('ascend',lang);ascBtn.setAttribute('aria-label',tr('ascend',lang))
 descBtn.title=tr('descend',lang);descBtn.setAttribute('aria-label',tr('descend',lang))
 leap.textContent=leap.title=tr('jump',lang);leap.setAttribute('aria-label',tr('jump',lang))
 streetTick.setLang(dict.signs3d,lang==='en'?'ltr':'rtl')
 if(s)model.update(s,top,dict.categories)
 unit.refreshLang();people.refresh();sound.refresh()
 visit=null;$('#near').textContent='';if(!top&&!drone&&!unit.active&&$('#unitCard').hidden)showRoom()
 dirty=true
}
function updateMode(){
$('#modeMap').classList.toggle('on',top)
$('#modeDrone').classList.toggle('on',!top&&drone)
$('#modeWalk').classList.toggle('on',!top&&!drone)
controls.hidden=!drone;leap.hidden=drone||top
visit=null;$('#near').textContent='';last='!';canvas.focus();dirty=true
}
function travel(n){
 goto(2,0);relocate(182,n,0);pitch=.08;updateMode()
}
function resize(){let w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);cam.aspect=w/h;dist=Math.max(187,258/cam.aspect)/Math.tan(24*Math.PI/180);dirty=true}
new ResizeObserver(resize).observe(canvas)
function show(view,data,n){
unit.destroy();sound.mute();active=view===0||view===2;if(!active){clear();return}drone=false;jump=vy=0;alt=1.72;clear();top=view===0;s=data;scale=1;pitch=.135;last='';$('#near').innerHTML='';$('#world').classList.toggle('walk',!top);$('#pins').hidden=!top
if(top){x=47;z=-4;}else if(typeof n==='string'){let u=model.shops.find(u=>u.id===n);[x,z]=u.front;yaw=u.a;pitch=.06}
else{let p=places[n||0];[x,z,yaw]=p.slice(4);if(n===1||n===2){yaw=market[n].a+(n===1?-1.2:1.21);pitch=.055}if(n===9)pitch=.37;if(n>=11)pitch=.07;if(n===3)pitch=.24;}
updateMode();model.update(s,top,STRINGS[getLang()].categories);scene.fog=top?null:new T.FogExp2('#f2dfc5',.00145);resize();canvas.focus();dirty=true
}
function zoom(k){scale=T.MathUtils.clamp(scale*k,top?.28:.72,top?6:2.7);dirty=true;canvas.focus()}
document.querySelectorAll('[data-z]').forEach(b=>b.onclick=()=>zoom(+b.dataset.z));$('#reset').onclick=()=>{scale=1;if(top){x=47;z=-4;}else pitch=0;dirty=true;canvas.focus()}
canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.0015))}
canvas.onpointerdown=e=>{canvas.focus();canvas.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY])}
let gap=()=>{let [a,b]=pts.values();return Math.hypot(a[0]-b[0],a[1]-b[1])||1}
canvas.onpointermove=e=>{let p=pts.get(e.pointerId);if(!p)return;let d=pts.size===2?gap():0,dx=e.clientX-p[0],dy=e.clientY-p[1];pts.set(e.pointerId,[e.clientX,e.clientY])
if(d)zoom(gap()/d);else if(top){let k=dist*.89/scale/canvas.clientHeight;x=T.MathUtils.clamp(x-dx*k,-340,340);z=T.MathUtils.clamp(z-dy*k,-900,340)}else{yaw-=dx*.004/scale;pitch=T.MathUtils.clamp(pitch-dy*.004/scale,-1.25,1.25)}dirty=true}
canvas.onlostpointercapture=e=>pts.delete(e.pointerId)
document.querySelectorAll('#pad [data-k]').forEach(b=>{
 b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);keys[b.dataset.k]=1;b.classList.add('on');dirty=true}
 let up=()=>{delete keys[b.dataset.k];b.classList.remove('on')}
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=up
})
function clear(){keys={};pts.clear();document.querySelectorAll('#pad .on').forEach(b=>b.classList.remove('on'))}
window.addEventListener('blur',clear);canvas.onblur=()=>keys={}
window.onkeydown=e=>{if(!$('#home').hidden||$('#unitPlan').open)return;if(active&&!top&&!$('dialog').open&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)&&/^(ShiftLeft|ShiftRight|ControlLeft|ControlRight|Space|Key[WASDEQ]|Arrow(Up|Down|Left|Right))$/.test(e.code)){e.preventDefault();if(e.code==="Space"&&!e.repeat)hop();keys[e.code]=1}}
window.onkeyup=e=>delete keys[e.code]
function free(X,Z,move=false){if(drone||top)return outside(X,Z);return unit.move(X,Z,x,z,move,outside)} function outside(x,z){return city.free(x,z)&&!model.blocks.some(b=>{let dx=x-b.X,dz=z-b.Z,c=Math.cos(b.A),s=Math.sin(b.A);return Math.abs(dx*c-dz*s)<b.w&&Math.abs(dx*s+dz*c)<b.d})}
let time=0,lastTick=0
function frame(t){if(/[?&]qa\b/.test(location.search))window.alsirahQA={
 place(X,Z,A,P=.06,H=0){if(top)goto(2,0);unit.destroy();drone=!!H;alt=H||1.72;jump=vy=0;relocate(X,Z,A);pitch=P;updateMode()},
 unit(id){unit.open(model.shops.find(u=>u.id===id))},
 front(id){goto(2,id)},
 info:()=>({...renderer.info.render}),
 state:()=>({x,z,alt,drone,far,yaw})}
requestAnimationFrame(frame);let dt=Math.min(.08,(t-time)/1000);time=t;if(!active||!$('#home').hidden||document.hidden||$('#unitPlan').open||$('dialog').open){sound.mute();return}
if(!dirty&&t-lastTick<(top?110:1000/[20,28,35,50][$('#quality').selectedIndex]))return
dt=Math.min(.1,(t-lastTick)/1000);lastTick=t
unit.tick(x,z);dirty=true
if(!top){
if(!drone&&(vy||jump)){vy-=15*dt;jump=Math.max(0,jump+vy*dt);if(!jump)vy=0;dirty=true}
let up=keys.Space||keys.KeyE||0,desc=keys.KeyQ||keys.ControlLeft||keys.ControlRight||0
if(drone&&(up||desc)){alt=T.MathUtils.clamp(alt+dt*(keys.ShiftLeft||keys.ShiftRight?92:56)*(up-desc),15,300);dirty=true}
let down=(a,b)=>keys[a]||keys[b]||0,f=down('KeyW','ArrowUp')-down('KeyS','ArrowDown'),l=down('KeyD','ArrowRight')-down('KeyA','ArrowLeft')
if(f||l){let fast=keys.ShiftLeft||keys.ShiftRight,droneSpeed=(fast?195:98)*(1+Math.max(0,alt-60)*.0025),k=dt*(drone?droneSpeed:unit.active?(fast?4.4:2.55):(fast?12:6))/Math.max(1,Math.hypot(f,l)),dx=k*(l*Math.cos(yaw)-f*Math.sin(yaw)),dz=k*(-l*Math.sin(yaw)-f*Math.cos(yaw));if(drone){x=T.MathUtils.clamp(x+dx,-340,340);z=T.MathUtils.clamp(z+dz,-963,340)}else{
 let steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.045))
 for(let i=0;i<steps;i++){let a=dx/steps,b=dz/steps
 if(free(x+a,z+b,true)){x+=a;z+=b;continue}
 let rot=unit.angle(x,z),c=Math.cos(rot),sn=Math.sin(rot),u=a*c-b*sn,v=a*sn+b*c
 for(let [i,j] of [[u*c,-u*sn],[v*sn,v*c]])if(i*i+j*j>1e-10&&free(x+i,z+j,true)){x+=i;z+=j}}
 }dirty=true}}
if(!dirty)return;dirty=false;cam.near=top?8:drone?.45:.065;cam.fov=top?48:69/Math.sqrt(scale);cam.far=top?Math.max(1100,dist/scale+700):1100;cam.updateProjectionMatrix()
if(top){cam.position.set(x,dist/scale,z+.001);cam.lookAt(x,0,z);cam.updateMatrixWorld()
places.forEach((p,i)=>{let q=new T.Vector3(p[1],0,p[2]).project(cam),b=$('#pins').children[i];b.style.left=50*(1+q.x)+'%';b.style.top=50*(1-q.y)+'%'})}
else{let offset=drone?2*(1-1/scale):0,cx=x-Math.sin(yaw)*offset,cz=z-Math.cos(yaw)*offset
if(!free(cx,cz)){cx=x;cz=z}
if(unit.active){jump=0;vy=0}
cam.position.set(cx,drone?alt:1.72+jump+unit.level(x,z),cz);cam.rotation.set(pitch,yaw,0,'YXZ')
if(!unit.active){unit.focus(x,z,yaw,!drone);if($('#unitCard').hidden)showRoom();else{visit=null;$('#near').textContent=''}}else unit.focus(x,z,yaw,false)}
city.root.visible=true

streetTick(t*.001,+canvas.dataset.lighting)
people.tick(dt,x,z,yaw,drone||top)
for(let a of model.signs)a.mesh.visible=!top&&!drone
sound.tick(dt,x,z,yaw,top||drone||$('#unitPlan').open||$('dialog').open,unit.active||visit?.endsWith('true'))
cam.updateMatrixWorld();tagFrame()
wind.value=t*.001;optimize();fog();sky.position.copy(cam.position);sky.scale.setScalar(top?Math.max(1,(dist/scale+300)/800):1);renderer.render(scene,cam);canvas.dataset.camera=[cam.position.x,cam.position.y,cam.position.z,cam.fov,yaw].join(',')
}
requestAnimationFrame(frame)
return {travel,open:unit.open,shops:model.shops,show,setLang:syncLang,refresh(data){s=data;model.update(s,top,STRINGS[getLang()].categories);last='!';dirty=true;canvas.focus()}}
}
