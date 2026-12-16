import * as T from 'three'
import plans from './vectors.json'
export function interior({group,add,u,j,relocate,$}){
const f=plans[u.id][j],r3=u.id==='J03',blocks=[],leaves=[],btn=$('#doors')
let fraction=0,opened=false
function part(w,h,d,c,x,y,z,a=0){return add(new T.BoxGeometry(w,h,d),c,x,y,z,a)}
function span([a,b],[c,d],h,y,t,col,solid=false){
 if(solid)blocks.push([a,b,c,d])
 return part(Math.hypot(a-c,b-d)+.015,h,t,col,(a+c)/2,y,(b+d)/2,-Math.atan2(d-b,c-a))
}
function door([x,z],[a,b],[c,d],y=0){
 const w=Math.hypot(a-x,b-z),pivot=new T.Group(),start=-Math.atan2(b-z,a-x),end=-Math.atan2(d-z,c-x)
 group.add(pivot);pivot.position.set(x,y,z)
 const leaf=(...args)=>pivot.add(part(...args))
 leaf(w,.24,.085,'#664028',w/2,.12,0)
 leaf(w,.14,.085,'#664028',w/2,2.37,0)
 for(let t of [.05,w-.05])leaf(.1,2.44,.09,'#754932',t,1.22,0)
 let glass=part(w-.16,2.06,.024,'#7ca6ac',w/2,1.27,0);Object.assign(glass.material,{transparent:true,opacity:.36,depthWrite:false});pivot.add(glass)
 for(let t of [-.08,.08])leaf(.038,.57,.045,'#c59d52',w-.12,1.14,t)
 part(.12,2.5,.12,'#65402c',x,y+1.25,z)
 span([x,z],[a,b],.09,y+2.48,.13,'#805735')
 leaves.push({pivot,w,x,z,y,start,delta:Math.atan2(Math.sin(end-start),Math.cos(end-start))});pivot.rotation.y=start
}
if(r3){
 for(let y of [0,5])for(let sign of [-1,1]){let z=55.56/11.6-y/5*20.23/5.8;door([sign*.91,z],[0,z],[sign*.91,z-.91],y)}
}else{
 for(let a of f.doors)door(...a)
 let shape=new T.Shape(f.h.map(([x,z])=>new T.Vector2(x,-z)))
 let floor=add(new T.ShapeGeometry(shape),'#d4c3a7',0,.01,0);floor.rotation.x=-Math.PI/2
 let tex=document.createElement('canvas');tex.width=tex.height=256
 let ctx=tex.getContext('2d');ctx.fillStyle='#fffcf4';ctx.fillRect(0,0,256,256);ctx.strokeStyle='#b3a895';ctx.lineWidth=3;ctx.strokeRect(0,0,256,256)
 let tile=new T.CanvasTexture(tex);tile.wrapS=tile.wrapT=T.RepeatWrapping;tile.repeat.set(1.25,1.25);floor.material.map=tile
 const H=j?4:4.95
 for(let [a,b] of f.walls){
 span(a,b,H,H/2,.085,'#e8dcc9',true)
 if(Math.hypot(a[0]-b[0],a[1]-b[1])>.6){span(a,b,.15,.08,.12,'#735742');span(a,b,.08,H-.24,.14,'#bc9357')}
 }
 for(let [a,b] of f.rails)span(a,b,1.05,.53,.07,'#92785b',true)
 for(let [a,b] of f.steps)span(a,b,.024,.022,.04,'#92663d')
 for(let [h,a] of f.doors)span(h,a,H-2.52,(H+2.52)/2,.11,'#e8dcc9')
 const light=new T.PointLight(0xffebc8,55,22);light.position.set(0,3.55,0);group.add(light)
}
btn.hidden=!leaves.length;btn.textContent='فتح الأبواب'
btn.onclick=()=>{opened=!opened;btn.textContent=opened?'إغلاق الأبواب':'فتح الأبواب'}
function tick(dt){
 fraction=T.MathUtils.clamp(fraction+(opened?dt:-dt)*1.65,0,1)
 for(let m of leaves)m.pivot.rotation.y=m.start+m.delta*fraction*fraction*(3-2*fraction)
}
function free(x,z,y){
 function near([a,b,c,d]){
 const dx=c-a,dz=d-b,t=T.MathUtils.clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1),0,1)
 return Math.hypot(x-a-t*dx,z-b-t*dz)<.175
 }
 if(!r3&&blocks.some(near))return false
 return !leaves.some(m=>Math.abs(m.y-y)<1&&near([m.x,m.z,m.x+m.w*Math.cos(m.pivot.rotation.y),m.z-m.w*Math.sin(m.pivot.rotation.y)]))
}
if(!r3){
 let fit=(x,z)=>f.h.every(([a,b],i)=>{let[c,d]=f.h[(i+1)%f.h.length];return (x-a)*(d-b)-(z-b)*(c-a)>.22*Math.hypot(c-a,d-b)})&&free(x,z,0)
 let x=0,z=0
 outer:for(let r=0;r<12;r+=.45)for(let a=0;a<6.28;a+=.3)if(fit(r*Math.cos(a),r*Math.sin(a))){x=r*Math.cos(a);z=r*Math.sin(a);break outer}
 let [dx,dz]=f.doors[0]?.[1]||[0,-1];relocate(x+650,z+620,Math.atan2(x-dx,z-dz))
}
return {free,tick,bounds:f.h}
}
