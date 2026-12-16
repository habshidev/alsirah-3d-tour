const assert=require('assert')
let fs=require('fs'),T=require('three'),read=n=>fs.readFileSync('V6/'+n,'utf8')
const ctx=new Proxy({createImageData:()=>({data:{set(){}}})},{get:(o,k)=>o[k]||(()=>ctx)})
global.document={createElement:()=>({getContext:()=>ctx})}
let U=require('./V6/units.json')
let o=Function(read('open-units.js').replaceAll('export ','')+';return {fitOut,local,globalPoint,height,links}')()
let source=['architecture.js','site.js','scene.js'].map(n=>read(n).replace(/^import.*$/gm,'').replaceAll('export ','')).join('\n')
let scene=new T.Scene()
let model=Function('T','UNITS','fitOut',source+';return build')(T,U,o.fitOut)(scene)
const fronts=[]
let city=Function('T','fronts',read('district.js').split('export ')[1].replace('if(front){','if(front){fronts.push([x,z]);')+';return district')(T,fronts)(new T.Scene)
assert.equal(fronts.length,0)
T.TextureLoader.prototype.load=()=>new T.Texture()
Function('T','ads',read('streets.js').replace(/^import.*$/gm,'').replace('export ','')+';return streets')(T,Array(11).fill(''))(scene,model)(10,2)
function outside(x,z){return city.free(x,z)&&!model.blocks.some(b=>{let dx=x-b.X,dz=z-b.Z,c=Math.cos(b.A),s=Math.sin(b.A);return Math.abs(dx*c-dz*s)<b.w&&Math.abs(dx*s+dz*c)<b.d})}

for(let x=140;x<=170;x+=.1)assert(outside(x,-5),'main gate blocked at x='+x.toFixed(2))
for(let x=-140;x>=-175;x-=.1)assert(outside(x,0),'secondary gate blocked at x='+x.toFixed(2))

let westBlocked=false;for(let x=-120;x>=-200;x-=.1)if(!outside(x,60)){westBlocked=true;break}
assert(westBlocked,'west perimeter wall not blocking at z=60')
let eastBlocked=false;for(let x=140;x<=165;x+=.1)if(!outside(x,50)){eastBlocked=true;break}
assert(eastBlocked,'east perimeter wall not blocking at z=50')

for(let z=-162;z<=162;z+=1)for(let x of [-194-2.3,-194+2.3])assert(outside(x,z),`car lane x=-194 blocked at (${x},${z})`)
for(let x=-162;x<=162;x+=1)for(let z of [178-2.3,178+2.3])assert(outside(x,z),`car lane z=178 blocked at (${x},${z})`)
for(let z=16;z<=88;z+=1)for(let x of [276-2.3,276+2.3])assert(outside(x,z),`car lane x=276 blocked at (${x},${z})`)
for(let x=186;x<=340;x+=1)for(let z of [10-2.3,10+2.3])assert(outside(x,z),`car lane z=10 blocked at (${x},${z})`)
for(let z=-13;z>=-823;z-=1)for(let x of [165-1.3,165+1.3])assert(outside(x,z),`bus lane blocked at (${x},${z})`)

console.log('gates ok')
