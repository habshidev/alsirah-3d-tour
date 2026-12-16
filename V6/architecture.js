import * as T from 'three'
export function architecture({put,base:origin,block,materials,round,ball,arc,wood,iron,cap,cube,palm,r,scene}){
const pi=Math.PI
function texture(key,hue,rock=false){
let c=document.createElement('canvas');c.width=c.height=512;let g=c.getContext('2d')
g.fillStyle=hue;g.fillRect(0,0,512,512)
for(let scale of [8,24,80,256,512]){
let tiny=document.createElement('canvas');tiny.width=tiny.height=scale;let ctx=tiny.getContext('2d'),d=ctx.createImageData(scale,scale)
for(let i=0;i<d.data.length;i+=4){let n=r()*255;d.data.set([n,n,n,255],i)}
ctx.putImageData(d,0,0);g.globalCompositeOperation='overlay';g.globalAlpha=scale===512?.42:.14;g.drawImage(tiny,0,0,512,512)}
g.globalCompositeOperation='source-over';g.globalAlpha=1
if(rock)for(let j=0;j<5;j++)for(let i=-1;i<12;i++){let x=44*i+(j%2)*22,y=j*103
g.fillStyle='rgba(0,0,0,'+r()*.48+')';g.fillRect(x,y,44,103);g.lineWidth=3;g.strokeStyle='#201e1a99';g.strokeRect(x,y,44,103);g.fillStyle='#ffffff33';g.fillRect(x+1,y+3,42,5)}
let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;let bump=t.clone();bump.colorSpace=T.NoColorSpace;bump.needsUpdate=true
materials[key]=new T.MeshStandardMaterial({map:t,bumpMap:bump,bumpScale:rock?.45:.16,roughness:.93})
}
texture('lime','#e6be93');texture('clay','#d7a87e');texture('sand','#f0ceaa');texture('lava','#706762',true)
let dark='#43291c',beam='#67422b',brass='#ba8844',lathe=new T.LatheGeometry([[0,0],[.21,.01],[.39,.53],[.37,.76],[.2,.96],[.26,1],[.17,1],[.16,.87]].map(([x,y])=>new T.Vector2(x,y)),14)
function front(u,w,h){
let i=u.num,wall=['lime','clay','sand','lime'][i%4],high=u.first>0,top=h+.5+(i%4)*.18

for(let side of [-1,1]){
 put('lava',side*(w/2-.09),.67,0,.22,1.34,8.05)


}
let span=Math.min(4.8,w-1.25)
for(let s of [-1,1]){
 let l=(w-span)/2;put('lava',s*(w/2-l/2),.68,4.07,l,1.36,.23)
 put(beam,s*span/2,1.94,4.18,.2,3.88,.28)
 put(dark,s*.82,1.48,4.22,.115,2.96,.16)

 put(dark,s*(span/2+.26),2.44,4.19,.22,.55,.26)
 put('light',s*(span/2+.26),2.44,4.22,.15,.41,.24)
 put(dark,s*(span/2+.26),2.8,4.19,.34,.23,.34,cap)
}
for(let k of [-1,1])put('window',k*(span+1.82)/4,1.47,4.04,(span-1.82)/2,2.94,.1)
for(let y of [2.87,3.62])put(beam,0,y,4.21,span+.16,.16,.25)
put(dark,0,3.24,4.1,span,.68,.14)
for(let k=-14;k<=14;k++)put(beam,k*span/30,3.24,4.22,.042,.66,.07)
for(let k=0;k<4;k++)put(beam,0,3.01+k*.14,4.22,span,.04,.08)
let reach=i%3?1.85:.94
for(let j=-12;j<=12;j++)put(beam,j*(span+.5)/24,4.42,4+reach/2,.106,.14,reach+.2)
for(let s of [-1,1]){
let px=s*(span/2+.13)
put(dark,px,4.29,4+reach/2,.16,.21,reach+.28)
if(i%3){
put(beam,px,2.16,4+reach-.12,.19,4.34,.19)
put('lava',px,.18,4+reach-.12,.32,.36,.32)
put(beam,px,3.85,4+reach-.47,.145,1.09,.15,cube,0,-.76)
}}
put(dark,0,4.21,4+reach-.15,span+.59,.18,.18)
if(high&&!u.roof&&!u.terraceFirst){
let count=i%3===0?2:3
for(let k=0;k<count;k++){
let x=(k-(count-1)/2)*1.36
put(dark,x,6.32,4.08,1.16,2.23,.17);put('glass',x,6.32,4.19,.95,2.04,.067)
for(let j=-1;j<=1;j++)put(beam,x+j*.44,6.32,4.27,.07,2.12,.12)
for(let j=-2;j<=2;j++)put(beam,x,6.32+j*.49,4.27,1.09,.068,.1)
if(i%3===0){put(dark,x,7.39,4.1,1.13,1.21,.17,ball);put(beam,x,7.39,4.23,.53,.54,.46,arc)}
}
if(i%4===1){put(beam,0,5,4.39,4.54,.21,1.1);for(let k=-12;k<=12;k++)put(beam,k*.18,5.44,4.89,.065,.82,.065);put(dark,0,5.86,4.89,4.48,.09,.12)}
}
if(!u.roof&&!u.terraceFirst)for(let k=-2;k<=2;k++)put(beam,k*.82,top-.45,4.28,.17,.2,.61)
if(i%3===0||i%5===0)for(let j=0;j<2;j++)put(j?'#b06e43':'#995737',-w*.43+j*.52,.03,5.17,.9-j*.2,.94-j*.22,.9-j*.2,lathe)
}
function sail(x,z,a,len,width,y){
let cloth=new T.PlaneGeometry(width,len,16,24),p=cloth.attributes.position
for(let i=0;i<p.count;i++){let u=p.getX(i)/width*2,v=p.getY(i)/len*2;p.setZ(i,-.78*(1-v*v)-.22*(1-u*u)+.45*u*v);p.setX(i,p.getX(i)*(1-.19*(1-v*v)))}
cloth.computeVertexNormals()
let m=new T.Mesh(cloth,new T.MeshStandardMaterial({color:'#d2ad7e',side:T.DoubleSide,roughness:1}));m.rotation.set(-pi/2,a,0,'YXZ');m.position.set(x,y,z);m.material.userData.cloth=true;m.castShadow=m.receiveShadow=true;scene.add(m)
}
function mosque(){
const base=(x=0,z=0,a=0)=>origin(x+14,z-84,a)
const white='#fffdf2',warm='#ebe5d8',stone='#cac1ad',gold='#b88c44',ink='#554b42'
let dome=new T.SphereGeometry(.5,28,12,0,pi*2,0,pi/2),oct=new T.CylinderGeometry(.5,.5,1,8),taper=new T.CylinderGeometry(.33,.5,1,12)
base(216,0)
put(warm,0,.026,0,128,.075,104)
for(let i=-12;i<=12;i++)put(stone,i*5,.07,0,.12,.02,103)
for(let i=-10;i<=10;i++)put(stone,0,.071,i*5,128,.02,.12)
for(let z of [-41,41])for(let x=-59;x<=53;x+=12)palm(x,z,8)
function cup(x,z,y,d){
put(warm,x,y+.48,z,d,.96,d,round);put(white,x,y+1,z,d+.37,.26,d+.37,round)
put(white,x,y+1.09,z,d,d*.96,d,dome)
put(gold,x,y+1.45+d*.48,z,.1,1.15,.1,round);put(gold,x,y+1.66+d*.48,z,.31,.32,.31,ball)}
function tower(x,z){
put(white,x,8,z,5.8,16,5.8)
for(let k of [-1,1])for(let j of [-1,0,1]){
put(ink,x+k*2.91,12,z+j*1.2,.06,2.2,.5);put(ink,x+j*1.2,12,z+k*2.91,.5,2.2,.06)}
for(let [y,h,d] of [[22,14,4.5],[32,10,3.5],[40,7,2.4]]){
put(white,x,y,z,d,h,d,oct)
for(let j=0;j<8;j++){let a=j*pi/4;put(stone,x+Math.cos(a)*d*.495,y,z+Math.sin(a)*d*.495,.19,h,.19,round)}
}
for(let [y,d] of [[16,6.7],[28,5.9],[36,4.8],[42,3.5]]){
put(warm,x,y-.66,z,d,1.4,d,taper,pi,pi);put(white,x,y,z,d+.26,.42,d+.26,round)
for(let j=0;j<18;j++)put(white,x+d*.47*Math.sin(j*pi/9),y+.48,z+d*.47*Math.cos(j*pi/9),.16,.92,.16)
put(white,x,y+.96,z,d,.15,d,round)}
put(white,x,44.5,z,2.4,4.8,2.4,cap);put(gold,x,47,z,.14,2.2,.14,round);put(gold,x,47.48,z,.49,.49,.49,ball)}
for(let s of [-1,1]){
base(216,s*21);block(72,18);put(white,0,5.7,0,72,11.4,18)
base(216+s*30,0);block(12,25);put(white,0,5.7,0,12,11.4,25)}
base(216,0)
for(let i=0;i<6;i++)cup(-30+i*12,21,11.4,11.85)
for(let j=0;j<3;j++)for(let i=0;i<12;i++)cup(-33+i*6,-15-j*6,11.4,5.86)
for(let s of [-1,1]){for(let i=0;i<5;i++)for(let j=0;j<2;j++)cup(s*(27+j*6),-10+i*5,11.4,4.93)
for(let k of [-1,1])tower(s*35,k*29)}
for(let [x,z,a,count] of [[180,0,-pi/2,10],[252,0,pi/2,10],[216,-30,pi,12],[216,30,0,12]]){
base(x,z,a)
put(warm,0,10.9,.1,count*6,.35,.9);put(white,0,11.45,.1,count*6,.36,1.2)
for(let j=0;j<count;j++){
let dx=(j+.5-count/2)*6
put(stone,dx,4.25,.11,5.5,8.5,.26)
put(ink,dx,3,.27,4.6,6,.2);put(ink,dx,6,.26,4.6,4.65,.23,dome)
put(white,dx,6,.55,2.44,2.44,2.5,arc)
for(let k of [-1,1]){put(white,dx+2.49*k,3,.48,.51,6,.69,round);put(white,dx+2.49*k,5.91,.48,.8,.4,.86)}
for(let k=-2;k<=2;k++)put(white,dx+k*1.2,11.94,.14,.61,.85,.61,cap)
}
if(x===180){put(white,0,7,1,12,14,3);put(ink,0,3.69,2.58,7.9,7.4,.24);put(ink,0,7.36,2.55,7.9,7.9,.31,dome);put(warm,0,7.35,2.93,4.2,4.2,3.2,arc)
for(let k of [-1,1]){put(warm,k*4.24,3.7,2.85,1,7.4,.84);put(wood,k*1.86,3.28,2.79,3.57,6.56,.3);put(gold,k*.52,2.7,3,.15,1.32,.14)}
put(warm,0,13.93,1,12.8,.6,3.6)}
}
base()
}
return {front,sail,mosque}
}