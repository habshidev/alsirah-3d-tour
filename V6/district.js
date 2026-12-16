import * as T from 'three'
// Local coordinates follow the existing project model. This is an illustrative neighbourhood.
export function district(scene){
 const root=new T.Group(),lots=[],groups=new Map(),cube=new T.BoxGeometry(),tree=new T.IcosahedronGeometry(.5,0),round=new T.CylinderGeometry(.46,.5,1,12),dome=new T.SphereGeometry(.5,16,9,0,Math.PI*2,0,Math.PI/2)
 scene.add(root)
 let seed=937
 function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 let landmark=false
 function put(x,y,z,w,h,d,c,g=cube,a=0){
 if(landmark){x=182+(x-182)*.45;z=-836+(z+3100)*.45;w*=.45;d*=.45;h*=.45;y*=.45}
 let k=[Math.floor(x/275),Math.floor(z/275),g.id].join('/')
 if(!groups.has(k))groups.set(k,{g,items:[]})
 groups.get(k).items.push([x,y,z,w,h,d,c,a])
 }
 const pave=0xd6c6ad,road=0x635d59,leaf=[0x747d44,0x566937,0x859456],stone=[0xe3d3b9,0xc9ae8c,0xeee2cf,0xc8bba9,0xb99570,0xdac39f],glass=0x354747
 function plant(x,z,h){
 put(x,h*.34,z,.32,h*.69,.32,0x755237)
 put(x,h*.8,z,h*.74,h*.7,h*.71,leaf[Math.floor(rand()*3)],tree)
 }
 function block(x,z,w,d,h,front=0){
 lots.push(landmark?[182,-918.8,49,25.3]:[x,z,w*.5+.42,d*.5+.42])
 let color=stone[Math.floor(rand()*stone.length)]
 put(x,h*.5,z,w,h,d,color)
 put(x,h+.13,z,w+.55,.38,d+.55,0xf1dfbf)
 put(x,h+.34,z,w-1,.14,d-1,0xbba88e)
 put(x+w*.17,h+1.34,z-d*.12,w*.38,2.15,d*.41,color)
 put(x-w*.23,h+1.02,z+d*.24,1.6,1.5,1.6,0x9e9886,round)
 put(x+.9,.077,z+1.6,w+2,.025,d+3,0xb3a086)
 if(front){
 let X=x-front*w/2
 put(X,1.82,z,.18,3.55,d*.86,glass)
 put(X-front*.85,3.8,z,2,.25,d*.92,0x90613c)
 for(let i=-2;i<=2;i++)put(X-front*.15,1.9,z+i*d*.2,.4,3.8,.42,0xd7bf9e)
 for(let y=5.7;y<h-.6;y+=3.4)for(let n of [-1,0,1])put(X,y,z+n*d*.28,.3,1.8,d*.16,0x615448)
 }else if(Math.hypot(x,z)<540){
 for(let y=2.3;y<h-.6;y+=3.6){
 put(x,y,z,w+.12,1.38,d*.69,0x665a4a)
 put(x,y,z,w*.76,1.38,d+.12,0x665a4a)
 }
 for(let k of [-1,0,1]){
 put(x+k*w*.23,h*.48,z,.94,h*.96,d+.24,color)
 put(x,h*.48,z+k*d*.23,w+.24,h*.96,.94,color)
 }
 }
 }
 // Streets and courtyard blocks within the one kilometre study circle.
 put(0,-.47,-1110,4500,.7,5650,0xd5bc97)
 for(let i=-12;i<=9;i++)for(let j=-12;j<=10;j++){
 let X=182+i*94,Z=-158+j*84,x=X+47,z=Z+42
 if(Math.hypot(x,z)>348)continue
 let site=i>=-4&&i<=-1&&j>=0&&j<=3,plaza=(i===0||i===1)&&j>=0&&j<=1
 if(site||plaza){
 if(j===0)put(x,.021,Z,94,.05,10,road)
 if(i===-4)put(X,.02,z,10,.05,84,road)
 continue
 }
 if(z< -225&&x>45)continue
 if(i!==0||j>=0)put(X,.02,z,10,.05,84,road)
 put(x,.021,Z,94,.05,10,road)
 if(Math.hypot(x,z)<545){
 for(let m=0;m<9;m++)put(X+6+10*m,.054,Z,4,.012,.18,0xe1d0ae)
 if(i!==0||j>=0)for(let m=0;m<8;m++)put(X,.054,Z+7+10*m,.18,.012,4,0xe1d0ae)
 }
 if(i>=-4&&i<=-1&&j>=0&&j<=3)continue
 if((i===0||i===1)&&j>=0&&j<=1)continue
 let park=rand()<.09
 put(x,.023,z,84,.072,74,park?0x93945c:pave)
 if(park){
 put(x,.07,z,5,.02,74,pave);put(x,.07,z,84,.02,4,pave)
 for(let t=0;t<18;t++)plant(x+rand()*70-35,z+rand()*63-31,4+rand()*5)
 continue
 }
 for(let a=0;a<3;a++)for(let b=0;b<3;b++){
 let u=x+(a-1)*26+rand()*4-2,v=z+(b-1)*23+rand()*3-1
 if(Math.abs(u-182)<42&&v< -138||u<318&&u>150&&v< -22&&v> -144||rand()<.13)continue
 block(u,v,14+rand()*9,12+rand()*8,5+Math.floor(rand()*4)*3.35)
 }
 for(let a=-1;a<2;a++)plant(x+32*a,z+33,4+rand()*3)
 }
 // Join the model's angled boundary and the plaza to the street grid.
 for(let x=-175;x<=155;x+=17){
 plant(x,154,5.8)
 if(x>117)continue
 put(x,0.032,165,16.9,.06,19,0xb6ac97)
 for(let t=-6;t<=6;t+=3){
 put(x+t,.074,165,.1,.02,15,0xfff6dd)
 if(rand()>.38)put(x+t+1.5,.68,161,1.85,1.3,4.5,rand()<.5?0xf4ebd9:0x6e7975)
 }
 }
 for(let a=0;a<2;a++)for(let b=0;b<2;b++)block(218+a*27,33+b*26,21,19,9+rand()*6)
 for(let x=-153;x<121;x+=25){
 let z=-65-(x+170)*.248
 if(z>-119)block(x,-138,19,19,8+rand()*6)
 if(z>-94)block(x,-113,18,15,7+rand()*6)
 plant(x,z-10,5.5)
 }
 put(182,.046,-466,18,.06,764,0xe0c9a6)
 put(182,.072,-68,12,.036,136,0xe0c9a6)
 put(171,.077,-5,24,.034,8,0xe0c9a6)
 for(let side of [-1,1]){
 put(182+side*4.4,.083,-466,.32,.02,764,0x997043)
 for(let i=0;i<32;i++){
 let z=-164-i*21
 put(182+side*22,-.048,z,27,.18,21,0xcbbb9d)
 if(i%4===0){
 put(182+side*22,.048,z,27,.01,10,road)
 for(let j=0;j<4;j++)put(182+side*(11+j*6),.056,z,3,.007,.16,0xf6e6c2)
 }else {plant(182+side*26,z,5+rand()*3);put(182+side*26,.18,z,12,.26,15,0x909357);put(182+side*9.8,.38,z,1,.6,3.4,0x916946)}
 plant(182+side*7,z,5.8)
 put(182+side*5.6,2.4,z+5,.13,4.8,.13,0x463d2b)
 put(182+side*5.6,4.9,z+5,.54,.87,.54,0xffde93)
 put(182+side*5.6,5.38,z+5,.69,.13,.69,0x60462d)
 }
 }
 // Landmark and forecourt at the far end of the walk.
 landmark=true;put(182,-.025,-3240,356,.15,283,0xf4ecda)
 block(182,-3284,216,110,21)
 for(let i=-8;i<=8;i++){
 let x=182+i*12
 for(let j=0;j<4;j++)put(x,21.4,-3243-j*24,10,9,10,0xf9f4e5,dome)
 put(x,5.2,-3228,8,10.4,.45,0x645846)
 put(x,10.4,-3228,8,8,.5,0x645846,dome)
 put(x+6,7.3,-3227,1,14.6,2,0xe5cfac)
 }
 put(219,24,-3240,29,7,29,0xf5dfbd,round);put(219,27,-3240,30,34,30,0x17644a,dome)
 for(let x of [65,115,249,299])for(let z of [-3233,-3344]){
 put(x,30,z,6,60,6,0xfff9e5,round)
 for(let y of [31,47,58])put(x,y,z,9,1.8,9,0xd6ba80,round)
 put(x,65,z,4,10,4,0xfdf6dc,round);put(x,70,z,5,12,5,0xd7b574,dome)
 }
 for(let i=-5;i<=5;i++)for(let j=0;j<4;j++)if(i){
 let x=182+i*22,z=-3130-j*24
 put(x,6,z,1.05,12,1.05,0xada18c,round);put(x,12,z,20,.5,20,0xf5e9d3);put(x,12.25,z,18,5,18,0xf9efdb,dome)
 }
 const material=new T.MeshLambertMaterial(),matrix=new T.Matrix4(),color=new T.Color();material.userData.nightGlow=true
 for(let {g,items} of groups.values()){
 let mesh=new T.InstancedMesh(g,material,items.length)
 items.forEach(([x,y,z,w,h,d,c,a],i)=>{matrix.makeScale(w,h,d).setPosition(x,y,z);mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color.setHex(c))})
 mesh.computeBoundingSphere();root.add(mesh)
 }
 return {root,material,free(x,z){return (Math.hypot(x,z)<350||Math.abs(x-182)<33&&z< -164&&z> -840||Math.abs(x-182)<75&&z< -834&&z> -951)&&!lots.some(([a,b,w,d])=>Math.abs(x-a)<w&&Math.abs(z-b)<d)}}
}