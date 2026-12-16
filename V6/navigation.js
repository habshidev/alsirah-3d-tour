export function navigation({model,scene}){
const w=490,h=300,idx=(x,z)=>Math.round(z+157)*w+Math.round(x+196),pos=k=>[k%w-196,Math.floor(k/w)-157],grid=new Uint8Array(w*h)
let rects=[...model.blocks,...model.shops.map(u=>({X:u.x,Z:u.z,A:u.a,w:u.width/2,d:4.2}))]
for(let b of rects){
let c=Math.cos(b.A),s=Math.sin(b.A),r=Math.ceil(b.w+b.d)
for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
let x=Math.round(b.X)+i,z=Math.round(b.Z)+j
if(Math.abs((x-b.X)*c-(z-b.Z)*s)<b.w+.2&&Math.abs((x-b.X)*s+(z-b.Z)*c)<b.d+.2)grid[idx(x,z)]=1
}}
for(let k=0;k<grid.length;k++){let [x,z]=pos(k);if(x<-191||x>287||z<-151||z>132)grid[k]=1}
let garden=scene.children.filter(m=>m.geometry?.type==='ShapeGeometry')
let avoid=(x,z)=>{let i=idx(x,z);if(!grid[i])grid[i]=2}
for(let m of garden){let poly=m.geometry.parameters.shapes.getPoints().map(p=>[p.x,-p.y])
for(let z=-100;z<125;z++)for(let x=-180;x<160;x++){
let inside=false;for(let i=0;i<poly.length;i++){let [a,b]=poly[i],[c,d]=poly[(i+1)%poly.length];if((b>z)!=(d>z)&&x<(c-a)*(z-b)/(d-b)+a)inside=!inside}
if(inside)avoid(x,z)}}
for(let [a,b] of [[-32,0],[20,25],[20,65],[60,66],[98,-36]])for(let i=-3;i<=3;i++)for(let j=-6;j<=6;j++)if((i/3.3)**2+(j/6.3)**2<=1)grid[idx(i+a,j+b)]=1
function closest(x,z){
let k=idx(x,z);if(!grid[k])return k
for(let r=1;r<30;r++)for(let i=-r;i<=r;i++)for(let j of [-r,r])for(let n of [k+j*w+i,k+i*w+j])if(grid[n]===0)return n
return k}
let q=new Int32Array(w*h),back=new Int32Array(w*h)
function path(a,b){
let start=closest(...a),end=closest(...b)
for(let allow=0;allow<2;allow++){
back.fill(-1);back[start]=start;q[0]=start;let n=1
for(let i=0;i<n&&back[end]===-1;i++){let k=q[i]
for(let step of [1,-1,w,-w,w+1,w-1,1-w,-w-1]){
let l=k+step
if(back[l]!==-1||grid[l]===1||(!allow&&grid[l]===2))continue
if(Math.abs(step)!==1&&Math.abs(step)!==w){let dz=step>0?w:-w;if(grid[k+dz]===1||grid[l-dz]===1)continue}
back[l]=k;q[n++]=l}}
if(back[end]!==-1){let result=[];for(let k=end;k!==start;k=back[k])result.push(pos(k));return [pos(start),...result.reverse()]}}
return []}
return {path,grid,idx,clear(){}}
}
