import * as T from 'three'
import ads from './art.json'
export function streets(scene,model){
 const pi=Math.PI,box=new T.BoxGeometry(),plane=new T.PlaneGeometry(),basic=o=>new T.MeshBasicMaterial({toneMapped:false,...o})
 const batches=new Map(),stone=new T.MeshLambertMaterial(),metal=0x364039,cream=0xf7f3e7,gold=0xc69548
 function add(m,g,x,y,z,w,h,d,a=0,c=0xffffff,rx=0){
  if(!batches.has(m))batches.set(m,{g,list:[]})
  batches.get(m).list.push([new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,a,0,'YXZ')).scale(new T.Vector3(w,h,d)).setPosition(x,y,z),c])
 }
 const bar=(x,y,z,w,h,d,c,a)=>add(stone,box,x,y,z,w,h,d,a,c)
 function surface(tex){tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return basic({map:tex})}
 const logo=document.getElementById?.('brandSource')
 const art=ads.map((url,i)=>{
  if(!logo)return surface(new T.TextureLoader().load(url))
  const c=document.createElement('canvas'),p=c.getContext('2d'),tex=new T.CanvasTexture(c)
  c.width=i<3?1200:269;c.height=i<3?480:780;const img=new Image();img.src=url
  Promise.all([img.decode(),logo.decode()]).then(()=>{
   const w=c.width=img.naturalWidth,h=c.height=img.naturalHeight
   p.drawImage(img,0,0)
   let wide=i<3,center=i===0,upper=i%2===1
   let x=wide?(center?.345:i===1?.706:.648):.067
   let y=wide?.024:upper?.044:.345
   let width=wide?(center?.31:i===1?.28:.336):.866
   let height=wide?(i===2?.235:.21):.142
   p.fillStyle=center?'#0c1d30':wide?'#164736':'#123d37'
   p.beginPath();p.roundRect(x*w,y*h,width*w,height*h,wide?10:9);p.fill()
   let ww=width*w*.88,hh=ww*.251
   p.save();p.translate((x+width/2)*w,(y+height/2)*h)
   p.filter='brightness(0) invert(1)';p.drawImage(logo,-ww/2,-hh/2,ww,hh);p.restore()
   tex.needsUpdate=true
  })
  return surface(tex)
 })
 const redraws=[]
 function paintSign(c,s,dir='rtl'){
  let p=c.getContext('2d');p.fillStyle='#11483e';p.fillRect(0,0,1024,192);p.strokeStyle='#dfbf80';p.lineWidth=5;p.strokeRect(9,9,1006,174)
  p.font='bold 96px V, Tahoma, Arial';p.textAlign='center';p.direction=dir;p.fillStyle='#fff5de';p.fillText(s,512,123,950)
 }
 function sign(s,key){
  let c=document.createElement('canvas');c.width=1024;c.height=192
  paintSign(c,s,'rtl');let tex=new T.CanvasTexture(c)
  if(key)redraws.push((labels,dir)=>{let str=labels?.[key];if(!str)return;paintSign(c,str,dir);tex.needsUpdate=true})
  return surface(tex)
 }
 function panel(m,x,y,z,w,h,a,d=.05){
  for(let s of [-1,1])add(m,plane,x+s*d*Math.sin(a),y,z+s*d*Math.cos(a),w,h,1,a+(s<0?pi:0))
 }
 let hc=document.createElement('canvas');hc.width=hc.height=128
 let hp=hc.getContext('2d'),grad=hp.createRadialGradient(64,64,0,64,64,64)
 grad.addColorStop(0,'#fff7cc');grad.addColorStop(.25,'#ffc95a88');grad.addColorStop(1,'#ff9a3000');hp.fillStyle=grad;hp.fillRect(0,0,128,128)
 let halo=basic({map:new T.CanvasTexture(hc),transparent:true,depthWrite:false,blending:T.AdditiveBlending}),bulb=basic({color:0xffefba})
 halo.side=T.DoubleSide
 let n=0
 function flag(x,z,a,y=0){
  bar(x,y+2.12,z,.085,4.24,.085,metal)
  panel(art[3+n++%8],x+.48*Math.cos(a),y+2.85,z-.48*Math.sin(a),.86,2.5,a,.012)
  bar(x+.46*Math.cos(a),y+4.13,z-.46*Math.sin(a),.98,.055,.055,gold,a)
 }
 for(let [x,z,a,i] of [[-133,152,1.12,0],[6,153,1.07,1],[115,154,1.15,2],[-101,-94,1.5,2],[34,-128,1.36,0],[140,-155,1.42,1],[-182,-39,.4,2]]){
  for(let s of [-3,3])bar(x+s*Math.cos(a),3,z-s*Math.sin(a),.38,6,.38,metal,a)
  bar(x,7,z,12.25,5.05,.42,metal,a);panel(art[i],x,7,z,12,4.8,a,.23)
  for(let f of [-1,1])add(bulb,box,x+f*.7*Math.sin(a),9.7,z+f*.7*Math.cos(a),11,.12,.2,a)
 }
 function fence(x,z,X,Z){
  let l=Math.hypot(X-x,Z-z),a=-Math.atan2(Z-z,X-x),cx=(x+X)/2,cz=(z+Z)/2
  model.blocks.push({X:cx,Z:cz,A:a,w:l/2+.15,d:.49})
  bar(cx,1.25,cz,l,2.5,.34,cream,a);bar(cx,.34,cz,l,.68,.42,metal,a);bar(cx,2.48,cz,l,.12,.46,cream,a)
  for(let i=0,N=Math.ceil(l/1.14);i<N;i++){
   let u=x+(X-x)*(i+.5)/N,v=z+(Z-z)*(i+.5)/N
   bar(u,2.69,v,.58,.32,.32,cream,a);bar(u,2.91,v,.32,.14,.3,cream,a)
   if(i%16===7)flag(u,v,a,2.51)
   if(i%22===10&&l>60)flag(u-1.12*Math.sin(a),v-1.12*Math.cos(a),a+1)
  }
 }
 for(let path of [[[-158,-7],[-160,-59],[134,-132],[151,-103],[151,-12]],[[151,2],[151,100],[125,133.5],[-175,133.5],[-154,30],[-157,7]]])
  for(let i=1;i<path.length;i++)fence(...path[i-1],...path[i])
 for(let z of [-7,7]){
  bar(-157.5,3.6,z,3,7.2,3,cream);bar(-157.5,.52,z,3.2,1.04,3.2,metal);bar(-157.5,7.2,z,3.4,.3,3.4,gold)
  model.blocks.push({X:-157.5,Z:z,A:0,w:1.8,d:1.8})
 }
 bar(-157.5,5.87,0,1.86,1.24,11.2,cream);bar(-157.5,5.25,0,1.95,.14,11.2,gold)
 for(let z of [-7,7])for(let s of [-1,1]){
  add(bulb,box,-157.5+s*1.75,4.3,z,.3,.45,.3)
  add(halo,plane,-157.5+s*1.75,4.3,z,3,3,1,0,0xffffff,0)
  add(halo,plane,-157.5+s*1.75,4.3,z,3,3,1,pi/2)
 }
 add(halo,plane,-157.5,.12,0,14,14,1,0,0xffffff,-pi/2)
 const title=sign('درب السنة','darb')
 for(let z of [-158,-831]){
  for(let x of [177.65,186.35])bar(x,2.68,z,.29,5.36,.29,metal)
  bar(182,5,z,9,.26,.35,metal);panel(title,182,5,z,8.5,1.6,0,.2)
 }
 for(let i=0;i<32;i++)for(let s of [-1,1]){
  let x=182+s*5.6,z=-159-i*21
  flag(182+s*6.7,z-12,s*.42)
  add(bulb,box,x,4.9,z,.56,.88,.56)
  add(halo,plane,x,4.9,z,4,4,1,0,0xffffff,0)
  add(halo,plane,x,4.9,z,4,4,1,pi/2)
  add(halo,plane,x-s*2,.115,z,17,19,1,0,0xffffff,-pi/2)
 }
 // Two lanes link the entrance forecourt and the edge of the mosque plaza.
 bar(165,.09,-419,9,.07,840,0x514f4d)
 for(let z=-13;z>-828;z-=9)bar(165,.134,z,.13,.01,4,cream)
 for(let [z,s,label,key] of [[-13,1,'إلى المسجد النبوي','toNabawi'],[-823,-1,'إلى حدائق السيرة','toAlsirah']]){
  let x=165+s*6
  bar(x,.2,z,3,.26,12,cream);bar(x,3.25,z,3.3,.2,10,metal)
  for(let dz of [-4,4])bar(x+s,1.7,z+dz,.14,3.3,.14,metal)
  panel(sign(label,key),x,3.77,z,5,.94,pi/2)
 }
 for(let [m,{g,list}] of batches){
  let mesh=new T.InstancedMesh(g,m,list.length)
  list.forEach(([mat,color],i)=>{mesh.setMatrixAt(i,mat);mesh.setColorAt(i,new T.Color(color))})
  scene.add(mesh)
 }
 const mats=new Map(),mat=c=>mats.get(c)||mats.set(c,new T.MeshLambertMaterial({color:c})).get(c)
 const wheelGeo=new T.CylinderGeometry(.52,.52,.32,16),wheelMat=basic({color:0x242421})
 const busGlass=basic({color:0x19303a}),busHead=basic({color:0xfff2c8}),busTail=basic({color:0x7a2a20})
 function bus(){
  let group=new T.Group();scene.add(group)
  function part(x,y,z,w,h,d,m){
   let mesh=new T.Mesh(box,typeof m==='object'?m:mat(m));mesh.scale.set(w,h,d);mesh.position.set(x,y,z);group.add(mesh)
  }
  part(0,1.73,0,2.56,2.7,10.6,cream);part(0,1.05,0,2.59,1.05,10.65,0x10614f)
  part(0,2.22,0,2.61,1.24,10.68,busGlass);part(0,3.14,0,2,.2,6,metal)
  for(let s of [-1,1]){
   for(let j=-4;j<=4;j+=1.6)part(s*1.31,2.2,j,.04,1.26,.09,cream)
   for(let j of [-3.45,3.45]){
    let wheel=new T.Mesh(wheelGeo,wheelMat)
    wheel.rotation.z=pi/2;wheel.position.set(1.18*s,.53,j);group.add(wheel)
   }
   part(s*.95,.92,5.34,.47,.21,.05,busHead)
   part(s*.95,.92,-5.34,.47,.21,.05,busTail)
  }
  return group
 }
 const fleet=[bus(),bus(),bus()],period=152
 const tick=(t,mode)=>{
  halo.opacity=[0,.19,.48][mode];halo.visible=mode!==0
  busGlass.color.setHex([0x19303a,0x4a4232,0xb08c52][mode])
  busTail.color.setHex(mode===2?0xff3a26:0x7a2a20)
  fleet.forEach((g,i)=>{
   let phase=(t+i*period/3)%period,s=phase<76?1:-1,k=phase%76
   let turn=Math.max(0,k-74)*pi/2
   g.position.set(165+s*2.25*Math.cos(turn),.13,-418+s*(405-810*T.MathUtils.clamp((k-5)/69,0,1)-2.25*Math.sin(turn)))
   g.rotation.y=(s>0?pi:0)+turn
  })
 }
 tick.setLang=(labels,dir='rtl')=>redraws.forEach(fn=>fn(labels,dir))
 return tick
}

