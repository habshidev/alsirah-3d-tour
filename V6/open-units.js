const left=new Set('J14 J16 J17 J18 J26 J28 J29 S01 S06 S08 S09 S18 S21 S23 S26'.split(' '))
const returns=new Set('J13 J14 J26 J27 S01 S06 S07 S08 S12 S13 S15 S18 S20 S21 S25 S26'.split(' '))
export const links=[[7,8],[12,13],[18,19],[20,21],[25,26]].map(pair=>pair.map(i=>'S'+String(i).padStart(2,'0')))
export function fitOut(u,put,cube){
 const h=u.width/2,s=left.has(u.id)?-1:1,U=returns.has(u.id),shared=links.flat().includes(u.id)
 const edge=h-1.4,stop=U?edge-1.24:edge-2.18,begin=U?1.05:2.66,bend=-2.59
 const privateDeck=!!(u.roof||u.terraceFirst),depth=privateDeck?Math.max(1.65,Math.min(3.3,7.7*(u.roof||u.terraceFirst)/(u.first+(u.terraceFirst||u.roof)))):0
 const face=privateDeck?Math.max(1.88,4.85-depth):4,tip=privateDeck?face+1.22*depth:4
 const extra=u.roof>90, rear=extra?Math.min(15.8,4+1.15*Math.max(4,(u.roof-depth*u.width)/u.width)):7.25
 u.layout={extra,rear,h,s,U,edge,stop,begin,bend,shared,privateDeck,face,tip}
 const plaster=['lime','sand','clay','sand'][u.num%4],wood='#693f29',brass='#b28d54',floor='#ddc9ab',stone='#d2b492',metal='#2e514a'
 const box=(c,x,y,z,w,H,d,tilt=0)=>put(c,s*x,y,z,w,H,d,cube,0,tilt)
 const fill=(c,l,r,t,b,y,H)=>{if(r>l&&b>t)box(c,(l+r)/2,y,(t+b)/2,r-l,H,b-t)}
 const rail=(x1,x2,z,y,c)=>{
 let w=x2-x1
 box(c,(x1+x2)/2,y+.99,z,w,.085,.09)
 box(c,(x1+x2)/2,y+.11,z,w,.12,.08)
 for(let i=0,n=Math.ceil(w/.27);i<=n;i++)box(c,x1+i*w/n,y+.55,z,.035,.94,.04)
 }
 fill(floor,-h,h,-4,4,.06,.1)
 for(let z=-3.6;z<4;z+=.8)box('#b09e83',0,.112,z,u.width,.004,.012)
 for(let x=0;x<h;x+=.8)for(let k of x?[1,-1]:[1])box('#b09e83',x*k,.112,0,.012,.004,8)
 for(let k of [-1,1]){
 box(plaster,k*(h-.09),2.5,0,.18,5,8)
 box(wood,k*(h-.2),.22,0,.08,.22,8)
 box(plaster,k*(h+.88)*.5,1.55,3.94,h-.88,3.1,.13)
 box(wood,k*(h-.24),4.55,-.1,.18,.18,7.6)
 }
 box(plaster,0,3.98,3.94,u.width,2.1,.15)
 box(plaster,0,2.5,-3.92,u.width,5,.16)
 for(let z of [-2.25,.25,2.6]){
 box(wood,-.8,4.75,z,Math.min(3,u.width-3),.12,.24)
 box('light',-.8,4.67,z,Math.min(2.8,u.width-3.2),.045,.13)
 }
 if(shared){
 const inner=(u.num<18?1:-1)*(links.some(pair=>pair[0]===u.id)?1:-1)*s
 u.layout.inner=inner
 const X=-inner*(h-.06)
 box(metal,X,6,-(rear+4)/2,.085,.09,rear-4)
 for(let i=0;i<=13;i++)box(metal,X,5.51,-4-i*(rear-4)/13,.05,1,.05)
 fill('#93ad9a',-h,h,-rear,-4,.05,.1)
 for(let i=0;i<3;i++)box(metal,0,.102,-4.3-i*.88,u.width,.01,.03)
 }
 if(u.terraceGround){
 let d=1.16*Math.min(3.6,Math.max(1.9,u.terraceGround/u.width))
 fill('#bda685',-h,h,4,4+d,.07,.09)
 for(let z=4.15;z<4+d;z+=.26)box('#99846a',0,.118,z,u.width,.01,.012)
 box(metal,0,.12,3.93+d,u.width,.012,.11)
 }
 if(!u.first){fill(stone,-h,h,-4,4,4.94,.2);return}
 // The same local parameters drive the stair mesh, opening and walkable surface.
 const slab=(l,r,t,b)=>fill(floor,l,r,t,b,4.9,.2)
 slab(-h,stop,-4,tip);slab(stop,edge,U?begin:bend,tip);slab(edge,h,U?begin:.16,tip)
 let n=U?14:20
 for(let i=0;i<n;i++){
 let y=(i+1)*5/28,d=(begin-bend)/n,z=begin-(i+.5)*d
 box(stone,edge+.61,y-.095,z,1.22,.19,d+.01)
 box(brass,edge+.61,y,z+d*.46,1.22,.018,.026)
 if(i%2===0)box(wood,edge+.015,y+.46,z,.04,.94,.04)
 }
 let rise=n*5/28
 box(wood,edge+.015,rise/2+1,(begin+bend)/2,.07,.075,Math.hypot(begin-bend,rise),Math.atan2(rise,begin-bend))
 fill(stone,U?stop:edge,h-.15,-3.88,bend,rise-.11,.22)
 for(let i=0;i<28-n;i++){
 let y=(i+n+1)*5/28,d=U?(begin-bend)/14:(edge-stop)/8
 let x=U?edge-.62:edge-(i+.5)*d,z=U?bend+(i+.5)*d:-3.22
 box(stone,x,y-.094,z,U?1.24:d+.008,.19,U?d+.012:1.26)
 if(i%2===0)box(wood,U?stop:x,y+.45,U?z:bend,.045,.94,.045)
 box(brass,U?x:x+d*.45,y,U?z-d*.45:z,U?1.24:.03,.018,U?.03:1.26)
 }
 if(U){
 box(wood,stop,(rise+5)/2+.97,(begin+bend)/2,.07,.075,Math.hypot(begin-bend,5-rise),-Math.atan2(5-rise,begin-bend))
 box(wood,stop,5.5,(begin-3.88)/2,.07,1.02,begin+3.88)
 rail(edge,h,begin,5,wood)
 }else{
 put(wood,s*(stop+edge)/2,(rise+5)/2+.97,bend,Math.hypot(edge-stop,5-rise),.08,.08,cube,0,0,-s*Math.atan2(5-rise,edge-stop))
 rail(stop,edge,bend,5,wood)
 box(wood,edge,5.5,(bend+.16)/2,.08,1,.16-bend)
 rail(edge,h,.16,5,wood)
 }
 fill(plaster,-h,h,-4,face,8.73,.22)
 for(let k of [-1,1]){
 fill(plaster,k*(h-.09)-.09,k*(h-.09)+.09,-4,face,6.85,3.7)
 if(privateDeck)fill(stone,k*(h-.09)-.085,k*(h-.09)+.085,face,tip,5.51,1.05)
 }
 if(shared||extra){
 const center=-h+1.19
 u.layout.passage=center
 fill(plaster,-h,center-.82,-4,-3.84,6.85,3.7)
 fill(plaster,center+.82,h,-4,-3.84,6.85,3.7)
 fill(plaster,center-.82,center+.82,-4,-3.84,8.15,1)
 if(shared)fill('#acc3b2',u.layout.inner===1?h:-h-.1,u.layout.inner===1?h+.1:-h,-rear,-3.95,4.89,.21)
 fill(extra?'#b5875f':'#acc3b2',-h,h,-rear,-3.95,4.89,.21)
 if(extra){
 for(let k of [-1,1]){
 fill(stone,k*(h-.11)-.09,k*(h-.11)+.09,-rear,-4,5.5,1)
 for(let z=-rear+.3;z<-4;z+=4)box(plaster,k*(h-.31),2.46,z,.44,4.92,.44)
 box(wood,k*(h-.65),5.32,-rear+1,.75,.63,1.35)
 }
 for(let z=-rear+.3;z<-4;z+=.46)box(wood,0,5.003,z,u.width,.008,.015)
 }
 rail(-h-(u.layout.inner===-1?.1:0),h+(u.layout.inner===1?.1:0),-rear+.07,5,extra?wood:metal)
 }else box(plaster,0,6.85,-3.94,u.width,3.7,.15)
 if(privateDeck){
 for(let k of [-1,1])box(plaster,k*(h+1.13)/2,6.85,face,h-1.13,3.7,.17)
 box(plaster,0,8.18,face,2.28,1,.17)
 fill('#b5875f',-h,h,face,tip,5.005,.045)
 for(let z=face+.14;z<tip;z+=.22)box(wood,0,5.03,z,u.width,.008,.012)
 rail(-h,h,tip-.05,5,wood)
 for(let k of [-1,1])box(wood,k*(h-.26),6.47,tip-.23,.14,2.94,.14)
 for(let i=-h+.16;i<h;i+=.38)box(wood,i,7.96,(face+tip)/2,.09,.13,tip-face+.24)
 box(wood,0,7.85,tip-.23,u.width,.18,.16)
 }else{
 box(plaster,0,5.52,3.95,u.width,1.04,.17)
 box(plaster,0,8.22,3.95,u.width,1.02,.17)
 }
}
export function local(u,x,z){
 let dx=x-u.x,dz=z-u.z,c=Math.cos(u.a),s=Math.sin(u.a)
 return [(dx*c-dz*s)*u.layout.s,dx*s+dz*c]
}
export function globalPoint(u,q,z){
 let a=u.a,x=q*u.layout.s
 return [u.x+x*Math.cos(a)+z*Math.sin(a),u.z+z*Math.cos(a)-x*Math.sin(a)]
}
export function height(u,q,z,old){
 if(!u.first)return 0
 const {edge,stop,begin,bend,U}=u.layout
 if(q>=edge&&z<=begin){
 if(old>4.5)return 5
 return Math.min(1,(begin-z)/(begin-bend))*(U?2.5:20*5/28)
 }
 if(q>=stop&&q<edge){
 if(U&&z<=begin)return 2.5+2.5*Math.max(0,(z-bend)/(begin-bend))
 if(!U&&z<bend)return (20+8*(edge-q)/(edge-stop))*5/28
 }
 return old>2.5?5:0
}
