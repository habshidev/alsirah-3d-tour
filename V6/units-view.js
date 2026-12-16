import {links,local,globalPoint,height} from './open-units.js'
import * as T from 'three'
import outlines from './outline.json'
// Plan sheet PDFs are not kept in git; they are attached to the GitHub release tagged v6.3-plans.
// Change this one constant to move them somewhere else.
const PLAN_PDF_BASE='https://github.com/habshidev/alsirah-3d-tour/releases/download/v6.3-plans/'
const tx=(tr,k,d)=>tr?tr(k):d
const code=(u,tr)=>(u.id[0]==='J'?tx(tr,'unitPrefixJiwar','سوق الجوار · '):tx(tr,'unitPrefixSohbah','سوق الصحبة · '))+'R'+u.id.slice(1)
export function unitView({$,model,scene,nav,relocate,canvas,change,tr}){
let current=null,y=0,panel=$('#unitPlan'),img=$('#drawing'),page=0,zoom=1,pan=[0,0],drag
function picture(){img.style.transform='translate('+pan[0]+'px,'+pan[1]+'px) scale('+zoom+')'}
function resize(d){zoom=Math.min(7,Math.max(1,zoom*d));if(zoom===1)pan=[0,0];picture()}
$('#larger').onclick=()=>resize(1.32);$('#smaller').onclick=()=>resize(.76)
$('#paper').onwheel=e=>{e.preventDefault();resize(e.deltaY>0?.82:1.22)}
$('#paper').onpointerdown=e=>{drag=[e.clientX-pan[0],e.clientY-pan[1]];e.currentTarget.setPointerCapture(e.pointerId)}
$('#paper').onpointermove=e=>{if(drag){pan=[e.clientX-drag[0],e.clientY-drag[1]];picture()}}
$('#paper').onlostpointercapture=()=>drag=null
let shown,shownUnit
function select(i){page=i;zoom=1;pan=[0,0];picture();img.src='plans/'+shown.id+'-'+i+'.webp'
if(document.documentElement.hasAttribute('data-web')){$('#pdf').href=img.src;$('#pdf').textContent=tx(tr,'openPlan','فتح المخطط')}
Array.from($('#pages').children).forEach((el,j)=>el.classList.toggle('on',i===j))}
function renderMeta(){
 if(!shownUnit||!shown)return
 let u=shownUnit
 $('#unitTitle').textContent=code(u,tr)
 let sqm=tx(tr,'sqm',' م²')
 $('#stats').innerHTML=[['statGround','الأرضي',u.ground],['statFirst','الأول',u.first],['statRoof','سطح خاص',u.roof],['statTerraceGround','تراس الأرضي',u.terraceGround],['statTerraceFirst','تراس خاص بالأول',u.terraceFirst],['statTotal','الإجمالي',u.total]].filter(v=>v[2]).map(([k,d,v])=>'<span>'+tx(tr,k,d)+' <b>'+v.toFixed(2)+sqm+'</b></span>').join('')
 if(shown.layout.extra)$('#stats').insertAdjacentHTML('beforeend','<span>'+tx(tr,'statExtraRoof','سطح خاص ممتد')+'</span>')
 if(shown.layout.shared)$('#stats').insertAdjacentHTML('beforeend','<span>'+tx(tr,'statSharedTerrace','تراس مشترك عند الدرج')+'</span>')
 Array.from($('#pages').children).forEach((b,i)=>b.textContent=tx(tr,'sheetPrefix','لوحة ')+(i+1))
 if(document.documentElement.hasAttribute('data-web'))$('#pdf').textContent=tx(tr,'openPlan','فتح المخطط')
}
function open(u){
shownUnit=u;shown=model.shops.find(a=>a.id===u.id)
$('#pdf').href=PLAN_PDF_BASE+u.ref.split('-R')[0].replace('/','-')+'-R'+u.id.slice(1)+'.pdf'
$('#pages').replaceChildren();outlines[u.id].forEach((v,i)=>{let b=document.createElement('button');b.onclick=()=>select(i);$('#pages').append(b)})
renderMeta();select(0);panel.showModal()}
$('#closePlan').onclick=()=>panel.close()
panel.onclose=()=>canvas.focus()
$('#inside').onclick=()=>{panel.close();change();enter(shown,page)}
const paired=new Map()
for(let pair of links){
 const [a,b]=pair.map(id=>model.shops.find(v=>v.id===id))
 paired.set(a.id,b);paired.set(b.id,a)
}
function angle(x,z){
 if(current)return current.a
 for(let u of model.shops){let [q,t]=local(u,x,z);if(Math.abs(q)<u.layout.h+.4&&t<4.9&&t>3.7)return u.a}
 return 0
}
function destroy(){current=null;y=0;$('#shell').hidden=true;$('#world').classList.remove('inside')}
function bind(u){
 current=u;nav.clear();$('#world').classList.add('inside');$('#shell').hidden=false
 $('#otherPage').hidden=!u.first
 $('#otherPage').onclick=()=>enter(current,y>2.5?0:1)
 $('#leave').onclick=()=>{let v=current;destroy();relocate(...v.front,v.a+Math.PI)}
}
function enter(u,j){
 destroy();bind(u);y=j&&u.first?5:0
 let [x,z]=globalPoint(u,0,y?1.32:3.38)
 relocate(x,z,u.a+(y?Math.PI:0));canvas.focus();tick(x,z)
}
function tick(x,z){
 if(!current)return
 const u=current,[q,t]=local(u,x,z),l=u.layout
 let where=y>=4.99?t< -3.9?(l.extra?tx(tr,'whereExtRoof','سطح خاص ممتد'):tx(tr,'whereSharedTerrace','تراس مشترك')):l.privateDeck&&t>=l.face?(u.roof?tx(tr,'wherePrivRoof','سطح خاص'):tx(tr,'wherePrivTerrace','تراس خاص')):l.shared?tx(tr,'whereFirstShared','الأول · المشترك بالخلف'):l.extra?tx(tr,'whereFirstExtra','الأول · سطح خاص بالخلف'):tx(tr,'floorFirst','الدور الأول'):y>.01?(tx(tr,'stairPrefix','السلم · ')+(l.U?tx(tr,'stairU','استدر عند البسطة'):l.s===1?tx(tr,'stairLeftTurn','انعطف يسارًا عند البسطة'):tx(tr,'stairRightTurn','انعطف يمينًا عند البسطة'))):u.first?tx(tr,l.s>0?'groundStairRight':'groundStairLeft',l.s>0?'الأرضي · السلم يمينًا':'الأرضي · السلم يسارًا'):tx(tr,'floorGround','الأرضي')
 let label=code(u,tr)+' · '+where
 if($('#shellName').textContent!==label)$('#shellName').textContent=label
 let button=y>2.5?tx(tr,'floorGround','الأرضي'):tx(tr,'floorFirst','الدور الأول')
 if($('#otherPage').textContent!==button)$('#otherPage').textContent=button
}
function move(x,z,px,pz,commit,outside){
 if(!current){
 for(let u of model.shops){
 let [q,t]=local(u,x,z),h=u.layout.h
 if(Math.abs(q)>h+.02||t>4.13||t< -4.08)continue
 let [oldQ,oldT]=local(u,px,pz)
 if(Math.abs(q)>.69||oldT<3.82)return false
 if(commit){bind(u);y=0}
 return true
 }
 return outside(x,z)
 }
 let u=current,[q,t]=local(u,x,z),[Q,Z]=local(u,px,pz),l=u.layout
 if(y>4.98&&(l.extra||l.shared)&&t< -3.63){
  if(t< -l.rear+.27)return false
  if(t> -4.23||Z> -4.23)return Math.abs(q-l.passage)<.61
  if(l.extra)return Math.abs(q)<l.h-.32
  if(q*l.inner< -l.h+.27)return false
  if(q*l.inner>l.h+.10&&commit)current=paired.get(u.id)
  return true
 }
 if(y>4.98&&(l.extra||l.shared)&&Z< -3.63&&Math.abs(q-l.passage)>.61)return false
 if(t>4.13&&y<.1){
 if(Math.abs(q)>.69||!outside(x,z))return false
 if(commit)destroy()
 return true
 }
 if(Math.abs(q)>l.h-.35||t< -3.63||t>(y>=4.99?l.tip-.28:4.14))return false
 if(y<.5&&t>3.69&&Math.abs(q)>.69)return false
 if(y>=4.99&&l.privateDeck){
 if(Math.abs(t-l.face)<.26&&Math.abs(q)>.91)return false
 if(t>l.tip-.48&&Math.abs(q)>l.h-.51)return false
 }
 const {edge,stop,begin,bend,U}=l
 if(u.first){
 if(y<4.99){
 if(Math.abs(q-edge)<.14&&t>bend-.12&&t<begin+.11)return false
 if(U&&Math.abs(q-stop)<.14&&t<begin-.03)return false
 if(!U&&Math.abs(t-bend)<.14&&q>stop+.01&&q<edge+.13)return false
 }
 if(y>=4.99){
 if(U&&q>edge-.15&&t<begin+.17)return false
 if(U&&Math.abs(q-stop)<.16&&t<begin+.12)return false
 if(!U&&q>edge-.17&&t<.35)return false
 if(!U&&q>stop-.13&&t<bend+.16&&t>bend-.18)return false
 }
 }
 let next=height(u,q,t,y)
 if(Math.abs(next-y)>.18)return false
 if(commit)y=next
 return true
}
let active=''
function focus(x,z,yaw,on){
let result=null,best=13
if(on)for(let u of model.shops){
let dx=x-u.x,dz=z-u.z,depth=dx*Math.sin(u.a)+dz*Math.cos(u.a),side=dx*Math.cos(u.a)-dz*Math.sin(u.a)
if(depth<4||depth>14||Math.abs(side)>4.8)continue
let ax=dx-4*Math.sin(u.a),az=dz-4*Math.cos(u.a),dist=Math.hypot(ax,az),dot=(ax*Math.sin(yaw)+az*Math.cos(yaw))/dist
if(dot<.69)continue
let rank=dist+3*(1-dot);if(rank<best){result=u;best=rank}}
if((result?.id||'')===active)return
active=result?.id||'';let el=$('#unitCard');el.hidden=!result
if(result){el.innerHTML='<strong>'+code(result,tr)+'</strong><span>'+result.total.toFixed(2)+tx(tr,'sqm',' م²')+'</span><small>'+tx(tr,'unitCardHint','عرض المخطط والقياسات ←')+'</small>';el.onclick=()=>open(result)}}
return {angle,tick,level:()=>y,open,destroy,focus,move,refreshLang(){active='';renderMeta()},get active(){return !!current},get id(){return current?.id}}
}
