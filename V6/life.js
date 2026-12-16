import * as T from 'three'
export function life({scene,model,nav,$,tr}){
let seed=351,r=()=>((seed=seed*16807%2147483647)/2147483647),pi=Math.PI
const root=new T.Group();scene.add(root)
let box=new T.BoxGeometry(),globe=new T.SphereGeometry(.5,9,7),tunic=new T.CylinderGeometry(.36,.5,1,10),tube=new T.CylinderGeometry(.5,.5,1,10)
let obj=new T.Object3D(),joint=new T.Object3D(),rgb=new T.Color(),batch=[]
function layer(geo,max=4500,mat={}){
let m=new T.InstancedMesh(geo,new T.MeshStandardMaterial({roughness:.86,...mat}),max)
m.count=0;m.frustumCulled=false;m.userData.max=max;root.add(m);batch.push(m);return m}
let B=layer(box),G=layer(globe,8500),D=layer(tunic,1300),C=layer(tube,5700),S=layer(new T.CircleGeometry(.5,10),900,{transparent:true,opacity:.22,depthWrite:false})
let L=new T.InstancedMesh(box,new T.MeshBasicMaterial({toneMapped:false}),700)
L.count=0;L.frustumCulled=false;L.userData.max=700;root.add(L);batch.push(L)
function origin(x,y,z,a,k=1){joint.position.set(x,y,z);joint.scale.setScalar(k);joint.rotation.y=a;joint.updateMatrix()}
function part(mesh,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
if(mesh.count>=mesh.userData.max)return
obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(rx,ry,rz);obj.updateMatrix();obj.matrix.premultiply(joint.matrix)
mesh.setMatrixAt(mesh.count,obj.matrix);mesh.setColorAt(mesh.count++,rgb.set(c))}
const clothes=['#ece8df','#1b2028','#f6f4ef','#33302d','#a48668','#b9ced1','#613f31','#23282a'],skin=['#b5784d','#c89368','#956141','#d4a37b','#875339']
let groups=[],visitors=[],birds=[],cars=[]
function route(points){
let line=[]
for(let i=0;i<points.length-1;i++){let p=nav.path(points[i],points[i+1]);if(p.length)line.push(...p)}
let a=line.filter((p,i)=>!i||Math.hypot(p[0]-line[i-1][0],p[1]-line[i-1][1])>.2)
return a.length>1?a:points}
let tracks=[
[[160,-5],[116,-5],[66,-5],[42,1],[22,23]],
[[-89,11],[-90,-33],[-87,-43],[-66,-49],[-25,-51]],
[[-87,9],[-65,18],[-33,20],[-9,32],[34,11],[80,-5]],
[[-17,88],[20,101],[52,106],[87,90],[109,59],[117,24]],
[[-94,24],[-72,26],[-55,26],[-36,21],[-16,38]],
[[122,-4],[114,23],[104,57],[93,77],[81,89]],
[[-112,19],[-98,22],[-90,23],[-83,30]],
[[153,-6],[158,-26],[168,-53],[180,-84]],
[[-147,31],[-124,17],[-93,19],[-76,23]]].map(route)
for(let e of model.entries){
let pt=v=>[e.x+Math.sin(e.a)*v,e.z+Math.cos(e.a)*v]
tracks.push([pt(e.d/2+5),pt(e.d/2+3),pt(e.d/2+1),pt(e.d/2),pt(e.d/2-1.6),pt(e.d/2-3.1),pt(0)])}
function setup(){
let count=+$('#count').value;visitors=[];groups=[]
for(let i=0;i<count;i++){
let kind=i%20,child=kind===2||kind===8||kind===15||kind===19,role=kind===4?'staff':kind===14?'clean':kind===10?'photo':kind===12?'sit':child?'play':kind===6?'family':'walk'
let track=tracks[i<20?[0,1,4,9,10,3,5,11,4,12,6,13,3,2,1,4,7,8,9,4][i]:Math.floor(r()*tracks.length)]
let v={i,track,child,role,cl:child?['#b74632','#388784','#eeac38','#3777ac'][i%4]:role==='clean'?'#2f695d':role==='staff'?'#655043':clothes[i%8],skin:skin[i%5],height:child?.53+r()*.21:.92+r()*.13,phase:r()*6,rate:child?2.65:.9+r()*.55,dist:r()*(track.length-1),dir:r()>.5?1:-1,wait:0,offset:(r()-.5)*2.3}
if(i===0||i===17){v.track=tracks[0];v.dist=i===0?6:11;v.offset=i===0?-.9:1.4}
if(i===1){v.dist=29}
if(i<20&&track===tracks[11])v.dist=5
if(i>=20&&r()<.28&&!child){v.track=tracks[i%9];v.dist=r()*(v.track.length-1)}
if(i<20&&i===3)v.dist=5.8
if(i>=20&&role==='play'&&r()<.55){v.role='walk';v.track=tracks[i%9];v.dist=r()*(v.track.length-1)}
if(v.track===tracks[4]&&!child&&i%3===0)v.role='photo'
if(role==='sit'){let u=model.shops.filter(x=>x.terraceGround)[i%model.shops.filter(x=>x.terraceGround).length];if(u)v.seat=[u.x+7*Math.sin(u.a)+(u.width*.31-1)*Math.cos(u.a),u.z+7*Math.cos(u.a)-(u.width*.31-1)*Math.sin(u.a),u.a+pi/2]}
visitors.push(v)}
if(count)for(let j=0;j<Math.min(172,Math.ceil(count*1.72));j++){
 let v={...visitors[j%count]},u=178.1+(j*3.07)%7.8
 let path=j<138?[[u,-145],[u,-838]]:j<150?[[u,-7],[u,-145]]:j<162?[[-166,135+j%2],[124,135+j%2]]:[[-151,-63+j%2],[129,-132+j%2]]
 visitors.push({...v,i:600+j,track:path,role:'walk',dir:j%3?1:-1,rate:1+r()*.8,offset:0,dist:j<138?(.003+Math.floor(j/2)/Math.min(70,Math.ceil(count*.86))+r()*.003):r()})
}
if(count){
 let extraIdx=800
 let pushWalk=(n,mk)=>{for(let k=0;k<n;k++){let v={...visitors[k%count]};let [track,dist]=mk(k);visitors.push({...v,i:extraIdx++,track,role:'walk',dir:r()<.5?1:-1,rate:.85+r()*.75,offset:0,wait:0,dist})}}
 pushWalk(Math.min(30,Math.ceil(count*.3)),()=>[[[176,-40],[284,-40],[284,-128],[176,-128],[176,-40]],r()*4])
 pushWalk(Math.min(36,Math.ceil(count*.36)),k=>{let zz=-838-(k%3)*2.5;return [[[124,zz],[240,zz]],r()]})
 pushWalk(Math.min(24,Math.ceil(count*.24)),k=>{let xx=182+4.95+9.9*((k%10)-5);return [[[xx,-836],[xx,-889]],r()]})
 pushWalk(Math.min(16,Math.ceil(count*.16)),k=>{let zz=-3-(k%3)*2;return [[[156,zz],[182,zz],[182,-40]],r()*2]})
 pushWalk(Math.min(10,Math.ceil(count*.1)),k=>{let zz=(k%3)-1;return [[[-150,zz],[-174,zz]],r()]})
}
$('#count').title=(tr?.('visitorsTitle')||'عدد الزوار · ')+count}
setup();$('#count').onchange=setup
for(let i=0;i<30;i++)birds.push({a:r()*6,s:r()+.5})
function person(v,t,dt,cx,cz,yaw,drone){
let {track,child,role,cl,skin,i}=v,move=!v.wait,phase=t*v.rate+v.phase,x,z,a,y=0
if(role==='play'){
let b=phase*.44
x=-86+Math.sin(b)*(6+i%9);z=40+Math.cos(b*2)*(4+i%4);a=Math.atan2(Math.cos(b),-Math.sin(2*b));y=Math.max(0,Math.sin(phase*2.4))*.16
if(i===2){let f=(t*.27)%1;x=-86;z=41+f*4.5;y=2.65*(1-f);a=0;move=false}
}else if(role==='sit'&&v.seat){[x,z,a]=v.seat;y=-.34;move=false}
else if(role==='staff'){let e=model.entries[Math.floor(i/20)%model.entries.length];x=e.outX+2.8*Math.cos(e.a);z=e.outZ-2.8*Math.sin(e.a);a=e.a;move=false}
else{
if(v.wait>0){v.wait=Math.max(0,v.wait-dt);move=false}
else{let d=Math.floor(v.dist),l=Math.hypot(track[d][0]-track[d+1][0],track[d][1]-track[d+1][1])||1
v.dist+=v.dir*v.rate*dt/l
if(v.dist>=track.length-1||v.dist<=0){v.dir*=-1;v.wait=1+r()*5;v.dist=Math.max(.001,Math.min(track.length-1.001,v.dist))}
else if(r()<dt*.045)v.wait=1+r()*3}
let j=Math.floor(v.dist),p=track[j],q=track[j+1],f=v.dist-j,dx=q[0]-p[0],dz=q[1]-p[1];a=Math.atan2(dx*v.dir,dz*v.dir)
x=p[0]+dx*f;z=p[1]+dz*f
let tx=x+Math.cos(a)*v.offset,tz=z-Math.sin(a)*v.offset
if(nav.grid[nav.idx(tx,tz)]===0){x=tx;z=tz}
if(!move)a+=.68*Math.sin(phase*.75)
}
let d=Math.hypot(cx-x,cz-z)
if(!drone&&(d>118||d<.65||((cx-x)*Math.sin(yaw)+(cz-z)*Math.cos(yaw))<-.3*d))return
let long=!child&&![4,5,6].includes(i%8)&&role!=='clean',female=i%8===1||i%8===7||i%8===3
let wave=move?Math.sin(phase*5):0
origin(x,.06+y+(move?.036*Math.abs(wave):0),z,a,v.height)
let hair='#33251f',dark='#292421',head=female?cl:i%4===0?'#faf2e0':i%4===2?'#aa423b':hair
if(d>50||drone&&d>22){part(D,cl,0,.85,0,.52,1.52,.37);part(G,skin,0,1.7,0,.29,.34,.3);return}
part(S,'#281e13',0,-y,.04,.77,1.05,1,-pi/2)
part(G,skin,0,1.625,0,.252,.316,.266)
part(C,skin,0,1.476,0,.136,.14,.14)
part(D,cl,0,1.141,0,.465,.693,.338)
part(G,cl,0,1.39,0,.467,.18,.323)
if(long&&role!=='sit')part(D,cl,0,.566,0,.52,.852,.414,.035*wave)
if(d<27){
part(G,head,0,1.735,-.018,.286,.17,.293)
if(!child&&long){
part(D,head,0,1.57,-.105,.36,.39,.24)
if(!female)part(C,dark,0,1.735,0,.302,.032,.313)
else for(let j of [-1,1])part(G,cl,.117*j,1.546,-.01,.098,.405,.219)
}
if(!female&&!child&&i%3===0)part(G,hair,0,1.536,.072,.194,.105,.112)
for(let s of [-1,1])part(G,dark,s*.047,1.642,.122,.019,.014,.016)
part(G,skin,0,1.604,.13,.042,.05,.043)}
for(let side of [-1,1]){
let swing=wave*side*(child?.76:.43),hip=role==='sit'||i===2?-1.49:swing,lower=role==='sit'?0:hip+Math.max(0,swing)*.8
let knee=.871-.413*Math.cos(hip),kz=-.413*Math.sin(hip),pants=long?cl:dark
part(C,pants,side*.107,.871-.206*Math.cos(hip),kz/2,.161,.445,.166,hip)
part(C,pants,side*.107,knee-.192*Math.cos(lower),kz-.192*Math.sin(lower),.132,.414,.145,lower)
part(G,dark,side*.107,knee-.38*Math.cos(lower),kz-.38*Math.sin(lower)+.028,.15,.122,.269)
let upper=role==='photo'?-.98:role==='clean'?-.52:-swing*.75,fore=role==='photo'?-2.26:upper-(child?.94:.28)
let yy=1.38-.292*Math.cos(upper),zz=-.292*Math.sin(upper)
part(C,cl,side*.237,1.38-.146*Math.cos(upper),zz*.5,.139,.343,.14,upper)
part(C,cl,side*.25,yy-.135*Math.cos(fore),zz-.135*Math.sin(fore),.116,.296,.117,fore)
part(G,skin,side*.25,yy-.29*Math.cos(fore),zz-.29*Math.sin(fore),.096,.149,.111,fore)}
if(role==='photo')part(B,dark,.22,1.46,.49,.11,.2,.029)
if(role==='clean'){part(C,'#8d7551',.26,.62,.56,.04,1.39,.04,-.32);part(B,dark,.26,.05,.75,.39,.11,.18)}
}
let elapsed=0
function tick(dt,x,z,yaw,drone){
elapsed+=dt;let t=elapsed,night=$('#light').selectedIndex===2
for(let m of batch)m.count=0
for(let v of visitors)person(v,t,dt,x,z,yaw,drone)
for(let [i,v] of birds.entries()){
let a=v.a+t*.17,X=46*Math.cos(a)+18,Z=32*Math.sin(a)+3,H=14+3*Math.sin(a*2)+i%7
if(i<8){let g=Math.max(0,1-Math.hypot(x-121,z+4)/19);X=121+Math.cos(v.a)*5;Z=-4+Math.sin(v.a)*4;H=.24+6*g+.075*Math.sin(5*t)}
origin(X,H,Z,-a,.8);part(G,'#51483e',0,0,0,.21,.2,.54)
for(let k of [-1,1])part(G,'#766c61',k*.28,.1*Math.sin(t*12+i),0,.61,.049,.24,0,0,k*.6*Math.sin(t*12+i))}
for(let i=0;i<48;i++){
let golf=i>=22,park=i>=18&&!golf,direction=i%2===0?1:-1,lane=(((t*11+i*41)%302)-151)*direction-6
if(i>=24){
 let k=(t*10+i*57)%324-162
 if(i<32)origin(-194-2.3*direction,.07,k*direction,direction>0?0:pi)
 else if(i<40)origin(k*direction,.07,178+2.3*direction,pi/2*direction)
 else if(i<44){let m=(t*10+i*57)%72,zz=direction>0?16+m:88-m;origin(276-2.3*direction,.07,zz,direction>0?0:pi)}
 else{let m=(t*10+i*57)%154,xx=direction>0?186+m:340-m;origin(xx,.07,10+2.3*direction,direction>0?pi/2:-pi/2)}
}
else if(golf){let f=t*.1+i*pi;origin(102+32*Math.sin(f),.04,-5+1.3*Math.cos(f),Math.cos(f)>0?pi/2:-pi/2,.69)}
else if(park){let f=t*.3+i*3;origin(-139,.04,1+40*Math.sin(f),Math.cos(f)>0?0:pi)}
else if(i<10)origin(lane,.04,-107-lane*.248+3*direction,pi/2+.244+(direction===1?0:pi))
else origin(lane-24,.04,142+3*direction,pi/2*direction)
let body=i%3?'#e9e7dc':'#536367'
part(B,body,0,.68,0,1.85,.74,4.32);part(B,'#334646',0,1.21,-.13,1.63,.61,2.76);part(B,body,0,1.55,-.13,1.7,.11,2.75)
for(let k of [-1,1]){part(L,night?'#fff1c4':'#d9d2b8',k*.63,.75,2.18,.4,.19,.08);part(L,night?'#ff3a26':'#7a2a22',k*.63,.78,-2.17,.36,.16,.06);for(let b of [-1,1])part(C,'#201f1f',k*.91,.34,b*1.37,.65,.21,.65,0,0,pi/2)}}
for(let m of batch){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
}
return {root,tick,refresh(){let count=+$('#count').value;$('#count').title=(tr?.('visitorsTitle')||'عدد الزوار · ')+count}}
}
