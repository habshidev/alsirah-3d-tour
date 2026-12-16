import * as T from 'three'
const $=s=>document.querySelector(s),r=new T.WebGLRenderer({antialias:true}),s=new T.Scene(),c=new T.PerspectiveCamera(66,1,.08,1400)
document.body.append(r.domElement)
s.background=new T.Color('#cbe2e8');s.fog=new T.FogExp2('#f3e8d4',.0035)
s.add(new T.HemisphereLight(0xfff8ef,0xd6b590,1.9))
let sun=new T.DirectionalLight(0xffefd5,2.05);sun.position.set(2,4,-2);s.add(sun)
const V=(x,z)=>new T.Vector3(x,0,z),A=V(0,0),B=V(144,10),C=V(-464,-3080)
let batches={},city=new T.Group(),path,length,d=0,speed=1,playing=false,air=false,yaw=0,tilt=0,keys={},dirty=true
s.add(city)
function box(x,y,z,w,h,b,color,a=0){
 let obj=new T.Object3D();obj.position.set(x,y,z);obj.scale.set(w,h,b);obj.rotation.y=a;obj.updateMatrix();(batches[color]??=[]).push(obj.matrix)
}
function mosque(x,z,n){
 let w=n?172:55,h=n?21:12
 box(x,h/2,z,w,h,w*.62,'#eee4ce')
 for(let i=-3;i<=3;i++)for(let j=-1;j<=1;j++){
 let big=i===1&&j===1
 let dome=new T.Mesh(new T.SphereGeometry(big?w*.084:w*.047,20,12),new T.MeshStandardMaterial({color:n&&big?'#205f46':'#fffbf3'}));dome.position.set(x+w*i*.125,h,z+j*w*.17);city.add(dome)}
 for(let i of [-1,1])for(let j of [-1,1])for(let k=0;k<4;k++){
 let a=n?6:3.8,m=new T.Mesh(new T.CylinderGeometry(k===3?0:a*.47,a*.65,h*.97,12),new T.MeshStandardMaterial({color:'#fff5da'}));m.position.set(x+i*w*.48,h*(k+.5),z+j*w*.31);city.add(m);box(m.position.x,h*k,m.position.z,a*1.6,.85,a*1.6,'#b08e5e')}
 for(let i=-7;i<=7;i++)box(x+i*w/16,h*.32,z+w*.311,w/24,h*.64,.25,'#816747')
}
function build(points){
 city.children.forEach(m=>{m.geometry.dispose();m.material.dispose();m.dispose?.()});city.clear();batches={}
 path=new T.CurvePath()
 points.forEach((p,i)=>{if(i&&p.distanceTo(points[i-1])>.1)path.add(new T.LineCurve3(points[i-1],p))})
 length=path.getLength();d=0
 box(0,-.35,-1500,6000,.6,6400,'#e7d5b9')
 mosque(199,20,false);mosque(C.x,C.z-88,true)
 for(let i=0;i<length;i+=4){
 let p=path.getPoint(i/length),q=path.getPoint(Math.min(1,(i+4)/length)),a=Math.atan2(q.x-p.x,q.z-p.z)
 box(p.x,0,p.z,13,.07,5,'#f3e6cd',a)
 for(let side of [-1,1]){
 let at=(o,y,w,h,b,col)=>box(p.x+side*o*Math.cos(a),y,p.z-side*o*Math.sin(a),w,h,b,col,a)
 at(4.7,.045,.17,.025,4.2,'#ba9362')
 if(i%20||i<24||Math.abs(i-144)<70||i>length-90)continue
 let h=8+3*((i/20+side+3)%4)
 at(17,h/2,12,h,18,['#c7a689','#d8c5a7','#e6d3b8'][(i/20+side+3)%3]);at(17,h,12.6,.5,18.6,'#b89568')
 at(10.9,2,.25,3.9,14,'#42605c');at(10.3,4.1,1.8,.2,16,'#946244')
 for(let y=6;y<h;y+=3)at(10.9,y,.3,1.65,11,'#705441')
 at(5.6,2.2,.12,4.4,.12,'#53452f');at(5.6,4.5,.42,.65,.42,'#f9d993')
 }}
 for(let [color,mat] of Object.entries(batches)){let m=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({color}),mat.length);mat.forEach((v,i)=>m.setMatrixAt(i,v));city.add(m)}
 dirty=true
}
build([A,B,C])
function pause(){playing=false;$('#play').textContent='ابدأ المشي'}
function go(m){pause();yaw=tilt=0;d=m;dirty=true}
$('#start').onclick=()=>go(0);$('#quba').onclick=()=>{go(144);yaw=-1.6};$('#end').onclick=()=>go(length-40)
$('#play').onclick=()=>{if(playing)return pause();if(d>=length)d=0;playing=true;yaw=0;$('#play').textContent='توقّف'}
$('#speed').onclick=e=>{speed=speed===1?5:speed===5?20:1;e.target.textContent='× '+speed}
$('#air').onclick=e=>{air=!air;e.target.textContent=air?'مستوى المشاة':'من الأعلى';dirty=true}
$('input').oninput=e=>go(length*e.target.value/10000)
onkeydown=e=>keys[e.code]=true;onkeyup=e=>keys[e.code]=false;onblur=()=>keys={}
r.domElement.onpointerdown=e=>r.domElement.setPointerCapture(e.pointerId)
r.domElement.onpointermove=e=>{if(e.buttons){yaw-=e.movementX*.005;tilt=T.MathUtils.clamp(tilt-e.movementY*.004,-.95,.95);dirty=true}}
onresize=()=>{r.setSize(innerWidth,innerHeight);c.aspect=innerWidth/innerHeight;c.updateProjectionMatrix();dirty=true};onresize()
let last=0
function frame(t){
 requestAnimationFrame(frame);let dt=Math.min(.1,(t-last)/1000);last=t
 let f=Number(playing||keys.KeyW||keys.ArrowUp||false)-Number(keys.KeyS||keys.ArrowDown||false)
 if(!dirty&&!f)return
 d=T.MathUtils.clamp(d+f*dt*1.55*speed,0,length);if(d>=length)pause()
 let p=path.getPoint(d/length),v=path.getPoint(Math.min(1,(d+7)/length)).sub(path.getPoint(Math.max(0,(d-1)/length))).normalize()
 c.position.copy(p).addScaledVector(v,air?-42:0);c.position.y=air?46:1.74
 c.rotation.set(air?-.58:tilt,Math.atan2(-v.x,-v.z)+yaw,0,'YXZ')
 $('input').value=d/length*10000;$('#info').textContent=(d<125?'السيرة':d<210?'قباء':d>length-100?'ساحات المسجد النبوي':'درب السنة')+'  ·  '+Math.round(d)+' / '+Math.round(length)+' م'
 r.render(s,c);dirty=false
}
requestAnimationFrame(frame)
fetch('https://routing.openstreetmap.de/routed-foot/route/v1/driving/39.6172,24.4393;39.6112,24.4672?overview=full&geometries=geojson',{signal:AbortSignal.timeout(8500)}).then(r=>r.json()).then(data=>{
 let p=data.routes[0].geometry.coordinates.map(([x,y])=>V((x-39.6157788)*101400,(24.4393943-y)*111000))
 if(p.length<3||p[0].distanceTo(B)>180||p.at(-1).distanceTo(C)>180)return
 let b=document.createElement('button');b.textContent='تحميل مسار المشاة المقترح';$('nav').append(b)
 b.onclick=()=>{go(0);build([A,B,...p,C]);b.remove();$('#source').innerHTML='قباء إلى الساحات · <a href="https://www.openstreetmap.org/copyright">© OpenStreetMap</a> · الربط والمباني تقديرية'}
}).catch(()=>$('#source').textContent='تعذّر الاتصال · مسار ومبانٍ افتراضية')
