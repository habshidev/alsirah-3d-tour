let fs=require('fs'),T=require('three'),read=n=>fs.readFileSync('V6/'+n,'utf8')
const ctx=new Proxy({createImageData:()=>({data:{set(){}}})},{get:(o,k)=>o[k]||(()=>ctx)})
global.document={createElement:()=>({getContext:()=>ctx})}
let U=require('./V6/units.json'),noop=()=>{}
let o=Function(read('open-units.js').replaceAll('export ','')+';return {fitOut,local,globalPoint,height,links}')()
let source=['architecture.js','site.js','scene.js'].map(n=>read(n).replace(/^import.*$/gm,'').replaceAll('export ','')).join('\n')
let scene=new T.Scene()
let model=Function('T','UNITS','fitOut',source+';return build')(T,U,o.fitOut)(scene),shops=model.shops
const fronts=[]
let city=Function('T','fronts',read('district.js').split('export ')[1].replace('if(front){','if(front){fronts.push([x,z]);')+';return district')(T,fronts)(new T.Scene)
require('assert').equal(fronts.length,0)

T.TextureLoader.prototype.load=()=>new T.Texture()
let walls=model.blocks.length
Function('T','ads',read('streets.js').replace(/^import.*$/gm,'').replace('export ','')+';return streets')(T,Array(11).fill(''))(scene,model)(10,2)
for(let u of shops)for(let b of model.blocks.slice(walls)){
 for(let k=-b.w;k<=b.w;k+=.4){
 let [q,t]=o.local(u,b.X+k*Math.cos(b.A),b.Z-k*Math.sin(b.A)),l=u.layout
 if(Math.abs(q)<l.h+.4&&t<l.tip+.4&&t>-(l.extra||l.shared?l.rear:4)-.4){console.log('wall',u.id,b.X,b.Z);break}
 }}
function outside(x,z){return city.free(x,z)&&!model.blocks.some(b=>{let dx=x-b.X,dz=z-b.Z,c=Math.cos(b.A),s=Math.sin(b.A);return Math.abs(dx*c-dz*s)<b.w&&Math.abs(dx*s+dz*c)<b.d})}
for(let z=-143;z>=-840;z-=.25)for(let x of [179,182,185])if(!outside(x,z))throw Error('path blocked '+z)
console.log(fronts.length,'buildings, path verified')
let clipped=0,total=0
scene.traverse(m=>{if(!m.userData.original)return
 let mat=m.material
 if(!mat.userData.wind&&!['506723','889442','435c2c','657e39','395b30','4b6436','72924a','759248','51652b'].includes(mat.color?.getHexString()))return
 for(let M of m.userData.original){
 let [x,z]=[M.elements[12],M.elements[14]],r=mat.userData.wind?4.7:1.8;total++
 for(let u of shops){let [q,t]=o.local(u,x,z),l=u.layout
 if(Math.abs(q)<l.h+r&&t<l.tip+r&&t>-(l.extra||l.shared?l.rear:4)-r){clipped++;break}}
 }})
console.log({clipped,total})
let mod=Function('T','outlines',...Object.keys(o),read('units-view.js').replace(/^import.*$/gm,'').replace('export ','')+';return unitView')(T,require('./V6/outline.json'),...Object.values(o))
let els={},$=k=>els[k]??={style:{},classList:{add:noop,remove:noop},replaceChildren:noop,append:noop,insertAdjacentHTML:noop,showModal:noop,close:noop,children:[]}
global.document={documentElement:{hasAttribute:()=>false},createElement:()=>({})}
let X,Z
let v=mod({$,model:{shops},scene:new T.Scene(),nav:{clear:noop},relocate:(x,z)=>{X=x;Z=z},canvas:{focus:noop},change:noop})
function go(u,q,t){
 let [x,z]=o.globalPoint(u,q,t);walk(x,z)
}
function walk(x,z){
 let a=X,b=Z,n=Math.ceil(Math.hypot(x-a,z-b)/.04)
 for(let i=1;i<=n;i++){
 let A=a+(x-a)*i/n,B=b+(z-b)*i/n
 for(let [xx,zz] of [[A,Z],[A,B]]){
 if(!v.move(xx,zz,X,Z,true,outside))throw Error(v.id+' '+o.local(shops.find(u=>u.id===v.id)||shops[0],xx,zz).map(a=>a.toFixed(2))+' y='+v.level().toFixed(2))
 X=xx;Z=zz
 }
 }
}
let ok=0,up=0,terr=0
for(let u of shops)try{
 v.destroy();[X,Z]=u.front;go(u,0,3.42)
 if(v.id!==u.id)throw Error('entry '+v.id)
 if(u.first){
 let l=u.layout
 let path=[[0,3.41],[l.edge+.58,3.41],[l.edge+.58,-3.22]]
 if(l.U)path.push([l.edge-.62,-3.22],[l.edge-.62,1.35],[0,1.35])
 else path.push([l.stop-.4,-3.22],[l.stop-.4,.82],[0,.82])
 if(l.privateDeck)path.push([0,4.44])
 for(let a of path)go(u,...a)
 if(v.level()<4.99)throw Error('floor')
 up++;if(l.privateDeck)terr++
 for(let a of path.reverse())go(u,...a)
 }
 go(u,0,5.7);if(v.active)throw Error('exit');ok++
}catch(e){console.log(u.id,e.message)}
console.log({ok,up,terr})
for(let pair of o.links)try{
 let [a,b]=pair.map(k=>shops.find(u=>u.id===k))
 v.open(a);$('#inside').onclick();$('#otherPage').onclick()
 go(a,a.layout.passage,1.36);go(a,a.layout.passage,-5.32);go(a,0,-5.32);go(b,0,-5.32);go(b,b.layout.passage,-5.32);go(b,b.layout.passage,1.35)
 console.log(pair,v.id,v.level())
}catch(e){console.log(pair,e.message)}
for(let u of shops){
 let inside=[]
 for(let b of shops)if(b!==u)for(let z of [0,2,4,5,6,7,8,9,10,11,12,13,14,15]){
 let [x,t]=o.local(b,...o.globalPoint(u,0,-z));if(Math.abs(x)<b.layout.h&&Math.abs(t)<4)inside.push(b.id+'@'+z)
 }
 if(u.roof>90||u.layout.shared)console.log(u.id,u.width.toFixed(1),u.layout.s,inside.join())
}
for(let u of shops.filter(u=>u.layout.extra))try{
 v.open(u);$('#inside').onclick();$('#otherPage').onclick()
 go(u,u.layout.passage,1.34);go(u,u.layout.passage,-u.layout.rear+.6);go(u,u.layout.passage,1.35)
 console.log('private',u.id,v.level())
}catch(e){console.log(u.id,e.message)}

for(let pair of o.links)for(let ids of [pair,pair.slice().reverse()])for(let t of [-4.55,-5.7,-6.85]){
 let [a,b]=ids.map(k=>shops.find(u=>u.id===k))
 v.open(a);$('#inside').onclick();$('#otherPage').onclick()
 go(a,a.layout.passage,1.36);go(a,a.layout.passage,t);go(b,b.layout.passage,t)
 if(v.id!==b.id)throw Error('crossing')
 go(b,b.layout.passage,1.36)
}
for(let u of shops.filter(v=>v.layout.privateDeck)){
 v.open(u);$('#inside').onclick();$('#otherPage').onclick()
 go(u,0,u.layout.tip-.32)
 let [x,z]=o.globalPoint(u,0,u.layout.tip-.25)
 if(v.move(x,z,X,Z,true,outside))throw Error('rail')
}
console.log('30 crossings and 31 rail checks passed')
